import React from 'react';
import { Card, Row, Col, Tag, Typography, Space, Button, Alert, Table } from 'antd';
import {
  ClockCircleOutlined,
  CalendarOutlined,
  GlobalOutlined,
  WarningOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { TimingOptimizerOutput } from '../../types/skills';
import { PlatformIcon } from '../Common/PlatformIcon';
import { CopyButton } from '../Common/CopyButton';
import { ScheduleHeatmap } from './ScheduleHeatmap';
import { useTheme } from '../../context/ThemeContext';

const { Title, Text, Paragraph } = Typography;

interface TimingOptimizerViewProps {
  data?: TimingOptimizerOutput;
  onRetry?: () => void;
  retrying?: boolean;
}

export const TimingOptimizerView: React.FC<TimingOptimizerViewProps> = ({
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
          message="Posting Schedule data unavailable"
          description="This section could not be generated or was skipped."
          action={
            onRetry && (
              <Button size="small" type="primary" icon={<ReloadOutlined />} onClick={onRetry} loading={retrying}>
                Retry Timing Optimizer
              </Button>
            )
          }
        />
      </Card>
    );
  }

  const allTimingText = `Weekly Cadence: ${data.suggestedFrequency}\nBest Days: ${data.bestDaysOverall.join(', ')}\nUser Timezone: ${data.userTimezone} | Audience: ${data.audienceRegion}\n\n` +
    data.platformSchedules
      .map(
        (ps) =>
          `Platform: ${ps.platform} (${ps.weeklyPostingFrequency})\nAvoid: ${ps.avoidHours}\n` +
          ps.slots
            .map(
              (s) =>
                `  - Slot ${s.slotNumber}: ${s.dayOfWeek} at ${s.timeLocal} local (${s.timeAudienceRegion} target) - ${s.reasoning}`
            )
            .join('\n')
      )
      .join('\n\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Overview Card */}
      <Card
        style={{
          borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(99, 102, 241, 0.05) 100%)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <ClockCircleOutlined style={{ color: '#f59e0b' }} /> WHEN to Post: Chronobiological Timing
            </Title>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              <Tag color="blue" icon={<GlobalOutlined />}>
                Your Timezone: {data.userTimezone}
              </Tag>
              <Tag color="cyan" icon={<GlobalOutlined />}>
                Audience Region: {data.audienceRegion}
              </Tag>
              <Tag color="gold" icon={<CalendarOutlined />}>
                Cadence: {data.suggestedFrequency}
              </Tag>
            </div>
            <div style={{ marginTop: 8 }}>
              <Text strong style={{ fontSize: 13 }}>Best Days to Post: </Text>
              {data.bestDaysOverall.map((d, idx) => (
                <Tag color="green" key={idx} style={{ fontWeight: 600 }}>
                  {d}
                </Tag>
              ))}
            </div>
          </div>
          <Space>
            <CopyButton text={allTimingText} label="Copy Complete Schedule" />
            {onRetry && (
              <Button size="small" icon={<ReloadOutlined />} onClick={onRetry} loading={retrying}>
                Recalculate Timing
              </Button>
            )}
          </Space>
        </div>
      </Card>

      {/* Platform Schedules Grid */}
      <Row gutter={[16, 16]}>
        {data.platformSchedules.map((schedule, idx) => (
          <Col xs={24} md={12} key={idx}>
            <Card
              hoverable
              style={{ borderRadius: 12, height: '100%' }}
              title={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <PlatformIcon platform={schedule.platform} size={20} showTag />
                  </div>
                  <Tag color="purple">{schedule.weeklyPostingFrequency}</Tag>
                </div>
              }
              extra={
                <CopyButton
                  text={schedule.slots
                    .map(
                      (s) =>
                        `${schedule.platform} Slot ${s.slotNumber}: ${s.dayOfWeek} at ${s.timeLocal} (${s.timeAudienceRegion}) - ${s.reasoning}`
                    )
                    .join('\n')}
                  iconOnly
                  size="small"
                  tooltip={`Copy ${schedule.platform} slots`}
                />
              }
            >
              <div style={{ marginBottom: 12 }}>
                <Text type="danger" style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <WarningOutlined /> {schedule.avoidHours}
                </Text>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {schedule.slots.map((slot) => (
                  <div
                    key={slot.slotNumber}
                    style={{
                      background: subBoxBg,
                      border: subBoxBorder,
                      padding: '10px 12px',
                      borderRadius: 8,
                      borderLeft: '3px solid #6366f1',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <Text strong style={{ fontSize: 13 }}>
                        {slot.dayOfWeek}
                      </Text>
                      <Tag color="orange" style={{ fontWeight: 600 }}>
                        {slot.expectedPeakTraffic} Traffic
                      </Tag>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
                      <Text style={{ fontSize: 13, fontWeight: 700, color: isDarkMode ? '#a5b4fc' : '#4f46e5', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <ClockCircleOutlined /> {slot.timeLocal} (Local)
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <GlobalOutlined /> {slot.timeAudienceRegion} (Target)
                      </Text>
                    </div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {slot.reasoning}
                    </Text>
                  </div>
                ))}
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Heatmap Visualization */}
      <ScheduleHeatmap timingData={data} />
    </div>
  );
};
