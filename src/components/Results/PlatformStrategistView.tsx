import React from 'react';
import { Card, Row, Col, Progress, Tag, Typography, Space, Button, Alert } from 'antd';
import {
  TrophyOutlined,
  CheckCircleFilled,
  ThunderboltOutlined,
  ReloadOutlined,
  AimOutlined,
  StarFilled,
  AuditOutlined,
  CompassOutlined,
  ThunderboltFilled,
} from '@ant-design/icons';
import { PlatformStrategistOutput } from '../../types/skills';
import { PlatformIcon } from '../Common/PlatformIcon';
import { CopyButton } from '../Common/CopyButton';
import { useTheme } from '../../context/ThemeContext';

const { Title, Text, Paragraph } = Typography;

interface PlatformStrategistViewProps {
  data?: PlatformStrategistOutput;
  onRetry?: () => void;
  retrying?: boolean;
}

export const PlatformStrategistView: React.FC<PlatformStrategistViewProps> = ({
  data,
  onRetry,
  retrying,
}) => {
  const { isDarkMode } = useTheme();
  if (!data) {
    return (
      <Card style={{ borderRadius: 12 }}>
        <Alert
          type="warning"
          showIcon
          message="Platform Strategy data unavailable"
          description="This section could not be generated or was skipped."
          action={
            onRetry && (
              <Button size="small" type="primary" icon={<ReloadOutlined />} onClick={onRetry} loading={retrying}>
                Retry Platform Strategist
              </Button>
            )
          }
        />
      </Card>
    );
  }

  const allStrategyText = `Omnichannel Strategy Summary:\n${data.overallStrategySummary}\n\nPrimary Anchor: ${data.primaryRecommendation}\n\n` +
    data.rankedPlatforms
      .map(
        (p) =>
          `#${p.rank} ${p.platform} (Score: ${p.score}/100)\n- Strategy: ${p.reason}\n- Best Format: ${p.recommendedContentType}\n- Audience Match: ${p.audienceMatch}\n- Key Tactic: ${p.keyTactic}\n`
      )
      .join('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Strategy Overview Card */}
      <Card
        style={{
          borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(99, 102, 241, 0.05) 100%)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ maxWidth: 850 }}>
            <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrophyOutlined style={{ color: '#10b981' }} /> WHERE to Post: Algorithmic Ranking
            </Title>
            <Paragraph style={{ margin: '8px 0 4px 0', fontSize: 14 }}>
              {data.overallStrategySummary}
            </Paragraph>
            <Space style={{ marginTop: 6 }}>
              <Text type="secondary" style={{ fontSize: 13 }}>Primary Content Anchor: </Text>
              <Tag color="success" style={{ fontWeight: 700, padding: '2px 8px', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <StarFilled style={{ color: '#f59e0b' }} /> {data.primaryRecommendation}
              </Tag>
            </Space>
          </div>
          <Space>
            <CopyButton text={allStrategyText} label="Copy Strategy" />
            {onRetry && (
              <Button size="small" icon={<ReloadOutlined />} onClick={onRetry} loading={retrying}>
                Refresh Strategy
              </Button>
            )}
          </Space>
        </div>
      </Card>

      {/* Ranked Platforms Grid */}
      <Row gutter={[16, 16]}>
        {data.rankedPlatforms.map((platform, idx) => (
          <Col xs={24} md={12} key={idx}>
            <Card
              hoverable
              style={{
                borderRadius: 12,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <PlatformIcon platform={platform.platform} size={22} showTag />
                    <Tag color="geekblue" style={{ fontWeight: 700, borderRadius: 12 }}>
                      Rank #{platform.rank}
                    </Tag>
                  </div>
                  {/* Score Progress Dial */}
                  <Progress
                    type="circle"
                    percent={platform.score}
                    size={48}
                    strokeColor={{
                      '0%': '#10b981',
                      '100%': '#6366f1',
                    }}
                    format={(percent) => (
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{percent}</span>
                    )}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <Text strong style={{ fontSize: 13, display: 'block', color: 'inherit' }}>
                    Why Post Here:
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {platform.reason}
                  </Text>
                </div>

                <div
                  style={{
                    marginBottom: 12,
                    background: isDarkMode ? 'rgba(129, 140, 248, 0.08)' : 'rgba(99, 102, 241, 0.04)',
                    border: `1px solid ${isDarkMode ? 'rgba(129, 140, 248, 0.15)' : 'rgba(99, 102, 241, 0.08)'}`,
                    padding: 10,
                    borderRadius: 8,
                  }}
                >
                  <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 2 }}>
                    <AimOutlined /> Recommended Content Format:
                  </Text>
                  <Text style={{ fontSize: 13, fontWeight: 600, color: isDarkMode ? '#a5b4fc' : '#4f46e5' }}>
                    {platform.recommendedContentType}
                  </Text>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 2 }}>
                    Audience Demographics Match:
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {platform.audienceMatch}
                  </Text>
                </div>

                <div style={{ marginBottom: 12, borderLeft: '3px solid #10b981', paddingLeft: 8 }}>
                  <Text strong style={{ fontSize: 12, display: 'block', color: isDarkMode ? '#34d399' : '#059669' }}>
                    <ThunderboltOutlined /> Algorithmic Growth Tactic:
                  </Text>
                  <Text style={{ fontSize: 13 }}>{platform.keyTactic}</Text>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <CopyButton
                  text={`${platform.platform} (Rank #${platform.rank}, Fit: ${platform.score}/100)\nFormat: ${platform.recommendedContentType}\nReason: ${platform.reason}\nTactic: ${platform.keyTactic}`}
                  label="Copy Platform Plan"
                />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Competitor Intelligence & Market Whitespace Matrix */}
      {(data.competitorInsights || data.marketWhitespace) && (
        <Card
          style={{ borderRadius: 12, marginTop: 8 }}
          title={
            <Space>
              <AuditOutlined style={{ color: '#06b6d4' }} />
              <span>Competitor Research & Market Differentiation Matrix</span>
            </Space>
          }
          extra={
            data.channelFunnelStage && (
              <Tag color="cyan" style={{ borderRadius: 9999, fontWeight: 600 }}>
                Funnel Alignment: {data.channelFunnelStage}
              </Tag>
            )
          }
        >
          {data.marketWhitespace && (
            <div
              style={{
                background: isDarkMode ? 'rgba(6, 182, 212, 0.08)' : 'rgba(6, 182, 212, 0.04)',
                border: '1px solid rgba(6, 182, 212, 0.25)',
                padding: '14px 18px',
                borderRadius: 10,
                marginBottom: 16,
              }}
            >
              <Text strong style={{ fontSize: 13, color: '#06b6d4', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <CompassOutlined /> Market Whitespace & Strategic Opportunity:
              </Text>
              <Text style={{ fontSize: 13, lineHeight: 1.5 }}>
                {data.marketWhitespace}
              </Text>
            </div>
          )}

          {data.competitorInsights && data.competitorInsights.length > 0 && (
            <Row gutter={[14, 14]}>
              {data.competitorInsights.map((comp, idx) => (
                <Col xs={24} md={12} key={idx}>
                  <div
                    style={{
                      background: isDarkMode ? '#151926' : 'rgba(0,0,0,0.02)',
                      border: `1px solid ${isDarkMode ? '#282f44' : 'rgba(0,0,0,0.06)'}`,
                      padding: 16,
                      borderRadius: 10,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <Text strong style={{ fontSize: 14 }}>
                          {comp.competitorName}
                        </Text>
                        <Tag color="volcano" style={{ borderRadius: 9999, fontSize: 11 }}>
                          Competitor Tactic
                        </Tag>
                      </div>
                      <div style={{ marginBottom: 10 }}>
                        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 2 }}>
                          Their Dominant Positioning:
                        </Text>
                        <Text style={{ fontSize: 12 }}>{comp.commonTactic}</Text>
                      </div>
                    </div>

                    <div style={{ borderTop: `1px solid ${isDarkMode ? '#282f44' : 'rgba(0,0,0,0.06)'}`, paddingTop: 10, marginTop: 8 }}>
                      <Text strong style={{ fontSize: 12, color: '#10b981', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                        <ThunderboltFilled /> Recommended Counter-Strategy:
                      </Text>
                      <Text style={{ fontSize: 12, fontWeight: 500 }}>
                        {comp.counterStrategy}
                      </Text>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          )}
        </Card>
      )}
    </div>
  );
};
