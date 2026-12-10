import React, { useState } from 'react';
import {
  Input,
  Select,
  Switch,
  Button,
  Row,
  Col,
  Typography,
  Space,
  Tag,
  Divider,
  Popconfirm,
  Radio,
  App,
  Tooltip,
} from 'antd';
import {
  ApiOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  DeleteOutlined,
  LockOutlined,
  GlobalOutlined,
  ExperimentOutlined,
  KeyOutlined,
  LinkOutlined,
  CheckOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useSettings } from '../context/SettingsContext';
import { useTheme } from '../context/ThemeContext';
import { ProviderId, ALL_PROVIDER_IDS } from '../types/providers';

const { Title, Text, Paragraph } = Typography;

export const SettingsPage: React.FC = () => {
  const { message } = App.useApp();
  const { isDarkMode } = useTheme();
  const {
    settings,
    updateProviderConfig,
    setActiveProvider,
    toggleProviderEnabled,
    setFallbackOrder,
    setEnableLiveSearch,
    setSimulationMode,
    testProviderConnection,
    clearAllKeysAndData,
  } = useSettings();

  const [testStatus, setTestStatus] = useState<
    Record<ProviderId, { loading: boolean; result?: { success: boolean; message: string } }>
  >({
    gemini: { loading: false },
    openai: { loading: false },
    anthropic: { loading: false },
    meta: { loading: false },
  });

  const surfaceBg = isDarkMode ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.03)';
  const subtleBorder = isDarkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(15, 23, 42, 0.08)';
  const mutedText = isDarkMode ? '#94a3b8' : '#64748b';
  const neutralPillStyle: React.CSSProperties = {
    fontSize: 11,
    borderRadius: 9999,
    padding: '1px 9px',
    fontWeight: 600,
    background: surfaceBg,
    border: subtleBorder,
    color: isDarkMode ? '#cbd5e1' : '#334155',
    margin: 0,
  };

  const handleTestConnection = async (id: ProviderId) => {
    setTestStatus((prev) => ({
      ...prev,
      [id]: { loading: true },
    }));

    try {
      const res = await testProviderConnection(id);
      setTestStatus((prev) => ({
        ...prev,
        [id]: { loading: false, result: res },
      }));
      if (res.success) {
        message.success(res.message);
      } else {
        message.error(`Test failed: ${res.message}`);
      }
    } catch (err: any) {
      setTestStatus((prev) => ({
        ...prev,
        [id]: {
          loading: false,
          result: { success: false, message: err.message || 'Connection test failed' },
        },
      }));
      message.error(err.message || 'Connection test failed');
    }
  };

  const handleMoveFallback = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...settings.fallbackOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;

    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex];
    newOrder[targetIndex] = temp;
    setFallbackOrder(newOrder);
  };

  const handleSelectActiveProvider = (id: ProviderId) => {
    setActiveProvider(id);
    const pName = settings.providers[id]?.name || id;
    message.success(`${pName} selected as primary engine.`);
  };

  const providerModelOptions: Record<ProviderId, { label: string; value: string }[]> = {
    gemini: [
      { label: 'gemini-2.5-flash (Recommended — Fast & Reliable)', value: 'gemini-2.5-flash' },
      { label: 'gemini-2.5-pro (Complex Reasoning)', value: 'gemini-2.5-pro' },
      { label: 'gemini-2.5-flash-lite (Ultra Lightweight)', value: 'gemini-2.5-flash-lite' },
    ],
    openai: [
      { label: 'gpt-4o (Recommended — Omni Multimodal)', value: 'gpt-4o' },
      { label: 'gpt-4o-mini (Fast & Compact)', value: 'gpt-4o-mini' },
      { label: 'gpt-6.1-sol (Frontier Reasoning)', value: 'gpt-6.1-sol' },
    ],
    anthropic: [
      { label: 'claude-sonnet-5-5 (Recommended — Balanced)', value: 'claude-sonnet-5-5' },
      { label: 'claude-3-7-sonnet-20250219 (Claude 3.7)', value: 'claude-3-7-sonnet-20250219' },
      { label: 'claude-3-5-sonnet-20241022 (Claude 3.5)', value: 'claude-3-5-sonnet-20241022' },
      { label: 'claude-haiku-5-5 (Fast & Cost-Effective)', value: 'claude-haiku-5-5' },
    ],
    meta: [
      { label: 'Llama-4-Maverick-17B-128E-Instruct-FP8 (Recommended)', value: 'Llama-4-Maverick-17B-128E-Instruct-FP8' },
      { label: 'Llama-4-Scout-17B-16E-Instruct-FP8 (Fast Long Context)', value: 'Llama-4-Scout-17B-16E-Instruct-FP8' },
      { label: 'Llama-3.3-70B-Instruct (Versatile Production)', value: 'Llama-3.3-70B-Instruct' },
      { label: 'Llama-3.1-8B-Instruct (Lightweight)', value: 'Llama-3.1-8B-Instruct' },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{ maxWidth: 1000, margin: '0 auto' }}
    >
      {/* Clean Enterprise Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 24,
        }}
      >
        <div>
          <Title level={2} style={{ margin: 0, fontWeight: 800, letterSpacing: '-0.025em' }}>
            Settings &amp; AI Models
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Bring Your Own Key (BYOK) configuration or zero-key live web mode.
          </Text>
        </div>
        <div
          className="apple-pill-badge"
          style={{ padding: '6px 12px', gap: 6, fontSize: 12 }}
        >
          <LockOutlined />
          <span>AES-GCM Local Key Encryption</span>
        </div>
      </div>

      {/* Mode Toggles */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} md={12}>
          <div
            className="apple-glass"
            style={{
              height: '100%',
              padding: '18px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <GlobalOutlined style={{ color: mutedText, fontSize: 16 }} />
                <Text strong style={{ fontSize: 14 }}>
                  Live Web Grounding &amp; Search
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                Grounds strategies in real-time Google News, Wikipedia, and Hacker News signals.
              </Text>
            </div>
            <Switch
              checked={settings.enableLiveSearch}
              onChange={setEnableLiveSearch}
              checkedChildren={<CheckOutlined />}
              unCheckedChildren={<CloseOutlined />}
            />
          </div>
        </Col>

        <Col xs={24} md={12}>
          <div
            className="apple-glass"
            style={{
              height: '100%',
              padding: '18px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ExperimentOutlined style={{ color: mutedText, fontSize: 16 }} />
                <Text strong style={{ fontSize: 14 }}>
                  Zero-Key Simulation Mode
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                Run locally using live web grounding without consuming paid LLM quota.
              </Text>
            </div>
            <Switch
              checked={Boolean(settings.simulationMode)}
              onChange={(checked) => {
                setSimulationMode(checked);
                message.info(
                  checked
                    ? 'Zero-Key Simulation Mode enabled.'
                    : 'Live API mode enabled (falls back gracefully if no key is configured).'
                );
              }}
              checkedChildren={<CheckOutlined />}
              unCheckedChildren={<CloseOutlined />}
            />
          </div>
        </Col>
      </Row>

      {/* Active Provider & Priority Order */}
      <div
        className="apple-glass"
        style={{
          marginBottom: 24,
          padding: '22px 24px',
        }}
      >
        <Title level={5} style={{ margin: '0 0 6px 0', fontWeight: 700 }}>
          Primary Engine &amp; Fallback Order
        </Title>
        <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 14 }}>
          Select your primary provider. If a request hits quota or network limits, the router cascades down the enabled priority list.
        </Paragraph>

        <Divider style={{ margin: '12px 0 16px 0' }} />

        <div style={{ marginBottom: 18 }}>
          <Text type="secondary" strong style={{ display: 'block', marginBottom: 10, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Primary Engine
          </Text>
          <Radio.Group
            value={settings.activeProvider}
            onChange={(e) => handleSelectActiveProvider(e.target.value)}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              {ALL_PROVIDER_IDS.map((id) => {
                const p = settings.providers[id];
                if (!p) return null;
                return (
                  <Radio key={id} value={id}>
                    <Space size={6}>
                      <span style={{ fontWeight: 600 }}>{p.name}</span>
                      {p.enabled && (
                        <Tag style={neutralPillStyle}>Enabled</Tag>
                      )}
                    </Space>
                  </Radio>
                );
              })}
            </div>
          </Radio.Group>
        </div>

        <div>
          <Text type="secondary" strong style={{ display: 'block', marginBottom: 10, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Fallback Cascade Sequence
          </Text>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {settings.fallbackOrder.map((providerId, idx) => {
              const p = settings.providers[providerId];
              if (!p) return null;
              const isPrimary = settings.activeProvider === providerId;
              return (
                <div
                  key={providerId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    borderRadius: 12,
                    background: surfaceBg,
                    border: subtleBorder,
                  }}
                >
                  <Space align="center" size={10} wrap>
                    <Tag style={{ ...neutralPillStyle, fontFamily: 'monospace' }}>
                      #{idx + 1}
                    </Tag>
                    <Text strong style={{ fontSize: 13 }}>{p.name}</Text>
                    {isPrimary && (
                      <Tag
                        style={{
                          ...neutralPillStyle,
                          borderColor: 'rgba(99, 102, 241, 0.4)',
                          color: isDarkMode ? '#a5b4fc' : '#4f46e5',
                        }}
                      >
                        Primary
                      </Tag>
                    )}
                    <Tooltip title="Click to toggle Enabled / Disabled">
                      <Tag
                        color={p.enabled ? 'success' : undefined}
                        style={{
                          ...(p.enabled ? { borderRadius: 9999, margin: 0, fontWeight: 600, fontSize: 11 } : neutralPillStyle),
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                        onClick={() => {
                          toggleProviderEnabled(providerId);
                          message.info(`${p.name} ${!p.enabled ? 'enabled' : 'disabled'}`);
                        }}
                      >
                        {p.enabled ? 'Enabled' : 'Disabled'}
                      </Tag>
                    </Tooltip>
                  </Space>
                  <Space size={6}>
                    <Button
                      size="small"
                      icon={<ArrowUpOutlined />}
                      disabled={idx === 0}
                      onClick={() => handleMoveFallback(idx, 'up')}
                      style={{ borderRadius: 8 }}
                    />
                    <Button
                      size="small"
                      icon={<ArrowDownOutlined />}
                      disabled={idx === settings.fallbackOrder.length - 1}
                      onClick={() => handleMoveFallback(idx, 'down')}
                      style={{ borderRadius: 8 }}
                    />
                  </Space>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Configured AI Providers */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <Title level={4} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
          Provider Credentials
        </Title>
        <Text type="secondary" style={{ fontSize: 12 }}>
          Keys never leave your browser
        </Text>
      </div>

      <Row gutter={[16, 16]}>
        {ALL_PROVIDER_IDS.map((providerId) => {
          const config = settings.providers[providerId];
          if (!config) return null;
          const testInfo = testStatus[providerId];
          const models = providerModelOptions[providerId] || [];
          const isPrimary = settings.activeProvider === providerId;

          return (
            <Col xs={24} key={providerId}>
              <div
                className="apple-glass"
                style={{
                  padding: '20px 24px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 9,
                        background: surfaceBg,
                        border: subtleBorder,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: config.enabled ? '#6366f1' : mutedText,
                      }}
                    >
                      <ApiOutlined style={{ fontSize: 16 }} />
                    </div>
                    <Title level={5} style={{ margin: 0, fontWeight: 700, fontSize: 15 }}>
                      {config.name}
                    </Title>
                    {isPrimary && (
                      <Tag
                        style={{
                          ...neutralPillStyle,
                          borderColor: 'rgba(99, 102, 241, 0.4)',
                          color: isDarkMode ? '#a5b4fc' : '#4f46e5',
                        }}
                      >
                        Primary
                      </Tag>
                    )}
                  </div>
                  <Space align="center" size={8}>
                    <Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>
                      Active
                    </Text>
                    <Switch
                      size="small"
                      checked={config.enabled}
                      onChange={(checked) => {
                        updateProviderConfig(providerId, { enabled: checked });
                        message.info(`${config.name} ${checked ? 'enabled' : 'disabled'}`);
                      }}
                    />
                  </Space>
                </div>

                <Row gutter={[14, 14]}>
                  <Col xs={24} md={12}>
                    <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
                      {providerId === 'meta' ? 'Meta AI / Llama API Key' : 'API Key'}
                    </Text>
                    <Input.Password
                      placeholder={
                        providerId === 'meta'
                          ? 'Enter your Meta Llama API key (or compatible key)'
                          : `Enter your ${config.name} API key`
                      }
                      value={config.apiKey}
                      onChange={(e) =>
                        updateProviderConfig(providerId, { apiKey: e.target.value })
                      }
                      prefix={<KeyOutlined style={{ color: '#94a3b8' }} />}
                    />
                    <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: 4 }}>
                      {providerId === 'meta'
                        ? 'Works with Meta Llama API or any OpenAI-compatible Llama endpoint.'
                        : 'Encrypted with AES-GCM before local browser storage.'}
                    </Text>
                  </Col>

                  <Col xs={24} sm={12} md={6}>
                    <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
                      Model
                    </Text>
                    <Select
                      style={{ width: '100%' }}
                      value={config.model}
                      options={models}
                      onChange={(val) => updateProviderConfig(providerId, { model: val })}
                    />
                  </Col>

                  <Col xs={24} sm={12} md={6}>
                    <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
                      Custom Model (Optional)
                    </Text>
                    <Input
                      placeholder="e.g. custom model ID"
                      value={config.customModel || ''}
                      onChange={(e) =>
                        updateProviderConfig(providerId, { customModel: e.target.value })
                      }
                    />
                  </Col>

                  {providerId === 'meta' && (
                    <Col xs={24}>
                      <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
                        Meta AI Endpoint URL
                      </Text>
                      <Input
                        prefix={<LinkOutlined style={{ color: '#94a3b8' }} />}
                        placeholder="https://api.llama.com/compat/v1/chat/completions"
                        value={config.endpoint || ''}
                        onChange={(e) =>
                          updateProviderConfig(providerId, { endpoint: e.target.value })
                        }
                      />
                      <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: 4 }}>
                        Default: https://api.llama.com/compat/v1/chat/completions (also supports Groq/Together Llama URLs).
                      </Text>
                    </Col>
                  )}
                </Row>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 16, flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ flex: '1 1 280px', minWidth: 0, maxWidth: '100%' }}>
                    {testInfo?.result && (
                      <Tag
                        color={testInfo.result.success ? 'success' : 'error'}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'flex-start',
                          gap: 8,
                          padding: '7px 12px',
                          borderRadius: 10,
                          fontWeight: 600,
                          whiteSpace: 'normal',
                          wordBreak: 'break-word',
                          overflowWrap: 'anywhere',
                          maxWidth: '100%',
                          lineHeight: 1.45,
                          margin: 0,
                        }}
                      >
                        <span style={{ marginTop: 2, flexShrink: 0 }}>
                          {testInfo.result.success ? <CheckCircleFilled /> : <CloseCircleFilled />}
                        </span>
                        <span>{testInfo.result.message}</span>
                      </Tag>
                    )}
                  </div>
                  <Button
                    className="apple-button-glass"
                    icon={<ExperimentOutlined />}
                    onClick={() => handleTestConnection(providerId)}
                    loading={testInfo?.loading}
                    disabled={!config.apiKey?.trim()}
                  >
                    Test Connection
                  </Button>
                </div>
              </div>
            </Col>
          );
        })}
      </Row>

      {/* Clean Data Reset Footer Card */}
      <div
        className="apple-glass"
        style={{
          marginTop: 24,
          padding: '18px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div>
          <Text strong style={{ fontSize: 14, display: 'block' }}>
            Clear Local Key Storage
          </Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Permanently remove all saved encrypted API keys and preferences from this browser.
          </Text>
        </div>

        <Popconfirm
          title="Clear all saved keys & preferences?"
          description="This permanently erases encrypted API keys and preferences from browser storage."
          onConfirm={async () => {
            await clearAllKeysAndData();
            message.success('All stored API keys and settings cleared.');
          }}
          okText="Clear Data"
          okButtonProps={{ danger: true }}
        >
          <Button danger icon={<DeleteOutlined />} style={{ borderRadius: 10 }}>
            Clear Stored Keys
          </Button>
        </Popconfirm>
      </div>
    </motion.div>
  );
};
