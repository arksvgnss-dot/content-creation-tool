import React from 'react';
import { Card, Row, Col, Tag, Typography, Space, Button, Alert } from 'antd';
import {
  FireOutlined,
  CompassOutlined,
  SoundOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { TrendScoutOutput } from '../../types/skills';
import { CopyButton } from '../Common/CopyButton';
import { useTheme } from '../../context/ThemeContext';

const { Title, Text, Paragraph } = Typography;

interface TrendScoutViewProps {
  data?: TrendScoutOutput;
  onRetry?: () => void;
  retrying?: boolean;
}

export const TrendScoutView: React.FC<TrendScoutViewProps> = ({
  data,
  onRetry,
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
          message="Trend Scout data unavailable"
          description="This section could not be generated or was skipped."
          action={
            onRetry && (
              <Button size="small" type="primary" icon={<ReloadOutlined />} onClick={onRetry} loading={retrying}>
                Retry Trend Scout
              </Button>
            )
          }
        />
      </Card>
    );
  }

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Low':
        return 'success';
      case 'Medium':
        return 'warning';
      case 'High':
        return 'error';
      default:
        return 'default';
    }
  };

  const allTrendsText = data.trends
    .map(
      (t, idx) =>
        `${idx + 1}. ${t.title} (${t.platform})\n- Why: ${t.why_trending}\n- Format: ${t.recommendedFormat}\n- Hashtags: ${t.hashtags.join(' ')}\n`
    )
    .join('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header card with status note and copy button */}
      <Card
        style={{
          borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(168, 85, 247, 0.05) 100%)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <FireOutlined style={{ color: '#ef4444' }} /> Trend Intelligence & Creative Sparks
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Niche Focus: <Text strong>{data.nicheFocus}</Text>
            </Text>
          </div>
          <Space>
            <Tag color={data.isLiveSearch ? 'cyan' : 'default'} style={{ padding: '4px 10px', borderRadius: 12 }}>
              {data.statusNote}
            </Tag>
            <CopyButton text={allTrendsText} label="Copy All Trends" />
            {onRetry && (
              <Button size="small" icon={<ReloadOutlined />} onClick={onRetry} loading={retrying}>
                Refresh Trends
              </Button>
            )}
          </Space>
        </div>
      </Card>

      {/* Grid of Trend Items */}
      <Row gutter={[16, 16]}>
        {data.trends.map((trend, idx) => (
          <Col xs={24} md={12} key={idx}>
            <Card
              hoverable
              style={{
                height: '100%',
                borderRadius: 12,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <Tag color="purple" style={{ fontWeight: 600 }}>
                    {trend.platform}
                  </Tag>
                  <Space size={4}>
                    <Tag color="blue">{trend.freshness}</Tag>
                    <Tag color={getDifficultyColor(trend.difficulty)}>
                      {trend.difficulty} Effort
                    </Tag>
                  </Space>
                </div>

                <Title level={5} style={{ marginTop: 8, marginBottom: 8 }}>
                  {trend.title}
                </Title>

                <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 12 }}>
                  <Text strong style={{ color: 'inherit' }}>Why Trending: </Text>
                  {trend.why_trending}
                </Paragraph>

                <div style={{ marginBottom: 12, background: subBoxBg, border: subBoxBorder, padding: 10, borderRadius: 8 }}>
                  <Text style={{ fontSize: 12, display: 'block', marginBottom: 4 }} strong>
                    <CompassOutlined /> Recommended Format:
                  </Text>
                  <Text style={{ fontSize: 13 }}>{trend.recommendedFormat}</Text>
                </div>

                {trend.soundOrStyleSuggestion && (
                  <div style={{ marginBottom: 12 }}>
                    <Text style={{ fontSize: 12, color: '#8b5cf6' }}>
                      <SoundOutlined /> {trend.soundOrStyleSuggestion}
                    </Text>
                  </div>
                )}
              </div>

              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                  {trend.hashtags.map((tag, tIdx) => (
                    <Tag key={tIdx} style={{ borderRadius: 6, margin: 0 }}>
                      {tag.startsWith('#') ? tag : `#${tag}`}
                    </Tag>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <CopyButton
                    text={`${trend.title}\n${trend.why_trending}\nFormat: ${trend.recommendedFormat}\n${trend.hashtags.join(' ')}`}
                    label="Copy Trend"
                  />
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};
