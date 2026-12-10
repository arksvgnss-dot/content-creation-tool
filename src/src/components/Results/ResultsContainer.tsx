import React, { useState } from 'react';
import { Tabs, Button, Space, Typography, Tag, Divider, App, Input, Alert } from 'antd';
import {
  CompassOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  DownloadOutlined,
  PrinterOutlined,
  ReloadOutlined,
  ShareAltOutlined,
  SendOutlined,
  MessageOutlined,
} from '@ant-design/icons';
import { GenerationResult } from '../../types/skills';
import { SkillName } from '../../types';
import { PlatformStrategistView } from './PlatformStrategistView';
import { ContentArchitectView } from './ContentArchitectView';
import { TimingOptimizerView } from './TimingOptimizerView';
import { EngagementPredictorView } from './EngagementPredictorView';
import {
  downloadMarkdown,
  formatResultToMarkdown,
  copyToClipboard,
  triggerPrintToPdf,
} from '../../utils/exportUtils';

const { Title, Text } = Typography;

interface ResultsContainerProps {
  result: GenerationResult;
  onRegenerateAll: () => void;
  onRetrySkill: (skillName: SkillName) => Promise<void>;
  onRegenerateWithImprovements: () => void;
  onRefineWithFeedback?: (feedbackText: string) => void;
  retryingSkill?: SkillName | null;
}

export const ResultsContainer: React.FC<ResultsContainerProps> = ({
  result,
  onRegenerateAll,
  onRetrySkill,
  onRegenerateWithImprovements,
  onRefineWithFeedback,
  retryingSkill,
}) => {
  const { message } = App.useApp();
  const [activeTab, setActiveTab] = useState<string>('plan');
  const [feedbackText, setFeedbackText] = useState('');

  const handleExportMarkdown = () => {
    const md = formatResultToMarkdown(result);
    const safeTopic = (result.input.topic || result.input.niche)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 30);
    downloadMarkdown(md, `content-plan-${safeTopic}.md`);
    message.success('Downloaded Markdown plan!');
  };

  const handleExportPdf = () => {
    triggerPrintToPdf();
  };

  const handleShareAll = async () => {
    const md = formatResultToMarkdown(result);
    const ok = await copyToClipboard(md);
    if (ok) {
      message.success('Entire strategy copied to clipboard as Markdown!');
    } else {
      message.error('Could not copy to clipboard.');
    }
  };

  const tabItems = [
    {
      key: 'plan',
      label: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <FileTextOutlined /> Content Plan
        </span>
      ),
      children: (
        <ContentArchitectView
          data={result.contentArchitect}
          onRetry={() => onRetrySkill('contentArchitect')}
          retrying={retryingSkill === 'contentArchitect'}
        />
      ),
    },
    {
      key: 'rating',
      label: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <SafetyCertificateOutlined /> Rating & Engagement
          {result.engagementPredictor && (
            <Tag
              style={{
                borderRadius: 9999,
                margin: 0,
                padding: '0 8px',
                fontSize: 11,
                fontWeight: 700,
                background: 'rgba(99, 102, 241, 0.12)',
                border: '1px solid rgba(99, 102, 241, 0.28)',
                color: '#6366f1',
              }}
            >
              {result.engagementPredictor.overallScore}/100
            </Tag>
          )}
        </span>
      ),
      children: (
        <EngagementPredictorView
          data={result.engagementPredictor}
          onRetry={() => onRetrySkill('engagementPredictor')}
          onRegenerateWithImprovements={onRegenerateWithImprovements}
          retrying={retryingSkill === 'engagementPredictor'}
        />
      ),
    },
    {
      key: 'where',
      label: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <CompassOutlined /> Where to Post
        </span>
      ),
      children: (
        <PlatformStrategistView
          data={result.platformStrategist}
          onRetry={() => onRetrySkill('platformStrategist')}
          retrying={retryingSkill === 'platformStrategist'}
        />
      ),
    },
    {
      key: 'when',
      label: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <ClockCircleOutlined /> Posting Schedule
        </span>
      ),
      children: (
        <TimingOptimizerView
          data={result.timingOptimizer}
          onRetry={() => onRetrySkill('timingOptimizer')}
          retrying={retryingSkill === 'timingOptimizer'}
        />
      ),
    },
  ];

  return (
    <div style={{ marginTop: 32 }}>
      {/* Apple Frosted Top Action Bar */}
      <div
        className="apple-glass no-print print-action-bar"
        style={{
          padding: '20px 24px',
          marginBottom: 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div>
            <Title level={4} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
              {result.input.topic || result.contentArchitect?.idea || `${result.input.niche} Content Campaign`}
            </Title>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
              <Text type="secondary" style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>Generated for {result.input.platforms.join(', ')}</span>
                <Divider type="vertical" style={{ margin: '0 4px' }} />
                <span>{result.input.goal}</span>
              </Text>
              {result.providerUsed && (
                <Tag
                  style={{
                    borderRadius: 9999,
                    fontSize: 11,
                    fontWeight: 600,
                    background: 'rgba(99, 102, 241, 0.1)',
                    border: '1px solid rgba(99, 102, 241, 0.24)',
                    color: '#6366f1',
                  }}
                >
                  Via {result.providerUsed}
                </Tag>
              )}
            </div>
          </div>

          <Space wrap size="small">
            <Button
              type="primary"
              className="apple-button-primary"
              icon={<DownloadOutlined />}
              onClick={handleExportMarkdown}
            >
              Export Markdown
            </Button>
            <Button
              className="apple-button-glass"
              icon={<PrinterOutlined />}
              onClick={handleExportPdf}
            >
              Export PDF
            </Button>
            <Button
              className="apple-button-glass"
              icon={<ShareAltOutlined />}
              onClick={handleShareAll}
            >
              Share
            </Button>
            <Button
              className="apple-button-glass"
              icon={<ReloadOutlined />}
              onClick={onRegenerateAll}
            >
              Regenerate
            </Button>
          </Space>
        </div>
      </div>

      {/* Notice when zero-key live engine or provider fallback ran */}
      {result.warnings && result.warnings.length > 0 && result.usedSimulation && (
        <Alert
          type={result.warnings.some((w) => w.toLowerCase().includes('error')) ? 'warning' : 'info'}
          showIcon
          className="no-print"
          style={{ marginBottom: 16, borderRadius: 12 }}
          message={
            result.warnings.some((w) => w.toLowerCase().includes('error'))
              ? 'Live AI Provider Fallback Active'
              : 'Zero-Key Real-Time Mode Active'
          }
          description={result.warnings.join(' | ')}
        />
      )}

      {/* Interactive User Feedback & Iterative Refinement Bar */}
      {onRefineWithFeedback && (
        <div
          className="apple-glass no-print"
          style={{
            padding: '16px 22px',
            marginBottom: 20,
            borderLeft: '4px solid #10b981',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
            <Space>
              <MessageOutlined style={{ color: '#10b981', fontSize: 16 }} />
              <Text strong style={{ fontSize: 13 }}>
                Validate & Iterate on Feedback (Continuous Improvement Loop)
              </Text>
            </Space>
            <Space wrap size={6}>
              {[
                'Sharpen 3s hook for higher CTR',
                'Make actionable steps more concrete & technical',
                'Optimize CTA for higher saves and comments',
              ].map((presetTip) => (
                <Tag
                  key={presetTip}
                  style={{
                    cursor: 'pointer',
                    fontSize: 11,
                    borderRadius: 9999,
                    background: 'rgba(99, 102, 241, 0.08)',
                    border: '1px solid rgba(99, 102, 241, 0.22)',
                    color: '#6366f1',
                    fontWeight: 500,
                  }}
                  onClick={() => setFeedbackText(presetTip)}
                >
                  + {presetTip}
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
                  onRefineWithFeedback(feedbackText);
                  setFeedbackText('');
                }
              }}
              placeholder="Give feedback to refine this campaign (e.g. 'Add stronger matchday CTA and Singapore localization')..."
              style={{ flex: 1, minWidth: 240 }}
            />
            <Button
              type="primary"
              className="apple-button-primary"
              icon={<SendOutlined />}
              disabled={!feedbackText.trim()}
              onClick={() => {
                if (feedbackText.trim()) {
                  onRefineWithFeedback(feedbackText);
                  setFeedbackText('');
                }
              }}
            >
              Refine Strategy
            </Button>
          </div>
        </div>
      )}

      {/* Apple Glass Tabs Layout */}
      <div
        className="apple-glass"
        style={{
          padding: '24px 28px',
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          type="line"
          size="large"
        />
      </div>
    </div>
  );
};
