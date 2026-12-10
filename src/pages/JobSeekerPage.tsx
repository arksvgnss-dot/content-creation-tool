import React, { useState, useRef } from 'react';
import {
  Typography,
  Row,
  Col,
  Card,
  Input,
  Button,
  Space,
  Tag,
  Progress,
  Tabs,
  Table,
  Alert,
  Upload,
  App,
  Radio,
} from 'antd';
import {
  SolutionOutlined,
  UploadOutlined,
  ThunderboltFilled,
  CheckCircleFilled,
  ExclamationCircleOutlined,
  CloseCircleFilled,
  DownloadOutlined,
  FileTextOutlined,
  AuditOutlined,
  MessageOutlined,
  SendOutlined,
  RedoOutlined,
  BulbOutlined,
  GlobalOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  LinkOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import {
  runJobSeekerMatchWorkflow,
  JobSeekerMatchOutput,
} from '../skills/jobSeekerMatch';
import { extractTextFromFile } from '../utils/documentParser';
import { scrapePortfolioOrPageUrl } from '../utils/urlScraper';
import { CopyButton } from '../components/Common/CopyButton';
import { downloadMarkdown, triggerPrintToPdf } from '../utils/exportUtils';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

export const JobSeekerPage: React.FC = () => {
  const { message } = App.useApp();
  const { isDarkMode } = useTheme();
  const { settings } = useSettings();

  const [roleTitle, setRoleTitle] = useState('');
  const [cvText, setCvText] = useState('');
  const [jdText, setJdText] = useState('');

  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [urlImportMode, setUrlImportMode] = useState<'append' | 'replace'>('append');
  const [scrapingPortfolio, setScrapingPortfolio] = useState(false);
  const [parsingFile, setParsingFile] = useState(false);
  const [uploadedFileMeta, setUploadedFileMeta] = useState<string | null>(null);
  const [scrapedSkills, setScrapedSkills] = useState<string[]>([]);

  const [jdUrl, setJdUrl] = useState('');
  const [scrapingJd, setScrapingJd] = useState(false);

  const [loading, setLoading] = useState(false);
  const [usedLiveAi, setUsedLiveAi] = useState(false);
  const [matchResult, setMatchResult] = useState<JobSeekerMatchOutput | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  const resultsRef = useRef<HTMLDivElement | null>(null);

  const subBoxBg = isDarkMode ? '#141926' : 'rgba(248, 250, 252, 0.92)';
  const subBoxBorder = isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(226, 232, 240, 0.95)';
  const innerCardBg = isDarkMode ? '#1a2030' : '#ffffff';

  const handleAnalyze = async (feedbackInstruction?: string) => {
    try {
      setLoading(true);
      const { result, usedLiveAi: live } = await runJobSeekerMatchWorkflow(
        {
          roleTitle,
          cvText,
          jdText,
          feedbackInstruction,
        },
        settings
      );
      setMatchResult(result);
      setUsedLiveAi(live);
      message.success(
        `CV vs JD Score: ${result.overallScore}/100 (${live ? 'Live AI' : 'Verified Deterministic Engine'})`
      );
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch (err: any) {
      message.error(err?.message || 'Could not evaluate CV vs JD match.');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadCv = async (file: File) => {
    try {
      setParsingFile(true);
      const parsed = await extractTextFromFile(file);
      setCvText(parsed.text);
      const meta =
        parsed.fileType === 'pdf'
          ? `${file.name} (${parsed.pages} page${parsed.pages === 1 ? '' : 's'} PDF extracted)`
          : `${file.name} (Text loaded)`;
      setUploadedFileMeta(meta);
      message.success(`Extracted text from ${meta}!`);
    } catch (err: any) {
      message.error(err?.message || 'Failed to parse resume file.');
    } finally {
      setParsingFile(false);
    }
    return false;
  };

  const handleScrapePortfolio = async () => {
    if (!portfolioUrl.trim()) {
      message.warning('Enter a GitHub or Portfolio URL first.');
      return;
    }
    try {
      setScrapingPortfolio(true);
      const scraped = await scrapePortfolioOrPageUrl(portfolioUrl);
      setScrapedSkills(scraped.skillsDetected);

      if (urlImportMode === 'replace' || !cvText.trim()) {
        setCvText(scraped.text);
      } else {
        setCvText((prev) => `${prev.trim()}\n\n=== IMPORTED FROM ${scraped.title.toUpperCase()} ===\n${scraped.text}`);
      }
      message.success(`Imported portfolio data from "${scraped.title}"!`);
    } catch (err: any) {
      message.error(err?.message || 'Could not fetch portfolio URL.');
    } finally {
      setScrapingPortfolio(false);
    }
  };

  const handleScrapeJdUrl = async () => {
    if (!jdUrl.trim()) {
      message.warning('Enter a Job Posting URL first.');
      return;
    }
    try {
      setScrapingJd(true);
      const scraped = await scrapePortfolioOrPageUrl(jdUrl);
      setJdText(scraped.text);
      message.success(`Imported job description from "${scraped.title}"!`);
    } catch (err: any) {
      message.error(err?.message || 'Could not scrape job URL.');
    } finally {
      setScrapingJd(false);
    }
  };

  const buildUpdatedCvMarkdown = (): string => {
    if (!matchResult) return cvText;
    return [
      `# Updated Tailored Resume — ${roleTitle || 'Target Role'}`,
      `\n## Tailored Professional Summary\n${matchResult.tailoredSummary}`,
      `\n## Highlighted Impact Achievements (JD-Aligned)`,
      ...matchResult.bulletUpgrades.map((b) => `- ${b.upgradedBullet}`),
      `\n## Full Parsed Resume & Portfolio Context\n${cvText}`,
    ].join('\n');
  };

  const handleExportPacket = () => {
    if (!matchResult) return;
    const md = [
      `# Tailored Job Application Packet: ${roleTitle || 'Target Role'}`,
      `\n- **Overall Match Score:** ${matchResult.overallScore}/100 (${matchResult.readinessTier})`,
      `- **ATS Keyword Coverage:** ${matchResult.atsKeywordCoveragePercent}%`,
      `\n## Verdict\n${matchResult.executiveVerdict}`,
      `\n## Tailored Professional Summary\n${matchResult.tailoredSummary}`,
      `\n## High-Impact CV Bullet Upgrades`,
      ...matchResult.bulletUpgrades.map(
        (b, i) => `### ${i + 1}. ${b.originalFocus}\n- **Upgraded:** ${b.upgradedBullet}\n- *Why it works:* ${b.impactReason}`
      ),
      `\n## Requirement Match Breakdown`,
      ...matchResult.requirementMatches.map(
        (m) => `- **[${m.status}] ${m.skill}** (${m.category}): ${m.recommendation}`
      ),
      `\n## Recruiter / Hiring Manager Outreach Note\n${matchResult.recruiterOutreachNote}`,
      `\n## Technical & Scenario Interview Prep`,
      ...matchResult.interviewPrep.map(
        (q, i) => `### Q${i + 1}: ${q.question}\n- *Tests:* ${q.whatTheyTest}\n- *Suggested Talking Point:* ${q.suggestedTalkingPoint}`
      ),
    ].join('\n');

    downloadMarkdown(md, 'tailored-application-packet.md');
    message.success('Downloaded Tailored Application Packet (.md)!');
  };

  const getScoreColor = (score: number) => {
    if (score >= 82) return '#10b981';
    if (score >= 65) return '#6366f1';
    if (score >= 45) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ maxWidth: 1140, margin: '0 auto' }}
    >
      {/* Hero Banner */}
      <div className="apple-glass no-print" style={{ marginBottom: 24, padding: '26px 30px' }}>
        <div className="apple-pill-badge" style={{ marginBottom: 12 }}>
          <SolutionOutlined />
          <span>Resume PDF Parser • Portfolio URL Scraper • CV–JD Match Engine</span>
        </div>
        <Title level={2} className="apple-hero-headline" style={{ margin: '0 0 8px 0', fontSize: 'clamp(22px, 3.5vw, 32px)' }}>
          Job Seeker AI Assist & <span className="apple-gradient-text">CV–JD Match Scorer</span>
        </Title>
        <Paragraph type="secondary" style={{ fontSize: 14, margin: 0, maxWidth: 820 }}>
          Upload your <strong>Resume PDF</strong> or scrape a <strong>Portfolio / GitHub URL</strong> to automatically update your profile, score ATS & requirement alignment against any Job Description, generate tailored CV bullet upgrades, and export a tailored PDF or Markdown resume packet.
        </Paragraph>
      </div>

      {/* Inputs Workspace */}
      <div className="apple-glass no-print" style={{ marginBottom: 24, padding: '24px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <Text strong style={{ display: 'block', marginBottom: 6, fontSize: 13 }}>
              Target Role Title (Optional)
            </Text>
            <Input
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="e.g. AI Workflows & Automation Engineer"
              disabled={loading}
            />
          </div>
          <Space wrap style={{ marginTop: 22 }}>
            <Button
              size="small"
              className="apple-button-glass"
              icon={<RedoOutlined />}
              onClick={() => {
                setRoleTitle('');
                setCvText('');
                setJdText('');
                setPortfolioUrl('');
                setJdUrl('');
                setUploadedFileMeta(null);
                setScrapedSkills([]);
                setMatchResult(null);
              }}
              disabled={loading}
            >
              Clear All
            </Button>
          </Space>
        </div>

        <Row gutter={[20, 20]}>
          {/* Left Column: Resume PDF Upload + Portfolio URL Scraper + CV Text */}
          <Col xs={24} lg={12}>
            <div style={{ background: subBoxBg, border: subBoxBorder, padding: 14, borderRadius: 12, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <Text strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <FilePdfOutlined style={{ color: '#ef4444' }} /> Resume PDF / Portfolio Import
                </Text>
                <Upload
                  accept=".pdf,.txt,.md,.csv,.json"
                  showUploadList={false}
                  beforeUpload={handleUploadCv}
                >
                  <Button
                    size="small"
                    type="primary"
                    loading={parsingFile}
                    icon={<UploadOutlined />}
                    className="apple-button-primary"
                    style={{ height: 30, fontSize: 12 }}
                  >
                    {parsingFile ? 'Extracting PDF...' : 'Upload Resume PDF'}
                  </Button>
                </Upload>
              </div>

              {uploadedFileMeta && (
                <Tag color="success" icon={<CheckCircleFilled />} style={{ marginBottom: 10 }}>
                  {uploadedFileMeta}
                </Tag>
              )}

              {/* Portfolio / GitHub URL Scraper */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <Input
                  size="small"
                  prefix={<LinkOutlined style={{ color: '#94a3b8' }} />}
                  placeholder="https://github.com/username or portfolio URL"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  onPressEnter={handleScrapePortfolio}
                  style={{ flex: 1, minWidth: 180, height: 34 }}
                />
                <Button
                  size="small"
                  className="apple-button-glass"
                  icon={<GlobalOutlined />}
                  loading={scrapingPortfolio}
                  onClick={handleScrapePortfolio}
                  style={{ height: 34 }}
                >
                  Scrape URL
                </Button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                <Radio.Group
                  size="small"
                  value={urlImportMode}
                  onChange={(e) => setUrlImportMode(e.target.value)}
                >
                  <Radio value="append" style={{ fontSize: 11 }}>Merge into CV</Radio>
                  <Radio value="replace" style={{ fontSize: 11 }}>Replace CV</Radio>
                </Radio.Group>
                {scrapedSkills.length > 0 && (
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    Detected: {scrapedSkills.slice(0, 5).join(', ')}
                  </Text>
                )}
              </div>
            </div>

            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
              Parsed CV / Resume & Portfolio Context
            </Text>
            <TextArea
              rows={9}
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              placeholder="Upload a Resume PDF, scrape a Portfolio/GitHub URL above, or paste your CV text..."
              disabled={loading}
              style={{ fontSize: 13, lineHeight: 1.55 }}
            />
          </Col>

          {/* Right Column: Job Posting URL Scraper + Target JD Text */}
          <Col xs={24} lg={12}>
            <div style={{ background: subBoxBg, border: subBoxBorder, padding: 14, borderRadius: 12, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <Text strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <GlobalOutlined style={{ color: '#06b6d4' }} /> Optional: Scrape Public Job Posting URL
                </Text>
                <Tag color="purple" style={{ margin: 0, fontSize: 11 }}>JD Input</Tag>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <Input
                  size="small"
                  prefix={<LinkOutlined style={{ color: '#94a3b8' }} />}
                  placeholder="https://... (CORS-enabled job posting URL)"
                  value={jdUrl}
                  onChange={(e) => setJdUrl(e.target.value)}
                  onPressEnter={handleScrapeJdUrl}
                  style={{ flex: 1, minWidth: 180, height: 34 }}
                />
                <Button
                  size="small"
                  className="apple-button-glass"
                  icon={<GlobalOutlined />}
                  loading={scrapingJd}
                  onClick={handleScrapeJdUrl}
                  style={{ height: 34 }}
                >
                  Fetch JD
                </Button>
              </div>
              <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: 8 }}>
                Note: GitHub URLs & CORS-enabled sites fetch natively in-browser; locked job boards can be pasted below directly.
              </Text>
            </div>

            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
              Target Job Description (Requirements & Responsibilities)
            </Text>
            <TextArea
              rows={9}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the full Job Description you want to score and tailor your CV against..."
              disabled={loading}
              style={{ fontSize: 13, lineHeight: 1.55 }}
            />
          </Col>
        </Row>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <Button
            type="primary"
            size="large"
            loading={loading}
            icon={<ThunderboltFilled />}
            onClick={() => handleAnalyze()}
            className="apple-button-primary"
            style={{ paddingLeft: 28, paddingRight: 28 }}
          >
            {loading ? 'Evaluating Match & Tailoring...' : 'Score CV–JD Match & Update Kit'}
          </Button>
        </div>
      </div>

      {/* Results Section */}
      <div ref={resultsRef} />
      {matchResult && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Top Verdict & Score Card */}
          <div className="apple-glass" style={{ padding: '24px 28px' }}>
            <Row gutter={[24, 24]} align="middle">
              <Col xs={24} sm={7} style={{ textAlign: 'center' }}>
                <Progress
                  type="dashboard"
                  percent={matchResult.overallScore}
                  size={156}
                  strokeColor={{
                    '0%': '#6366f1',
                    '100%': getScoreColor(matchResult.overallScore),
                  }}
                  format={(p) => (
                    <div>
                      <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{p}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>CV–JD Match</div>
                    </div>
                  )}
                />
              </Col>
              <Col xs={24} sm={17}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                  <div>
                    <Space wrap style={{ marginBottom: 6 }}>
                      <Tag
                        color={
                          matchResult.overallScore >= 82
                            ? 'success'
                            : matchResult.overallScore >= 65
                            ? 'blue'
                            : 'warning'
                        }
                        style={{ fontWeight: 700 }}
                      >
                        {matchResult.readinessTier}
                      </Tag>
                      <Tag color="cyan" style={{ fontWeight: 700 }}>
                        ATS Keyword Coverage: {matchResult.atsKeywordCoveragePercent}%
                      </Tag>
                      <Tag color="purple">
                        {usedLiveAi ? 'Live AI Enriched' : 'Verified Deterministic Engine'}
                      </Tag>
                    </Space>
                    <Title level={4} style={{ margin: '4px 0 0 0' }}>
                      {roleTitle || 'Target Role Assessment'}
                    </Title>
                  </div>
                  <Space wrap className="no-print">
                    <Button
                      type="primary"
                      icon={<DownloadOutlined />}
                      onClick={() => {
                        downloadMarkdown(buildUpdatedCvMarkdown(), 'updated-tailored-resume.md');
                        message.success('Downloaded Updated Resume (.md)!');
                      }}
                      className="apple-button-primary"
                    >
                      Download Updated CV (.md)
                    </Button>
                    <Button
                      className="apple-button-glass"
                      icon={<PrinterOutlined />}
                      onClick={triggerPrintToPdf}
                    >
                      Print / Save PDF
                    </Button>
                    <Button
                      className="apple-button-glass"
                      icon={<FileTextOutlined />}
                      onClick={handleExportPacket}
                    >
                      Full Packet (.md)
                    </Button>
                  </Space>
                </div>

                <Paragraph style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 0 }}>
                  {matchResult.executiveVerdict}
                </Paragraph>
              </Col>
            </Row>
          </div>

          {/* Interactive Feedback Refinement Bar */}
          <div className="apple-glass no-print" style={{ padding: '16px 22px', borderLeft: '4px solid #10b981' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <Space>
                <MessageOutlined style={{ color: '#10b981', fontSize: 16 }} />
                <Text strong style={{ fontSize: 13 }}>
                  Refine Tailored CV & Kit on Feedback
                </Text>
              </Space>
              <Space wrap size={6}>
                {[
                  'Emphasize n8n & MCP automation ownership',
                  'Make outreach message shorter and sharper',
                  'Highlight data verification & reporting',
                ].map((tip) => (
                  <Tag
                    key={tip}
                    color="blue"
                    style={{ cursor: 'pointer', fontSize: 11 }}
                    onClick={() => setFeedbackText(tip)}
                  >
                    + {tip}
                  </Tag>
                ))}
              </Space>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Input
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                onPressEnter={() => {
                  if (feedbackText.trim()) {
                    handleAnalyze(feedbackText);
                    setFeedbackText('');
                  }
                }}
                placeholder="Tell the AI what to emphasize or adjust in your tailored summary & bullets..."
                style={{ flex: 1, minWidth: 240 }}
              />
              <Button
                type="primary"
                className="apple-button-primary"
                icon={<SendOutlined />}
                disabled={!feedbackText.trim() || loading}
                onClick={() => {
                  if (feedbackText.trim()) {
                    handleAnalyze(feedbackText);
                    setFeedbackText('');
                  }
                }}
              >
                Refine Match Kit
              </Button>
            </div>
          </div>

          {/* Detailed Workspace Tabs */}
          <div className="apple-glass" style={{ padding: '22px 26px' }}>
            <Tabs
              size="large"
              items={[
                {
                  key: 'requirements',
                  label: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                      <AuditOutlined /> Requirement Match & Gaps
                    </span>
                  ),
                  children: (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                      <Row gutter={[16, 16]}>
                        {[
                          { label: 'Workflow & APIs', val: matchResult.subScores.workflowAutomationFit, color: '#6366f1' },
                          { label: 'Technical Stack', val: matchResult.subScores.technicalStackFit, color: '#06b6d4' },
                          { label: 'Analytics & Research', val: matchResult.subScores.analyticsAndResearchFit, color: '#10b981' },
                          { label: 'Cross-Functional AI', val: matchResult.subScores.crossFunctionalImpact, color: '#8b5cf6' },
                          { label: 'ATS Keywords', val: matchResult.subScores.atsKeywordAlignment, color: '#f59e0b' },
                        ].map((s) => (
                          <Col xs={12} sm={8} md={4} key={s.label} style={{ flex: '1 1 180px' }}>
                            <Card size="small" style={{ borderRadius: 12, background: subBoxBg, border: subBoxBorder }}>
                              <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
                                {s.label}
                              </Text>
                              <Progress percent={s.val} strokeColor={s.color} size="small" />
                            </Card>
                          </Col>
                        ))}
                      </Row>

                      <Row gutter={[16, 16]}>
                        <Col xs={24} md={12}>
                          <div style={{ background: subBoxBg, border: subBoxBorder, padding: 16, borderRadius: 12, height: '100%' }}>
                            <Text strong style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                              <CheckCircleFilled /> Verified CV Strengths
                            </Text>
                            <ul style={{ paddingLeft: 18, margin: 0, fontSize: 13, lineHeight: 1.7 }}>
                              {matchResult.topStrengths.map((str, i) => (
                                <li key={i}>{str}</li>
                              ))}
                            </ul>
                          </div>
                        </Col>
                        <Col xs={24} md={12}>
                          <div style={{ background: subBoxBg, border: subBoxBorder, padding: 16, borderRadius: 12, height: '100%' }}>
                            <Text strong style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                              <ExclamationCircleOutlined /> Priority Gaps to Address Honestly
                            </Text>
                            <ul style={{ paddingLeft: 18, margin: 0, fontSize: 13, lineHeight: 1.7 }}>
                              {matchResult.priorityGapsToClose.map((gap, i) => (
                                <li key={i}>{gap}</li>
                              ))}
                            </ul>
                          </div>
                        </Col>
                      </Row>

                      <Table
                        pagination={false}
                        size="small"
                        scroll={{ x: 680 }}
                        dataSource={matchResult.requirementMatches.map((m, idx) => ({ ...m, key: idx }))}
                        columns={[
                          {
                            title: 'Requirement',
                            dataIndex: 'skill',
                            key: 'skill',
                            render: (v: string, rec) => (
                              <div>
                                <Text strong>{v}</Text>
                                <div style={{ fontSize: 11, color: '#94a3b8' }}>{rec.category}</div>
                              </div>
                            ),
                          },
                          {
                            title: 'Status',
                            dataIndex: 'status',
                            key: 'status',
                            width: 115,
                            render: (status: string) => {
                              if (status === 'Matched') {
                                return <Tag color="success" icon={<CheckCircleFilled />}>Matched</Tag>;
                              }
                              if (status === 'Partial') {
                                return <Tag color="warning" icon={<ExclamationCircleOutlined />}>Partial</Tag>;
                              }
                              return <Tag color="error" icon={<CloseCircleFilled />}>Missing</Tag>;
                            },
                          },
                          {
                            title: 'CV Evidence',
                            dataIndex: 'evidenceInCv',
                            key: 'evidenceInCv',
                            render: (v: string) => <Text type="secondary" style={{ fontSize: 12 }}>{v}</Text>,
                          },
                          {
                            title: 'Tailoring Recommendation',
                            dataIndex: 'recommendation',
                            key: 'recommendation',
                            render: (v: string) => <Text style={{ fontSize: 12 }}>{v}</Text>,
                          },
                        ]}
                      />
                    </div>
                  ),
                },
                {
                  key: 'tailoring',
                  label: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                      <FileTextOutlined /> Updated CV Summary & Bullets
                    </span>
                  ),
                  children: (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                      <Card
                        style={{ borderRadius: 12 }}
                        title="Tailored Executive Summary (ATS Optimized)"
                        extra={<CopyButton text={matchResult.tailoredSummary} label="Copy Summary" />}
                      >
                        <div style={{ background: subBoxBg, border: subBoxBorder, padding: 16, borderRadius: 10, fontSize: 14, lineHeight: 1.65 }}>
                          {matchResult.tailoredSummary}
                        </div>
                      </Card>

                      <Card
                        style={{ borderRadius: 12 }}
                        title="High-Impact Resume Bullet Upgrades"
                        extra={
                          <CopyButton
                            text={matchResult.bulletUpgrades.map((b) => `• ${b.upgradedBullet}`).join('\n')}
                            label="Copy All Bullets"
                          />
                        }
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                          {matchResult.bulletUpgrades.map((b, idx) => (
                            <div key={idx} style={{ background: subBoxBg, border: subBoxBorder, padding: 16, borderRadius: 10 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  <strong>Original Focus:</strong> {b.originalFocus}
                                </Text>
                                <CopyButton text={b.upgradedBullet} iconOnly size="small" />
                              </div>
                              <div style={{ background: innerCardBg, border: subBoxBorder, borderLeft: '4px solid #6366f1', padding: '10px 14px', borderRadius: 8, marginBottom: 8 }}>
                                <Text strong style={{ fontSize: 13 }}>{b.upgradedBullet}</Text>
                              </div>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                <BulbOutlined style={{ color: '#f59e0b', marginRight: 6 }} />
                                {b.impactReason}
                              </Text>
                            </div>
                          ))}
                        </div>
                      </Card>
                    </div>
                  ),
                },
                {
                  key: 'outreach',
                  label: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                      <MessageOutlined /> Outreach & Interview Prep
                    </span>
                  ),
                  children: (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                      <Card
                        style={{ borderRadius: 12 }}
                        title="Recruiter / Hiring Manager Outreach Note"
                        extra={<CopyButton text={matchResult.recruiterOutreachNote} label="Copy Message" />}
                      >
                        <div style={{ background: subBoxBg, border: subBoxBorder, padding: 16, borderRadius: 10, fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                          {matchResult.recruiterOutreachNote}
                        </div>
                      </Card>

                      <Card style={{ borderRadius: 12 }} title="Likely Interview Questions & Verified Talking Points">
                        <Row gutter={[16, 16]}>
                          {matchResult.interviewPrep.map((item, idx) => (
                            <Col xs={24} md={12} key={idx}>
                              <div style={{ background: subBoxBg, border: subBoxBorder, padding: 16, borderRadius: 10, height: '100%' }}>
                                <Tag color="purple" style={{ marginBottom: 8 }}>Q{idx + 1} • {item.whatTheyTest}</Tag>
                                <Title level={5} style={{ margin: '0 0 8px 0', fontSize: 14 }}>
                                  {item.question}
                                </Title>
                                <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.55 }}>
                                  <strong style={{ color: '#10b981' }}>Talking Point: </strong>
                                  {item.suggestedTalkingPoint}
                                </Text>
                              </div>
                            </Col>
                          ))}
                        </Row>
                      </Card>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
};
