import React from 'react';
import {
  Card,
  Row,
  Col,
  Tag,
  Typography,
  Space,
  Button,
  Alert,
  Timeline,
  Divider,
  Checkbox,
} from 'antd';
import {
  VideoCameraOutlined,
  FileTextOutlined,
  CheckSquareOutlined,
  SoundOutlined,
  ThunderboltOutlined,
  ReloadOutlined,
  ScissorOutlined,
} from '@ant-design/icons';
import { ContentArchitectOutput } from '../../types/skills';
import { CopyButton } from '../Common/CopyButton';
import { useTheme } from '../../context/ThemeContext';

const { Title, Text, Paragraph } = Typography;

interface ContentArchitectViewProps {
  data?: ContentArchitectOutput;
  onRetry?: () => void;
  retrying?: boolean;
}

export const ContentArchitectView: React.FC<ContentArchitectViewProps> = ({
  data,
  onRetry,
  retrying,
}) => {
  const { isDarkMode } = useTheme();

  const subBoxBg = isDarkMode ? '#141926' : 'rgba(248, 250, 252, 0.92)';
  const subBoxBorder = isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(226, 232, 240, 0.95)';

  if (!data) {
    return (
      <Card style={{ borderRadius: 12 }}>
        <Alert
          type="warning"
          showIcon
          message="Content Plan unavailable"
          description="This section could not be generated or was skipped."
          action={
            onRetry && (
              <Button size="small" type="primary" icon={<ReloadOutlined />} onClick={onRetry} loading={retrying}>
                Retry Content Architect
              </Button>
            )
          }
        />
      </Card>
    );
  }

  const safeHashtags = data.hashtags || [];
  const allBlueprintText =
    `Idea: ${data.idea || ''}\nFormat: ${data.format || ''}\n\nPrimary Hook:\n"${data.hook || ''}"\n\n` +
    `Script / Outline:\n${data.fullScriptOrOutline || ''}\n\nCaption:\n${data.caption || ''}\n\n` +
    `CTA: ${data.callToAction || ''}\n\nHashtags:\n${safeHashtags.join(' ')}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Banner: Idea & Format Guidance */}
      <Card
        style={{
          borderRadius: 14,
          background: isDarkMode
            ? 'rgba(99, 102, 241, 0.06)'
            : 'rgba(79, 70, 229, 0.04)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ maxWidth: 820 }}>
            <Space style={{ marginBottom: 6 }} wrap>
              <Tag
                style={{
                  fontWeight: 600,
                  borderRadius: 9999,
                  background: isDarkMode ? 'rgba(99, 102, 241, 0.16)' : 'rgba(79, 70, 229, 0.09)',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  color: isDarkMode ? '#a5b4fc' : '#4f46e5',
                }}
              >
                {data.format}
              </Tag>
              <Tag style={{ borderRadius: 9999, fontWeight: 500 }}>Production Blueprint</Tag>
            </Space>
            <Title level={4} style={{ margin: '4px 0 6px 0' }}>
              {data.idea}
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {data.formatGuidance}
            </Text>
          </div>
          <Space wrap>
            <CopyButton text={allBlueprintText} label="Copy Complete Blueprint" />
            {onRetry && (
              <Button size="small" icon={<ReloadOutlined />} onClick={onRetry} loading={retrying}>
                Regenerate Blueprint
              </Button>
            )}
          </Space>
        </div>
      </Card>

      {/* Primary Hook & A/B Variations */}
      <Card
        style={{
          borderRadius: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <Space>
            <ThunderboltOutlined style={{ color: '#6366f1', fontSize: 17 }} />
            <Title level={5} style={{ margin: 0, color: isDarkMode ? '#a5b4fc' : '#4f46e5' }}>
              Primary Hook (First 3 Seconds / Opening Line)
            </Title>
          </Space>
          <CopyButton text={data.hook} label="Copy Hook" />
        </div>
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 10,
            background: subBoxBg,
            border: subBoxBorder,
            borderLeft: '3px solid #6366f1',
            fontSize: 16,
            fontWeight: 600,
            lineHeight: 1.5,
          }}
        >
          "{data.hook}"
        </div>

        {data.hookVariations && data.hookVariations.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <Text strong style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              A/B Test Variations:
            </Text>
            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {data.hookVariations.map((alt, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: subBoxBg,
                    border: subBoxBorder,
                    fontSize: 13,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ThunderboltOutlined style={{ color: '#818cf8', fontSize: 13, flexShrink: 0 }} />
                    <Text>"{alt}"</Text>
                  </div>
                  <CopyButton text={alt} iconOnly size="small" tooltip="Copy alternative hook" />
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Main Script + Side Column (Caption, CTA, Hashtags, Checklist) */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card
            style={{ borderRadius: 12, height: '100%' }}
            title={
              <Space>
                <FileTextOutlined style={{ color: '#6366f1' }} />
                <span>Full Script & Production Outline</span>
              </Space>
            }
            extra={<CopyButton text={data.fullScriptOrOutline} label="Copy Script" />}
          >
            <div
              className="script-code-block"
              style={{
                background: subBoxBg,
                padding: 16,
                borderRadius: 10,
                maxHeight: 460,
                overflowY: 'auto',
                border: subBoxBorder,
              }}
            >
              {data.fullScriptOrOutline}
            </div>

            {data.textPostStructure && (
              <div style={{ marginTop: 20 }}>
                <Divider style={{ margin: '16px 0' }}>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>Structured Text Layout</span>
                </Divider>
                <div style={{ marginBottom: 8 }}>
                  <Text strong>Headline:</Text> <Text>{data.textPostStructure.headline}</Text>
                </div>
                {data.textPostStructure.bodyParagraphs.map((para, pIdx) => (
                  <Paragraph key={pIdx} style={{ marginBottom: 8, fontSize: 13 }}>
                    {para}
                  </Paragraph>
                ))}
                {data.textPostStructure.bulletPoints && (
                  <ul style={{ paddingLeft: 20, marginBottom: 8, fontSize: 13 }}>
                    {data.textPostStructure.bulletPoints.map((bp, bIdx) => (
                      <li key={bIdx}>{bp}</li>
                    ))}
                  </ul>
                )}
                <div style={{ fontStyle: 'italic', fontSize: 13, color: isDarkMode ? '#a5b4fc' : '#4f46e5' }}>
                  "{data.textPostStructure.closingThought}"
                </div>
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Card
              style={{ borderRadius: 12 }}
              title="Publish-Ready Caption"
              extra={<CopyButton text={data.caption} label="Copy Caption" />}
            >
              <div
                style={{
                  background: subBoxBg,
                  border: subBoxBorder,
                  padding: 12,
                  borderRadius: 10,
                  fontSize: 13,
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.5,
                }}
              >
                {data.caption}
              </div>
            </Card>

            <Card
              style={{ borderRadius: 12 }}
              title="Call To Action (CTA)"
              extra={<CopyButton text={data.callToAction} label="Copy CTA" />}
            >
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 8,
                  borderLeft: '4px solid #10b981',
                  background: isDarkMode ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.06)',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                "{data.callToAction}"
              </div>
            </Card>

            <Card
              style={{ borderRadius: 12 }}
              title="Recommended Hashtags"
              extra={
                <CopyButton
                  text={safeHashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}
                  label="Copy All Tags"
                />
              }
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {safeHashtags.map((tag, idx) => (
                  <Tag
                    key={idx}
                    style={{
                      margin: 0,
                      borderRadius: 9999,
                      fontWeight: 500,
                      background: subBoxBg,
                      border: subBoxBorder,
                    }}
                  >
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </Tag>
                ))}
              </div>
            </Card>

            {data.productionChecklist && data.productionChecklist.length > 0 && (
              <Card
                style={{ borderRadius: 12 }}
                title={
                  <Space>
                    <CheckSquareOutlined style={{ color: '#10b981' }} />
                    <span>Production Checklist</span>
                  </Space>
                }
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {data.productionChecklist.map((item, idx) => (
                    <Checkbox key={idx} style={{ fontSize: 13 }}>
                      {item}
                    </Checkbox>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </Col>
      </Row>

      {/* Scene-by-Scene Video Storyboard */}
      {data.videoScenes && data.videoScenes.length > 0 && (
        <Card
          style={{ borderRadius: 12 }}
          title={
            <Space>
              <VideoCameraOutlined style={{ color: '#6366f1' }} />
              <span>Scene-by-Scene Video Storyboard ({data.videoScenes.length} Scenes)</span>
            </Space>
          }
          extra={
            <CopyButton
              text={data.videoScenes
                .map(
                  (s) =>
                    `Scene ${s.sceneNumber} (${s.durationSeconds}s)\nVisual: ${s.visualPrompt}\nText: "${s.onScreenText}"\nAudio: ${s.audioMusicSuggestion}\nEdit: ${s.editingTips}`
                )
                .join('\n\n')}
              label="Copy Storyboard"
            />
          }
        >
          <Timeline
            items={data.videoScenes.map((scene) => ({
              color: '#6366f1',
              children: (
                <div
                  style={{
                    background: subBoxBg,
                    border: subBoxBorder,
                    borderRadius: 10,
                    padding: '12px 16px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                    <Space>
                      <Tag style={{ fontWeight: 700, margin: 0, borderRadius: 9999 }}>
                        Scene {scene.sceneNumber}
                      </Tag>
                      <Tag style={{ margin: 0, borderRadius: 9999 }}>
                        {scene.durationSeconds}s
                      </Tag>
                    </Space>
                    <Text strong style={{ fontSize: 12, color: isDarkMode ? '#a5b4fc' : '#4f46e5' }}>
                      Overlay: "{scene.onScreenText}"
                    </Text>
                  </div>
                  <Paragraph style={{ fontSize: 13, margin: '4px 0 8px 0' }}>
                    <Text strong>Visual Direction: </Text>
                    {scene.visualPrompt}
                  </Paragraph>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 12 }}>
                    <Text type="secondary">
                      <SoundOutlined style={{ color: '#6366f1', marginRight: 4 }} />
                      <strong>Audio:</strong> {scene.audioMusicSuggestion}
                    </Text>
                    <Text type="secondary">
                      <ScissorOutlined style={{ color: '#10b981', marginRight: 4 }} />
                      <strong>Editing:</strong> {scene.editingTips}
                    </Text>
                  </div>
                </div>
              ),
            }))}
          />
        </Card>
      )}
    </div>
  );
};
