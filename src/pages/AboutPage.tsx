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
  GlobalOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { BrandLogo } from '../components/Common/BrandLogo';

const { Title, Paragraph, Text } = Typography;

export const AboutPage: React.FC = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const iconBg = isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.04)';
  const iconBorder = isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(15, 23, 42, 0.08)';
  const accentColor = isDarkMode ? '#a5b4fc' : '#4f46e5';
  const neutralPillStyle: React.CSSProperties = {
    borderRadius: 9999,
    margin: 0,
    fontSize: 11,
    fontWeight: 600,
    background: iconBg,
    border: iconBorder,
    color: isDarkMode ? '#cbd5e1' : '#334155',
  };

  const skills = [
    {
      number: '01',
      title: 'TrendScout',
      question: 'WHAT is trending right now?',
      icon: <FireOutlined style={{ fontSize: 20, color: accentColor }} />,
      description:
        'Queries real-time Google News, Wikipedia summaries, and Hacker News threads to surface breaking angles, hashtags, and content formats tailored to your exact topic.',
      tags: ['Live Web News', 'Wikipedia Extracts', 'Hashtag Extraction'],
    },
    {
      number: '02',
      title: 'PlatformStrategist',
      question: 'WHERE should you publish?',
      icon: <CompassOutlined style={{ fontSize: 20, color: accentColor }} />,
      description:
        'Ranks Instagram, LinkedIn, YouTube, Twitter (X), Reddit, TikTok, Facebook, and Threads based on conversion fit, competitor gaps, and audience behavior.',
      tags: ['Platform Ranking', 'Reddit & Social', 'Market Whitespace'],
    },
    {
      number: '03',
      title: 'ContentArchitect',
      question: 'WHAT to say & HOW to produce it?',
      icon: <FileTextOutlined style={{ fontSize: 20, color: accentColor }} />,
      description:
        'Generates 3-second opening hooks, A/B variations, full timestamped scripts, scene-by-scene video storyboards, captions, and production checklists.',
      tags: ['Opening Hooks', 'Video Storyboards', 'Copy-Ready Captions'],
    },
    {
      number: '04',
      title: 'TimingOptimizer',
      question: 'WHEN should you post?',
      icon: <ClockCircleOutlined style={{ fontSize: 20, color: accentColor }} />,
      description:
        'Maps optimal weekly posting slots converted automatically between your browser timezone and your target audience window.',
      tags: ['Auto Timezone', 'Peak Windows', 'Posting Cadence'],
    },
    {
      number: '05',
      title: 'EngagementPredictor',
      question: 'HOW strong is the draft?',
      icon: <SafetyCertificateOutlined style={{ fontSize: 20, color: accentColor }} />,
      description:
        'Evaluates clarity, hook retention, trend alignment, and call-to-action strength (0–100), providing 3 concrete improvements you can apply with one click.',
      tags: ['0–100 Scoring', 'Reach Estimate', 'Feedback Iteration'],
    },
    {
      number: '06',
      title: 'JobSeekerAssist',
      question: 'HOW well does your CV match?',
      icon: <SolutionOutlined style={{ fontSize: 20, color: accentColor }} />,
      description:
        'Parses uploaded PDF resumes or scrapes GitHub/portfolio URLs in the browser, scores CV–JD alignment, upgrades bullets, and generates interview prep.',
      tags: ['Local PDF Parser', 'GitHub Scraper', 'PDF & Markdown Export'],
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{ maxWidth: 1000, margin: '0 auto' }}
    >
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ marginBottom: 14 }}>
          <BrandLogo size={52} />
        </div>
        <div className="apple-pill-badge" style={{ marginBottom: 12 }}>
          <span>Open-Source Multi-Agent Architecture</span>
        </div>
        <Title
          level={2}
          className="apple-hero-headline"
          style={{ margin: '0 0 10px 0', fontSize: 'clamp(24px, 3.8vw, 34px)' }}
        >
          How Content Creation Studio Works
        </Title>
        <Paragraph type="secondary" style={{ fontSize: 15, maxWidth: 640, margin: '0 auto' }}>
          A modular multi-agent workflow with Zod runtime validation, zero-key real-time web grounding, and optional BYOK inference across leading AI models.
        </Paragraph>
      </div>

      <Row gutter={[16, 16]}>
        {skills.map((skill) => (
          <Col xs={24} md={12} key={skill.number}>
            <div
              className="apple-glass"
              style={{
                padding: '22px 24px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 11,
                      background: iconBg,
                      border: iconBorder,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {skill.icon}
                  </div>
                  <Tag style={neutralPillStyle}>
                    Skill {skill.number}
                  </Tag>
                </div>

                <Title level={4} style={{ margin: '0 0 4px 0', fontWeight: 700, fontSize: 17 }}>
                  {skill.title}
                </Title>
                <Text strong style={{ color: accentColor, fontSize: 12, display: 'block', marginBottom: 8 }}>
                  {skill.question}
                </Text>

                <Paragraph type="secondary" style={{ fontSize: 13, lineHeight: 1.6, margin: 0 }}>
                  {skill.description}
                </Paragraph>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                {skill.tags.map((tag, tIdx) => (
                  <Tag key={tIdx} style={neutralPillStyle}>
                    {tag}
                  </Tag>
                ))}
              </div>
            </div>
          </Col>
        ))}

        {/* Core Architecture Highlights */}
        <Col xs={24}>
          <div className="apple-glass" style={{ padding: '22px 24px', marginTop: 4 }}>
            <Title level={5} style={{ margin: '0 0 14px 0', fontWeight: 700 }}>
              Core Platform Guarantees
            </Title>
            <Row gutter={[18, 12]}>
              <Col xs={24} md={8}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <GlobalOutlined style={{ color: accentColor, fontSize: 16, marginTop: 3, flexShrink: 0 }} />
                  <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.5 }}>
                    <strong style={{ color: isDarkMode ? '#f8fafc' : '#0f172a' }}>Zero-Key Live Search:</strong> Fetches real-time news, Wikipedia, and Hacker News without requiring paid keys.
                  </Text>
                </div>
              </Col>
              <Col xs={24} md={8}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <LockOutlined style={{ color: accentColor, fontSize: 16, marginTop: 3, flexShrink: 0 }} />
                  <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.5 }}>
                    <strong style={{ color: isDarkMode ? '#f8fafc' : '#0f172a' }}>Web Crypto AES-GCM:</strong> Keys for Gemini, OpenAI, Claude, and Meta AI stay encrypted client-side.
                  </Text>
                </div>
              </Col>
              <Col xs={24} md={8}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <ThunderboltOutlined style={{ color: accentColor, fontSize: 16, marginTop: 3, flexShrink: 0 }} />
                  <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.5 }}>
                    <strong style={{ color: isDarkMode ? '#f8fafc' : '#0f172a' }}>Resilient Fallback:</strong> Schema-validated responses with automatic provider cascade.
                  </Text>
                </div>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>

      <div style={{ textAlign: 'center', marginTop: 36 }}>
        <Space wrap size="middle" style={{ justifyContent: 'center' }}>
          <Button
            type="primary"
            size="large"
            className="apple-button-primary"
            icon={<ThunderboltFilled />}
            onClick={() => navigate('/')}
            style={{ paddingLeft: 26, paddingRight: 26, height: 42 }}
          >
            Open Create Studio
          </Button>
          <Button
            size="large"
            className="apple-button-glass"
            icon={<SolutionOutlined />}
            onClick={() => navigate('/career-assist')}
            style={{ paddingLeft: 22, paddingRight: 22, height: 42 }}
          >
            Open Career Assist
          </Button>
        </Space>
      </div>
    </motion.div>
  );
};
