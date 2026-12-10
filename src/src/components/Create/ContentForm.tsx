import React, { useEffect, useRef, useState } from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Row,
  Col,
  Space,
  Typography,
  Tooltip,
  App,
} from 'antd';
import {
  ThunderboltOutlined,
  RedoOutlined,
  InfoCircleOutlined,
  CompassOutlined,
  AimOutlined,
  DollarCircleOutlined,
  TeamOutlined,
  MessageOutlined,
  AudioOutlined,
  AudioMutedOutlined,
} from '@ant-design/icons';
import {
  ContentFormData,
  ContentGoal,
  ContentTone,
  ContentFormatPreference,
} from '../../types';
import {
  ALL_PLATFORMS,
  POPULAR_NICHES,
} from '../../utils/presets';
import { getAutoDetectedTimezone } from '../../utils/timezone';
import { PlatformIcon } from '../Common/PlatformIcon';

const { Title, Text } = Typography;

interface FormStateValues extends ContentFormData {
  customNiche?: string;
}

interface ContentFormProps {
  initialValues?: Partial<ContentFormData>;
  loading: boolean;
  onSubmit: (values: ContentFormData) => void;
  onReset?: () => void;
}

export const ContentForm: React.FC<ContentFormProps> = ({
  initialValues,
  loading,
  onSubmit,
  onReset,
}) => {
  const { message } = App.useApp();
  const [form] = Form.useForm<FormStateValues>();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const defaultValues: FormStateValues = {
    topic: '',
    niche: 'Tech & AI Tools',
    customNiche: '',
    targetAudience: 'Software developers, tech enthusiasts, and digital creators',
    goal: 'Awareness' as ContentGoal,
    platforms: ['Instagram', 'LinkedIn', 'YouTube', 'Twitter'],
    region: 'United States & Canada',
    timezone: getAutoDetectedTimezone(),
    tone: 'Educational' as ContentTone,
    language: 'English (US)',
    formatPreference: 'Auto / Best Fit' as ContentFormatPreference,
    existingContent: '',
    ...initialValues,
  };

  const selectedNiche = Form.useWatch('niche', form);

  const normalizeInitialNiche = (nicheValue?: string): { niche: string; customNiche: string } => {
    if (!nicheValue) return { niche: 'Tech & AI Tools', customNiche: '' };
    if (POPULAR_NICHES.includes(nicheValue)) {
      return { niche: nicheValue, customNiche: '' };
    }
    return { niche: 'Other', customNiche: nicheValue };
  };

  useEffect(() => {
    if (initialValues) {
      const normalized = normalizeInitialNiche(initialValues.niche);
      form.setFieldsValue({
        ...defaultValues,
        ...initialValues,
        niche: normalized.niche,
        customNiche: normalized.customNiche,
      });
    } else {
      form.setFieldsValue(defaultValues);
    }
  }, [initialValues]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop?.();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const handleToggleVoiceInput = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop?.();
      } catch {
        // Ignore stop errors
      }
      setListening(false);
      return;
    }

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      message.warning('Voice input is not supported in this browser. Try Google Chrome or Edge.');
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = navigator.language || 'en-US';
      recognition.interimResults = true;
      recognition.continuous = false;

      const startingTopic = String(form.getFieldValue('topic') || '').trim();

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0]?.transcript || '';
        }
        const cleaned = transcript.trim();
        if (cleaned) {
          form.setFieldValue('topic', startingTopic ? `${startingTopic} ${cleaned}` : cleaned);
        }
      };

      recognition.onerror = (event: any) => {
        setListening(false);
        if (event?.error && event.error !== 'aborted' && event.error !== 'no-speech') {
          message.error(`Microphone error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      message.error('Could not access microphone. Please check browser permissions.');
    }
  };

  const handleResetForm = () => {
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
    }
    form.resetFields();
    form.setFieldsValue(defaultValues);
    onReset?.();
  };

  const handleFinish = (values: FormStateValues) => {
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
    }
    const { customNiche, ...rest } = values;
    const resolvedNiche =
      values.niche === 'Other'
        ? (customNiche || '').trim() || 'General'
        : values.niche;

    onSubmit({
      ...defaultValues,
      ...rest,
      niche: resolvedNiche,
      existingContent: '',
    });
  };

  const nicheOptions = [
    ...POPULAR_NICHES.map((n) => ({ label: n, value: n })),
    { label: 'Other (Specify custom industry)', value: 'Other' },
  ];

  return (
    <div
      className="apple-glass"
      style={{
        padding: '24px 28px',
        marginBottom: 24,
      }}
    >
      <div
        style={{
          marginBottom: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <Title level={4} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
            Campaign & Strategy Brief
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Pick or speak a topic, select your industry, platforms, and goal.
          </Text>
        </div>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={defaultValues}
        requiredMark="optional"
      >
        <Row gutter={[18, 0]}>
          <Col xs={24} md={14}>
            <Form.Item
              name="topic"
              label={
                <Space size={4}>
                  <span style={{ fontWeight: 600 }}>Core Topic or Idea</span>
                  <Tooltip title="Optional. Type or click the microphone icon to speak your topic aloud.">
                    <InfoCircleOutlined style={{ color: '#94a3b8' }} />
                  </Tooltip>
                </Space>
              }
            >
              <Input
                placeholder={
                  listening
                    ? 'Listening... Speak your topic now'
                    : 'e.g. React Security, or 5 AI workflows that save founders 15h/week'
                }
                disabled={loading}
                allowClear
                suffix={
                  <Tooltip title={listening ? 'Stop voice recording' : 'Speak topic using microphone'}>
                    <Button
                      type="text"
                      size="small"
                      disabled={loading}
                      onClick={handleToggleVoiceInput}
                      aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                      icon={
                        listening ? (
                          <AudioMutedOutlined style={{ color: '#ef4444' }} />
                        ) : (
                          <AudioOutlined style={{ color: '#6366f1' }} />
                        )
                      }
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: listening ? 'rgba(239, 68, 68, 0.14)' : 'transparent',
                        borderRadius: 6,
                      }}
                    />
                  </Tooltip>
                }
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={10}>
            <Form.Item
              name="niche"
              label={<span style={{ fontWeight: 600 }}>Niche / Industry</span>}
              rules={[{ required: true, message: 'Please select your niche' }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={nicheOptions}
                placeholder="Select your industry or Other"
                disabled={loading}
              />
            </Form.Item>
          </Col>

          {selectedNiche === 'Other' && (
            <Col xs={24}>
              <Form.Item
                name="customNiche"
                label={<span style={{ fontWeight: 600 }}>Custom Niche / Industry</span>}
                rules={[{ required: true, message: 'Please enter your custom niche or industry' }]}
              >
                <Input
                  placeholder="Enter your custom industry or niche (e.g. React Security, Healthcare SaaS)"
                  disabled={loading}
                />
              </Form.Item>
            </Col>
          )}

          <Col xs={24} md={14}>
            <Form.Item
              name="platforms"
              label={<span style={{ fontWeight: 600 }}>Target Platforms</span>}
              rules={[{ required: true, message: 'Select at least 1 platform' }]}
            >
              <Select
                mode="multiple"
                disabled={loading}
                placeholder="Select social platforms"
                options={ALL_PLATFORMS.map((p) => ({
                  label: (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <PlatformIcon platform={p} size={14} />
                      {p}
                    </span>
                  ),
                  value: p,
                }))}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={10}>
            <Form.Item
              name="goal"
              label={<span style={{ fontWeight: 600 }}>Primary Goal</span>}
              rules={[{ required: true }]}
            >
              <Select
                disabled={loading}
                options={[
                  {
                    label: (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <CompassOutlined /> Awareness / Viral Reach
                      </span>
                    ),
                    value: 'Awareness',
                  },
                  {
                    label: (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <AimOutlined /> Lead Generation
                      </span>
                    ),
                    value: 'Leads',
                  },
                  {
                    label: (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <DollarCircleOutlined /> Sales & Conversions
                      </span>
                    ),
                    value: 'Sales',
                  },
                  {
                    label: (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <TeamOutlined /> Follower Growth
                      </span>
                    ),
                    value: 'Followers',
                  },
                  {
                    label: (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <MessageOutlined /> Community Engagement
                      </span>
                    ),
                    value: 'Engagement',
                  },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>

        <div
          className="form-action-group"
          style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 4 }}
        >
          <Button
            className="apple-button-glass"
            icon={<RedoOutlined />}
            onClick={handleResetForm}
            disabled={loading}
          >
            Reset
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={loading}
            icon={<ThunderboltOutlined />}
            className="apple-button-primary"
            style={{ paddingLeft: 26, paddingRight: 26 }}
          >
            {loading ? 'Synthesizing...' : 'Synthesize Campaign Strategy'}
          </Button>
        </div>
      </Form>
    </div>
  );
};
