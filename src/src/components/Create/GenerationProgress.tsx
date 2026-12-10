import React from 'react';
import { Steps, Button, Typography, Space, Alert, Progress } from 'antd';
import {
  LoadingOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  ClockCircleOutlined,
  StopOutlined,
  RadarChartOutlined,
} from '@ant-design/icons';
import { SkillProgressState, SkillErrorState, SkillStatus } from '../../types';

const { Title, Text } = Typography;

interface GenerationProgressProps {
  progress: SkillProgressState;
  errors: SkillErrorState;
  onCancel: () => void;
}

export const GenerationProgress: React.FC<GenerationProgressProps> = ({
  progress,
  errors,
  onCancel,
}) => {
  const getStepStatus = (status: SkillStatus): 'wait' | 'process' | 'finish' | 'error' => {
    switch (status) {
      case 'running':
        return 'process';
      case 'done':
        return 'finish';
      case 'failed':
        return 'error';
      default:
        return 'wait';
    }
  };

  const getStepIcon = (status: SkillStatus) => {
    switch (status) {
      case 'running':
        return <LoadingOutlined style={{ color: '#4f46e5' }} />;
      case 'done':
        return <CheckCircleFilled style={{ color: '#10b981' }} />;
      case 'failed':
        return <CloseCircleFilled style={{ color: '#ef4444' }} />;
      default:
        return <ClockCircleOutlined style={{ color: '#94a3b8' }} />;
    }
  };

  const stepsList = [
    {
      title: 'TrendScout',
      description: 'Scouting breakout topics & formats',
      status: progress.trendScout,
      error: errors.trendScout,
    },
    {
      title: 'Strategist (WHERE)',
      description: 'Ranking platform conversion fit',
      status: progress.platformStrategist,
      error: errors.platformStrategist,
    },
    {
      title: 'Architect (WHAT+HOW)',
      description: 'Crafting hook, storyboard & script',
      status: progress.contentArchitect,
      error: errors.contentArchitect,
    },
    {
      title: 'Timing (WHEN)',
      description: 'Optimizing timezone posting slots',
      status: progress.timingOptimizer,
      error: errors.timingOptimizer,
    },
    {
      title: 'Predictor (RATE)',
      description: 'Grading retention & engagement',
      status: progress.engagementPredictor,
      error: errors.engagementPredictor,
    },
  ];

  // Calculate overall percentage
  const completedCount = Object.values(progress).filter((s) => s === 'done').length;
  const runningCount = Object.values(progress).filter((s) => s === 'running').length;
  const percent = Math.min(100, Math.round((completedCount / 5) * 100) + (runningCount > 0 ? 10 : 0));

  const hasAnyErrors = Object.keys(errors).length > 0;

  return (
    <div
      className="apple-glass"
      style={{
        marginTop: 24,
        padding: '24px 28px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
            <RadarChartOutlined style={{ color: '#4f46e5' }} /> AI Multi-Agent Pipeline Active
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Sequential trend scout, parallel strategy synthesis, and predictive scoring.
          </Text>
        </div>
        <Button danger icon={<StopOutlined />} onClick={onCancel} style={{ borderRadius: 10 }}>
          Cancel Generation
        </Button>
      </div>

      <div style={{ marginBottom: 24 }}>
        <Progress
          percent={percent}
          status={hasAnyErrors ? 'normal' : 'active'}
          strokeColor={{
            '0%': '#4f46e5',
            '100%': '#8b5cf6',
          }}
          size={{ height: 8 }}
        />
      </div>

      <Steps
        responsive
        items={stepsList.map((step) => ({
          title: <span style={{ fontWeight: 600 }}>{step.title}</span>,
          description: (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {step.description}
              </Text>
              {step.error && (
                <div
                  style={{
                    marginTop: 6,
                    padding: '6px 10px',
                    borderRadius: 8,
                    background: 'rgba(239, 68, 68, 0.12)',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    color: '#fca5a5',
                    fontSize: 11,
                    lineHeight: 1.4,
                  }}
                >
                  {step.error}
                </div>
              )}
            </div>
          ),
          status: getStepStatus(step.status),
          icon: getStepIcon(step.status),
        }))}
      />

      {hasAnyErrors && (
        <Alert
          type="warning"
          showIcon
          style={{ marginTop: 20, borderRadius: 12 }}
          message="Graceful Agent Recovery Active"
          description="The orchestrator gracefully degraded and rendered all successful skills. You can retry any individual failed section below."
        />
      )}
    </div>
  );
};
