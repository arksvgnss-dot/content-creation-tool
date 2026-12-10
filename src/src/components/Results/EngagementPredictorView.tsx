import React from 'react';
import {
  Card,
  Row,
  Col,
  Progress,
  Tag,
  Typography,
  Space,
  Button,
  Alert,
  Statistic,
  Divider,
} from 'antd';
import {
  SafetyCertificateOutlined,
  ThunderboltFilled,
  ArrowUpOutlined,
  CheckCircleFilled,
  ReloadOutlined,
  InfoCircleOutlined,
  LineChartOutlined,
  StarOutlined,
  AimOutlined,
  BulbOutlined,
  FireOutlined,
  MobileOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { EngagementPredictorOutput } from '../../types/skills';
import { CopyButton } from '../Common/CopyButton';
import { useTheme } from '../../context/ThemeContext';

const { Title, Text, Paragraph } = Typography;

interface EngagementPredictorViewProps {
  data?: EngagementPredictorOutput;
  onRetry?: () => void;
  onRegenerateWithImprovements?: () => void;
  retrying?: boolean;
}

export const EngagementPredictorView: React.FC<EngagementPredictorViewProps> = ({
  data,
  onRetry,
  onRegenerateWithImprovements,
  retrying,
}) => {
  const { isDarkMode } = useTheme();
  const subBoxBg = isDarkMode ? '#151926' : 'rgba(0,0,0,0.02)';
  const subBoxBorder = isDarkMode ? '1px solid #282f44' : '1px solid rgba(0,0,0,0.05)';
  if (!data) {
    return (
      <Card style={{ borderRadius: 12 }}>
        <Alert
          type="warning"
          showIcon
          message="Engagement Prediction data unavailable"
          description="This section could not be generated or was skipped."
          action={
            onRetry && (
              <Button size="small" type="primary" icon={<ReloadOutlined />} onClick={onRetry} loading={retrying}>
                Retry Predictor
              </Button>
            )
          }
        />
      </Card>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#10b981'; // Green
    if (score >= 70) return '#6366f1'; // Indigo
    if (score >= 50) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  const getReachColor = (tier: string) => {
    if (tier.includes('Viral')) return 'magenta';
    if (tier.includes('High Impact')) return 'purple';
    if (tier.includes('Growing')) return 'blue';
    return 'default';
  };

  const allAuditText = `Overall Viral Readiness Score: ${data.overallScore}/100\n` +
    `Reach Tier: ${data.estimatedReachTier} (Confidence: ${data.confidence})\n` +
    `Predicted Engagement Rate: ${data.predictedEngagementRate.low}% - ${data.predictedEngagementRate.high}% (Expected: ~${data.predictedEngagementRate.expected}%)\n\n` +
    `Sub-Scores:\n` +
    `- Hook Strength: ${data.subScores.hookStrength}/100\n` +
    `- Clarity: ${data.subScores.clarity}/100\n` +
    `- Trend Fit: ${data.subScores.trendFit}/100\n` +
    `- Platform Fit: ${data.subScores.platformFit}/100\n` +
    `- CTA Strength: ${data.subScores.ctaStrength}/100\n` +
    `- Originality: ${data.subScores.originality}/100\n\n` +
    `Top 3 Improvements:\n` +
    data.topImprovements
      .map(
        (imp, i) =>
          `${i + 1}. Issue: ${imp.issue}\n   Fix: ${imp.fix} (+${imp.potentialScoreLift} points)`
      )
      .join('\n\n') +
    `\n\n${data.disclaimer}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Disclaimer Banner */}
      <Alert
        type="info"
        showIcon
        icon={<InfoCircleOutlined />}
        message={
          <span style={{ fontWeight: 600 }}>
            {data.disclaimer || 'Predictions are AI estimates, not guarantees.'}
          </span>
        }
        description="Scores simulate platform algorithmic ranking signals, attention retention falloff, and conversion probability."
        style={{ borderRadius: 10 }}
      />

      {/* Hero Score & Forecast Card */}
      <Card
        style={{
          borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.06) 0%, rgba(16, 185, 129, 0.06) 100%)',
        }}
      >
        <Row gutter={[24, 24]} align="middle">
          {/* Main Dial Progress */}
          <Col xs={24} sm={8} style={{ textAlign: 'center' }}>
            <Progress
              type="dashboard"
              percent={data.overallScore}
              size={160}
              strokeColor={{
                '0%': '#6366f1',
                '100%': getScoreColor(data.overallScore),
              }}
              format={(percent) => (
                <div>
                  <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{percent}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Viral Readiness</div>
                </div>
              )}
            />
          </Col>

          {/* Forecast Statistics */}
          <Col xs={24} sm={16}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              <div>
                <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <SafetyCertificateOutlined style={{ color: '#10b981' }} /> Algorithmic Performance Forecast
                </Title>
                <Text type="secondary" style={{ fontSize: 13 }}>
                  Estimated benchmark projections based on current platform distribution curves
                </Text>
              </div>
              <CopyButton text={allAuditText} label="Copy Audit" />
            </div>

            <Row gutter={[16, 16]}>
              <Col xs={12} sm={8}>
                <Card size="small" style={{ borderRadius: 8, background: subBoxBg, border: subBoxBorder }}>
                  <Statistic
                    title="Expected Engagement"
                    value={data.predictedEngagementRate.expected}
                    precision={1}
                    suffix="%"
                    valueStyle={{ color: '#818cf8', fontWeight: 700 }}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    Range: {data.predictedEngagementRate.low}% - {data.predictedEngagementRate.high}%
                  </Text>
                </Card>
              </Col>
              <Col xs={12} sm={8}>
                <Card size="small" style={{ borderRadius: 8, background: subBoxBg, border: subBoxBorder }}>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                    Estimated Reach
                  </Text>
                  <Tag
                    color={getReachColor(data.estimatedReachTier)}
                    style={{ fontWeight: 700, padding: '4px 8px', marginTop: 8, borderRadius: 6 }}
                  >
                    {data.estimatedReachTier}
                  </Tag>
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card size="small" style={{ borderRadius: 8, background: subBoxBg, border: subBoxBorder }}>
                  <Statistic
                    title="Forecast Confidence"
                    value={data.confidence}
                    valueStyle={{
                      color: data.confidence === 'High' ? '#10b981' : '#f59e0b',
                      fontWeight: 700,
                    }}
                  />
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        {/* Sub-scores Radar/Bar Gauges */}
        <Col xs={24} lg={12}>
          <Card
            style={{ borderRadius: 12, height: '100%' }}
            title={
              <Space>
                <LineChartOutlined style={{ color: '#6366f1' }} />
                <span>Sub-Score Breakdown</span>
              </Space>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <AimOutlined style={{ color: '#ec4899' }} /> Hook Strength (0-3s retention)
                  </Text>
                  <Text strong>{data.subScores.hookStrength}/100</Text>
                </div>
                <Progress percent={data.subScores.hookStrength} strokeColor="#ec4899" size="small" />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <BulbOutlined style={{ color: '#6366f1' }} /> Message Clarity & Low Friction
                  </Text>
                  <Text strong>{data.subScores.clarity}/100</Text>
                </div>
                <Progress percent={data.subScores.clarity} strokeColor="#6366f1" size="small" />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <FireOutlined style={{ color: '#f59e0b' }} /> Trend & Cultural Alignment
                  </Text>
                  <Text strong>{data.subScores.trendFit}/100</Text>
                </div>
                <Progress percent={data.subScores.trendFit} strokeColor="#f59e0b" size="small" />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MobileOutlined style={{ color: '#10b981' }} /> Platform Culture & Format Fit
                  </Text>
                  <Text strong>{data.subScores.platformFit}/100</Text>
                </div>
                <Progress percent={data.subScores.platformFit} strokeColor="#10b981" size="small" />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircleOutlined style={{ color: '#06b6d4' }} /> Call To Action Precision
                  </Text>
                  <Text strong>{data.subScores.ctaStrength}/100</Text>
                </div>
                <Progress percent={data.subScores.ctaStrength} strokeColor="#06b6d4" size="small" />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text strong style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <StarOutlined style={{ color: '#8b5cf6' }} /> Originality & Distinctiveness
                  </Text>
                  <Text strong>{data.subScores.originality}/100</Text>
                </div>
                <Progress percent={data.subScores.originality} strokeColor="#8b5cf6" size="small" />
              </div>
            </div>

            {/* Strengths list */}
            {data.strengths && data.strengths.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <Divider style={{ margin: '12px 0' }}>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>Key Identified Strengths</span>
                </Divider>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {data.strengths.map((str, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <CheckCircleFilled style={{ color: '#10b981' }} />
                      <span>{str}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </Col>

        {/* Top 3 Improvements with Action */}
        <Col xs={24} lg={12}>
          <Card
            style={{ borderRadius: 12, height: '100%' }}
            title={
              <Space>
                <ThunderboltFilled style={{ color: '#f59e0b' }} />
                <span>Top 3 Actionable Improvements</span>
              </Space>
            }
            extra={
              onRegenerateWithImprovements && (
                <Button
                  type="primary"
                  size="small"
                  icon={<ReloadOutlined />}
                  onClick={onRegenerateWithImprovements}
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    borderColor: 'transparent',
                  }}
                >
                  Regenerate with improvements
                </Button>
              )
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {data.topImprovements.map((imp, idx) => (
                <div
                  key={idx}
                  style={{
                    background: subBoxBg,
                    border: subBoxBorder,
                    padding: 14,
                    borderRadius: 10,
                    borderLeft: '4px solid #f59e0b',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <Text strong style={{ fontSize: 13 }}>
                      #{idx + 1} {imp.issue}
                    </Text>
                    <Tag color="success" style={{ fontWeight: 700, borderRadius: 12 }}>
                      <ArrowUpOutlined /> +{imp.potentialScoreLift} pts
                    </Tag>
                  </div>
                  <Paragraph style={{ margin: 0, fontSize: 13 }} type="secondary">
                    <Text strong style={{ color: isDarkMode ? '#34d399' : '#059669' }}>Fix: </Text>
                    {imp.fix}
                  </Paragraph>
                </div>
              ))}
            </div>

            {onRegenerateWithImprovements && (
              <div style={{ marginTop: 20, textAlign: 'center' }}>
                <Button
                  type="default"
                  block
                  icon={<StarOutlined style={{ color: '#f59e0b' }} />}
                  onClick={onRegenerateWithImprovements}
                  style={{ fontWeight: 600 }}
                >
                  Apply All 3 Improvements & Re-Score
                </Button>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};
