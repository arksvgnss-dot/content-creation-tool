import React from 'react';
import { Card, Table, Tag, Typography } from 'antd';
import { CalendarOutlined, FireOutlined, MinusOutlined } from '@ant-design/icons';
import { TimingOptimizerOutput } from '../../types/skills';
import { useTheme } from '../../context/ThemeContext';

const { Text } = Typography;

interface ScheduleHeatmapProps {
  timingData?: TimingOptimizerOutput;
}

export const ScheduleHeatmap: React.FC<ScheduleHeatmapProps> = ({ timingData }) => {
  const { isDarkMode } = useTheme();
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timeWindows = [
    { key: 'morning', label: 'Morning (7 AM - 10 AM)' },
    { key: 'midday', label: 'Midday Lunch (11 AM - 2 PM)' },
    { key: 'evening', label: 'Afternoon / Commute (4 PM - 7 PM)' },
    { key: 'night', label: 'Night Relaxation (8 PM - 11 PM)' },
  ];

  // Map slots from platform schedules
  const activeSlots = new Set<string>();
  timingData?.platformSchedules.forEach((ps) => {
    ps.slots.forEach((s) => {
      // Find matching window
      const lowerTime = s.timeLocal.toLowerCase();
      let windowKey = 'morning';
      if (lowerTime.includes('11') || lowerTime.includes('12') || lowerTime.includes('1:') || lowerTime.includes('2:')) {
        windowKey = 'midday';
      } else if (lowerTime.includes('4:') || lowerTime.includes('5:') || lowerTime.includes('6:') || lowerTime.includes('7:')) {
        windowKey = 'evening';
      } else if (lowerTime.includes('8:') || lowerTime.includes('9:') || lowerTime.includes('10:') && lowerTime.includes('pm')) {
        windowKey = 'night';
      }
      activeSlots.add(`${s.dayOfWeek.toLowerCase()}_${windowKey}`);
    });
  });

  const columns = [
    {
      title: 'Time Window',
      dataIndex: 'window',
      key: 'window',
      render: (text: string) => <Text strong>{text}</Text>,
    },
    ...days.map((day) => ({
      title: day.substring(0, 3),
      dataIndex: day.toLowerCase(),
      key: day.toLowerCase(),
      align: 'center' as const,
      render: (isSlot: boolean) => {
        if (isSlot) {
          return (
            <Tag
              color="volcano"
              style={{
                borderRadius: 8,
                padding: '4px 8px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <FireOutlined /> Peak
            </Tag>
          );
        }
        return <MinusOutlined style={{ color: isDarkMode ? '#334155' : '#cbd5e1', fontSize: 12 }} />;
      },
    })),
  ];

  const dataSource = timeWindows.map((tw, idx) => {
    const row: any = { key: idx, window: tw.label };
    days.forEach((day) => {
      const matchKey = `${day.toLowerCase()}_${tw.key}`;
      row[day.toLowerCase()] = activeSlots.has(matchKey);
    });
    return row;
  });

  return (
    <Card
      style={{ borderRadius: 12, marginTop: 16 }}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <CalendarOutlined style={{ color: '#6366f1' }} />
          <span>Weekly Publishing Heatmap (High-Impact Slots)</span>
        </div>
      }
    >
      <Table
        pagination={false}
        columns={columns}
        dataSource={dataSource}
        size="small"
        bordered
        scroll={{ x: 600 }}
      />
    </Card>
  );
};
