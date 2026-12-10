import React from 'react';
import { Row, Col, Typography, Tag, Space, Button } from 'antd';
import {
  FireOutlined,
  CompassOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  LockOutlined,
  ThunderboltFilled,
  ThunderboltOutlined,
  SolutionOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const { Title, Paragraph, Text } = Typography;

export const AboutPage: React.FC = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const iconBg = isDarkMode ? '#1e2436' : 'rgba(0,0,0,0.03)';

  const skills = [
    {
      number: '01',
      title: 'TrendScout',
      question: 'WHAT is trending in markets & culture?',
      icon: <FireOutlined style={{ fontSize: 22, color: '#ef4444' }} />,
      color: '#ef4444',
      description:
        'Analyzes live internet chatter, search volume, rising hashtags, and sound formats in your niche. When Live Search is toggled, it grounds ideas in current social discourse and economic calendar releases.',
      tags: ['Live Web Search', 'Viral Formats', 'Hashtags', 'Difficulty Scoring'],
    },
    {
      number: '02',
      title: 'PlatformStrategist',
      question: 'WHERE should you post & how to beat competitors?',
      icon: <CompassOutlined style={{ fontSize: 22, color: '#10b981' }} />,
      color: '#10b981',
      description:
        'Ranks chosen platforms (Instagram, LinkedIn, YouTube, X, TikTok, Facebook, Threads) from 0-100 based on conversion alignment with your goal, while running competitor benchmarking to identify market whitespace.',
      tags: ['Algorithmic Ranking', 'Competitor Research', 'Market Whitespace', 'Funnel Fit'],
    },
    {
      number: '03',
      title: 'ContentArchitect',
      question: 'WHAT to say, HOW to make it & HOW to localize?',
      icon: <FileTextOutlined style={{ fontSize: 22, color: '#4f46e5' }} />,
      color: '#4f46e5',
      description:
        'Engineers 3-second hooks, video storyboards, self-service landing page wireframes for the AI Designer, paid search ad copies, and 1-click multilingual translations across APAC languages.',
      tags: ['3s Hook', 'Landing Page Wireframe', 'Ad Creative Kit', 'Multilingual Studio'],
    },
    {
      number: '04',
      title: 'TimingOptimizer',
      question: 'WHEN should you hit publish?',
      icon: <ClockCircleOutlined style={{ fontSize: 22, color: '#f59e0b' }} />,
      color: '#f59e0b',
      description:
        'Calculates global chronobiology: converts peak audience browsing slots into your local timezone (auto-detected), highlights weekly heatmaps, and synchronizes with global trading session overlaps.',
      tags: ['Dual Timezones', 'Weekly Heatmap', 'Session Synchronized', 'Algorithmic Indexing'],
    },
    {
      number: '05',
      title: 'EngagementPredictor',
      question: 'HOW will it perform & is it compliant?',
      icon: <SafetyCertificateOutlined style={{ fontSize: 22, color: '#06b6d4' }} />,
      color: '#06b6d4',
      description:
        'Grades your content 0-100 across 6 sub-scores, estimates reach tier, stress-tests regulatory compliance (CFD risk disclaimers), and provides actionable improvements with feedback iteration.',
      tags: ['Score 0-100', 'Reach Tier', 'Compliance Guardrail', 'Feedback Loop'],
    },
    {
      number: '06',
      title: 'JobSeekerAssist',
      question: 'HOW strong is your CV against a target role?',
      icon: <SolutionOutlined style={{ fontSize: 22, color: '#8b5cf6' }} />,
      color: '#8b5cf6',
      description:
        'Extracts text from uploaded PDF resumes or scraped portfolio/GitHub URLs, scores CV–JD alignment (0–100), upgrades resume bullets, and builds interview talking points with PDF and Markdown exports.',
      tags: ['Resume PDF Parser', 'Portfolio URL Scraper', 'CV–JD Scorer', 'PDF & Markdown Export'],
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ maxWidth: 1040, margin: '0 auto' }}
    >
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <div className="apple-pill-badge" style={{ marginBottom: 14 }}>
          <span>Architecture & Cognitive Engineering</span>
        </div>
        <Title
          level={2}
          className="apple-hero-headline"
          style={{ margin: '0 0 12px 0', fontSize: 'clamp(26px, 4vw, 36px)' }}
        >
          How the Autonomous AI Agent Skills Work
        </Title>
        <Paragraph type="secondary" style={{ fontSize: 16, maxWidth: 660, margin: '0 auto' }}>
          Content Creation Tool uses a multi-agent orchestration pipeline. Each skill executes a dedicated cognitive role with strict JSON schema validation, automatic retries, and fallback redundancy.
        </Paragraph>
      </div>

      <Row gutter={[20, 20]}>
        {skills.map((skill) => (
          <Col xs={24} md={12} key={skill.number}>
            <div
              className="apple-glass"
              style={{
                padding: '24px 28px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: iconBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {skill.icon}
                  </div>
                  <Tag style={{ borderRadius: 9999, fontWeight: 700, fontSize: 12, padding: '2px 10px' }}>
                    Skill {skill.number}
                  </Tag>
                </div>

                <Title level={4} style={{ margin: '0 0 4px 0', fontWeight: 700 }}>
                  {skill.title}
                </Title>
                <Text strong style={{ color: skill.color, fontSize: 13, display: 'block', marginBottom: 10 }}>
                  {skill.question}
                </Text>

                <Paragraph type="secondary" style={{ fontSize: 14, lineHeight: 1.6 }}>
                  {skill.description}
                </Paragraph>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                {skill.tags.map((tag, tIdx) => (
                  <Tag key={tIdx} style={{ borderRadius: 9999, margin: 0, fontSize: 11 }}>
                    {tag}
                  </Tag>
                ))}
              </div>
            </div>
          </Col>
        ))}

        {/* Privacy & Orchestration Architecture Card (Full Width) */}
        <Col xs={24}>
          <div
            className="apple-glass"
            style={{
              padding: '24px 28px',
              border: '1px solid rgba(79, 70, 229, 0.25)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'rgba(79, 70, 229, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4f46e5',
                }}
              >
                <LockOutlined style={{ fontSize: 20 }} />
              </div>
              <Title level={4} style={{ margin: 0, fontWeight: 700 }}>
                Privacy-First BYOK & Resilience Architecture
              </Title>
            </div>
            <Row gutter={[18, 12]}>
              <Col xs={24} md={8}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <SafetyCertificateOutlined style={{ color: '#10b981', fontSize: 16, marginTop: 3, flexShrink: 0 }} />
                  <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.5 }}>
                    <strong style={{ color: isDarkMode ? '#f8fafc' : '#0f172a' }}>Zero Intermediary Server:</strong> Calls go directly from browser to Gemini, OpenAI, Anthropic, or Copilot/GitHub Models.
                  </Text>
                </div>
              </Col>
              <Col xs={24} md={8}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <LockOutlined style={{ color: '#4f46e5', fontSize: 16, marginTop: 3, flexShrink: 0 }} />
                  <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.5 }}>
                    <strong style={{ color: isDarkMode ? '#f8fafc' : '#0f172a' }}>Web Crypto AES-GCM:</strong> Keys are encrypted client-side before localStorage persistence.
                  </Text>
                </div>
              </Col>
              <Col xs={24} md={8}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <ThunderboltOutlined style={{ color: '#8b5cf6', fontSize: 16, marginTop: 3, flexShrink: 0 }} />
                  <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.5 }}>
                    <strong style={{ color: isDarkMode ? '#f8fafc' : '#0f172a' }}>Graceful Fallback:</strong> Automatic retry with exponential backoff plus Interactive Demo Simulation fallback.
                  </Text>
                </div>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>

      {/* Enterprise Agent Architecture & MCP Ecosystem Section */}
      <div style={{ marginTop: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Tag color="cyan" style={{ borderRadius: 9999, fontWeight: 700, padding: '4px 12px' }}>
            Enterprise Marketing Integration
          </Tag>
          <Title level={3} style={{ margin: '10px 0 6px 0', fontWeight: 800 }}>
            Enterprise Agent Connectors & Automated Workflow Architecture
          </Title>
          <Paragraph type="secondary" style={{ maxWidth: 700, margin: '0 auto', fontSize: 14 }}>
            Engineered for high-velocity marketing teams to bridge AI reasoning with live market data feeds, regulatory compliance, and cross-functional design collaboration.
          </Paragraph>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <div
              className="apple-glass"
              style={{
                padding: '20px 22px',
                height: '100%',
                borderLeft: '4px solid #06b6d4',
              }}
            >
              <Tag color="cyan" style={{ borderRadius: 9999, marginBottom: 8 }}>MCP & Data Layer</Tag>
              <Title level={5} style={{ margin: '0 0 8px 0', fontWeight: 700 }}>Model Context Protocol (MCP)</Title>
              <Paragraph type="secondary" style={{ fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                Connects live financial market telemetry (MetaTrader 4/5 price action, TradingView economic events, and Perplexity grounding) directly into agent reasoning without manual data entry.
              </Paragraph>
            </div>
          </Col>

          <Col xs={24} md={8}>
            <div
              className="apple-glass"
              style={{
                padding: '20px 22px',
                height: '100%',
                borderLeft: '4px solid #10b981',
              }}
            >
              <Tag color="green" style={{ borderRadius: 9999, marginBottom: 8 }}>Design Collaboration</Tag>
              <Title level={5} style={{ margin: '0 0 8px 0', fontWeight: 700 }}>Self-Service Asset Kits</Title>
              <Paragraph type="secondary" style={{ fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                Enables AI Designers and copywriters to produce turn-key landing page wireframes, Google Search ad sets, Meta creative briefs, and 6-language APAC localized assets in seconds.
              </Paragraph>
            </div>
          </Col>

          <Col xs={24} md={8}>
            <div
              className="apple-glass"
              style={{
                padding: '20px 22px',
                height: '100%',
                borderLeft: '4px solid #8b5cf6',
              }}
            >
              <Tag color="purple" style={{ borderRadius: 9999, marginBottom: 8 }}>Workflow Automation</Tag>
              <Title level={5} style={{ margin: '0 0 8px 0', fontWeight: 700 }}>n8n & CRM Webhooks</Title>
              <Paragraph type="secondary" style={{ fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                Exports native n8n workflow definitions and webhook triggers to sync campaigns with HubSpot / Salesforce CRM, notify growth teams in Slack, and automate social queueing.
              </Paragraph>
            </div>
          </Col>
        </Row>
      </div>

      <div style={{ textAlign: 'center', marginTop: 44 }}>
        <Space wrap size="middle" style={{ justifyContent: 'center' }}>
          <Button
            type="primary"
            size="large"
            className="apple-button-primary"
            icon={<ThunderboltFilled />}
            onClick={() => navigate('/')}
            style={{
              paddingLeft: 28,
              paddingRight: 28,
              height: 44,
            }}
          >
            Launch Content Studio
          </Button>
          <Button
            size="large"
            className="apple-button-glass"
            icon={<SolutionOutlined />}
            onClick={() => navigate('/career-assist')}
            style={{
              paddingLeft: 24,
              paddingRight: 24,
              height: 44,
            }}
          >
            Try Job Seeker AI Assist
          </Button>
        </Space>
      </div>
    </motion.div>
  );
};
