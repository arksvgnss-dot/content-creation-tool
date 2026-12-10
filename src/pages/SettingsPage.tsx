import React, { useState } from 'react';
import {
  Input,
  Select,
  Switch,
  Button,
  Row,
  Col,
  Typography,
  Alert,
  Space,
  Tag,
  Divider,
  Popconfirm,
  Radio,
  App,
  Tooltip,
} from 'antd';
import {
  SafetyCertificateOutlined,
  ApiOutlined,
  ThunderboltFilled,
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
    copilot: { loading: false },
  });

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
    message.success(`${pName} selected as primary engine and automatically enabled!`);
  };

  const providerModelOptions: Record<ProviderId, { label: string; value: string }[]> = {
    gemini: [
      { label: 'gemini-2.5-flash (Recommended — Fast & Reliable)', value: 'gemini-2.5-flash' },
      { label: 'gemini-2.5-pro (High Capability & Complex Reasoning)', value: 'gemini-2.5-pro' },
      { label: 'gemini-2.5-flash-lite (Ultra Fast & Lightweight)', value: 'gemini-2.5-flash-lite' },
    ],
    openai: [
      { label: 'gpt-6.1-sol (Recommended — High Intelligence & Speed)', value: 'gpt-6.1-sol' },
      { label: 'gpt-6-astra (Flagship Frontier Intelligence)', value: 'gpt-6-astra' },
      { label: 'gpt-6-luna (Lightweight & Rapid)', value: 'gpt-6-luna' },
      { label: 'gpt-4o (Omni Multi-modal)', value: 'gpt-4o' },
      { label: 'gpt-4o-mini (Fast & Compact)', value: 'gpt-4o-mini' },
    ],
    anthropic: [
      { label: 'claude-sonnet-5-5 (Recommended — High Intelligence & Code)', value: 'claude-sonnet-5-5' },
      { label: 'claude-haiku-5-5 (Ultra Fast & Cost-Effective)', value: 'claude-haiku-5-5' },
      { label: 'claude-opus-5-5 (Complex Agentic Reasoning)', value: 'claude-opus-5-5' },
      { label: 'claude-3-7-sonnet (Claude 3.7 Tier)', value: 'claude-3-7-sonnet-20250219' },
      { label: 'claude-3-5-sonnet (Claude 3.5 Tier)', value: 'claude-3-5-sonnet-20241022' },
    ],
    copilot: [
      { label: 'gpt-4o (GitHub Models / Copilot)', value: 'gpt-4o' },
      { label: 'gpt-4o-mini (Fast inference)', value: 'gpt-4o-mini' },
      { label: 'o1-mini (Reasoning)', value: 'o1-mini' },
      { label: 'Phi-3.5-mini-instruct (Compact Microsoft SLM)', value: 'Phi-3.5-mini-instruct' },
      { label: 'claude-3-5-sonnet (via GitHub Models)', value: 'claude-3-5-sonnet' },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ maxWidth: 1040, margin: '0 auto' }}
    >
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0, fontWeight: 800, letterSpacing: '-0.025em' }}>
          AI Models & Engine Settings
        </Title>
        <Text type="secondary" style={{ fontSize: 14 }}>
          Client-side Bring Your Own Key (BYOK) architecture. Keys are encrypted with Web Crypto AES-GCM and never leave your browser.
        </Text>
      </div>

      {/* Apple-style Security & Privacy Banner */}
      <div
        className="apple-glass"
        style={{
          marginBottom: 24,
          padding: '18px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          borderLeft: '4px solid #4f46e5',
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'rgba(79, 70, 229, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#4f46e5',
            fontSize: 18,
            flexShrink: 0,
          }}
        >
          <LockOutlined />
        </div>
        <div>
          <Text strong style={{ fontSize: 14, display: 'block' }}>
            Local AES-GCM Encryption Standard
          </Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Your keys remain in local browser memory and are dispatched directly to the selected provider's official endpoints over HTTPS.
          </Text>
        </div>
      </div>

      {/* Live Trend Search & Demo Simulation Toggles */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <div
            className="apple-glass"
            style={{
              height: '100%',
              padding: '20px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <GlobalOutlined style={{ color: '#06b6d4', fontSize: 18 }} />
                <Text strong style={{ fontSize: 15 }}>
                  Live Trend Grounding & Search
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                Uses provider search tools (Gemini Search, Claude Web Search, OpenAI) for live viral signals.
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

        <Col xs={24} lg={12}>
          <div
            className="apple-glass"
            style={{
              height: '100%',
              padding: '20px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ExperimentOutlined style={{ color: '#8b5cf6', fontSize: 18 }} />
                <Text strong style={{ fontSize: 15 }}>
                  Force Demo Simulation Mode
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                Test all 5 AI agents + Analytics Hub deterministically without calling live external APIs.
              </Text>
            </div>
            <Switch
              checked={Boolean(settings.simulationMode)}
              onChange={(checked) => {
                setSimulationMode(checked);
                message.info(
                  checked
                    ? 'Demo Simulation Mode enabled (runs offline without API calls).'
                    : 'Live API mode active (automatically falls back to Simulation if no key is set).'
                );
              }}
              checkedChildren={<CheckOutlined />}
              unCheckedChildren={<CloseOutlined />}
            />
          </div>
        </Col>
      </Row>

      {/* Active Provider & Fallback Order Selector */}
      <div
        className="apple-glass"
        style={{
          marginBottom: 28,
          padding: '24px 28px',
        }}
      >
        <Title level={5} style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          <ThunderboltFilled style={{ color: '#4f46e5' }} /> Active Provider & Automated Fallback Sequence
        </Title>
        <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 16 }}>
          Select your primary engine. Choosing a provider automatically activates and enables it. If rate limits (429) or quota errors occur, the orchestrator cascades seamlessly to the next enabled provider in your fallback queue.
        </Paragraph>

        <Divider style={{ margin: '14px 0 18px 0' }} />

        <div style={{ marginBottom: 20 }}>
          <Text strong style={{ display: 'block', marginBottom: 10, fontSize: 13 }}>
            Primary Active Engine:
          </Text>
          <Radio.Group
            value={settings.activeProvider}
            onChange={(e) => handleSelectActiveProvider(e.target.value)}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {ALL_PROVIDER_IDS.map((id) => {
                const p = settings.providers[id];
                if (!p) return null;
                const isSelected = settings.activeProvider === id;
                return (
                  <Radio key={id} value={id}>
                    <span style={{ fontWeight: 600 }}>{p.name}</span>
                    {!p.enabled && !isSelected && (
                      <Tag style={{ fontSize: 11, marginLeft: 6, borderRadius: 9999, background: isDarkMode ? '#1b2030' : '#f1f5f9', border: `1px solid ${isDarkMode ? '#2b334a' : '#e2e8f0'}`, color: isDarkMode ? '#94a3b8' : '#64748b' }}>
                        Disabled
                      </Tag>
                    )}
                    {p.enabled && (
                      <Tag color="success" style={{ fontSize: 11, marginLeft: 6, padding: '0 8px', borderRadius: 9999, fontWeight: 600 }}>
                        Enabled
                      </Tag>
                    )}
                    {p.enabled && !p.apiKey && (
                      <Tag color="warning" style={{ fontSize: 11, marginLeft: 4, padding: '0 8px', borderRadius: 9999 }}>
                        Needs Key
                      </Tag>
                    )}
                  </Radio>
                );
              })}
            </div>
          </Radio.Group>
        </div>

        <div style={{ marginTop: 20 }}>
          <Text strong style={{ display: 'block', marginBottom: 10, fontSize: 13 }}>
            Fallback Priority Order:
          </Text>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {settings.fallbackOrder.map((providerId, idx) => {
              const p = settings.providers[providerId];
              if (!p) return null;
              return (
                <div
                  key={providerId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 18px',
                    borderRadius: 12,
                    background: isDarkMode ? '#161a26' : 'rgba(0,0,0,0.02)',
                    border: `1px solid ${isDarkMode ? '#282f44' : 'rgba(0,0,0,0.06)'}`,
                  }}
                >
                  <Space align="center" size="middle">
                    <Tag color="geekblue" style={{ borderRadius: 9999, fontWeight: 600, padding: '2px 8px' }}>
                      Priority #{idx + 1}
                    </Tag>
                    <Text strong style={{ fontSize: 14 }}>{p.name}</Text>
                    {settings.activeProvider === providerId && (
                      <Tag color="purple" style={{ borderRadius: 9999, fontWeight: 600 }}>
                        Primary Active
                      </Tag>
                    )}
                    <Tooltip title="Click to toggle Enabled/Disabled">
                      <Tag
                        color={p.enabled ? 'success' : 'default'}
                        style={{ cursor: 'pointer', userSelect: 'none', borderRadius: 9999, padding: '1px 8px' }}
                        onClick={() => {
                          toggleProviderEnabled(providerId);
                          message.info(`${p.name} is now ${!p.enabled ? 'Enabled' : 'Disabled'}`);
                        }}
                      >
                        {p.enabled ? 'Enabled' : 'Disabled'}
                      </Tag>
                    </Tooltip>
                  </Space>
                  <Space>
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

      {/* Provider Cards */}
      <Title level={4} style={{ marginBottom: 18, fontWeight: 700, letterSpacing: '-0.02em' }}>
        Configured AI Providers
      </Title>

      <Row gutter={[20, 20]}>
        {ALL_PROVIDER_IDS.map((providerId) => {
          const config = settings.providers[providerId];
          if (!config) return null;
          const testInfo = testStatus[providerId];
          const models = providerModelOptions[providerId] || [];

          return (
            <Col xs={24} key={providerId}>
              <div
                className="apple-glass"
                style={{
                  padding: '24px 28px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: config.enabled ? 'rgba(79, 70, 229, 0.12)' : 'rgba(148, 163, 184, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: config.enabled ? '#4f46e5' : '#94a3b8',
                      }}
                    >
                      <ApiOutlined style={{ fontSize: 18 }} />
                    </div>
                    <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
                      {config.name}
                    </Title>
                    {settings.activeProvider === providerId && (
                      <Tag color="purple" style={{ fontWeight: 700, borderRadius: 9999 }}>
                        Primary Active
                      </Tag>
                    )}
                  </div>
                  <Space align="center">
                    <Text style={{ fontSize: 13, fontWeight: 500 }}>Enable Provider:</Text>
                    <Switch
                      checked={config.enabled}
                      checkedChildren={<CheckOutlined />}
                      unCheckedChildren={<CloseOutlined />}
                      onChange={(checked) => {
                        updateProviderConfig(providerId, { enabled: checked });
                        message.info(`${config.name} is now ${checked ? 'Enabled' : 'Disabled'}`);
                      }}
                    />
                  </Space>
                </div>

                <Row gutter={[16, 16]}>
                  {/* Masked API Key Input */}
                  <Col xs={24} md={12}>
                    <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
                      {providerId === 'copilot' ? 'GitHub Token / Azure API Key:' : 'API Key:'}
                    </Text>
                    <Input.Password
                      placeholder={
                        providerId === 'copilot'
                          ? 'ghp_... (GitHub Token) or Azure API key'
                          : `Enter your ${config.name} API key`
                      }
                      value={config.apiKey}
                      onChange={(e) =>
                        updateProviderConfig(providerId, { apiKey: e.target.value })
                      }
                      prefix={<KeyOutlined style={{ color: '#94a3b8' }} />}
                    />
                    <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: 4 }}>
                      {providerId === 'copilot'
                        ? 'Uses GitHub Models or Azure Copilot inference endpoint. Encrypted with AES-GCM locally.'
                        : 'Encrypted with AES-GCM before saving in browser storage.'}
                    </Text>
                  </Col>

                  {/* Model Selector */}
                  <Col xs={24} sm={12} md={6}>
                    <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
                      Default Model:
                    </Text>
                    <Select
                      style={{ width: '100%' }}
                      value={config.model}
                      options={models}
                      onChange={(val) => updateProviderConfig(providerId, { model: val })}
                    />
                  </Col>

                  {/* Custom Model Free-text Input */}
                  <Col xs={24} sm={12} md={6}>
                    <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
                      Custom Model (Optional):
                    </Text>
                    <Input
                      placeholder="e.g. custom model ID"
                      value={config.customModel || ''}
                      onChange={(e) =>
                        updateProviderConfig(providerId, { customModel: e.target.value })
                      }
                    />
                  </Col>

                  {/* Copilot Endpoint configuration if Copilot */}
                  {providerId === 'copilot' && (
                    <Col xs={24}>
                      <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
                        Inference Endpoint URL:
                      </Text>
                      <Input
                        prefix={<LinkOutlined style={{ color: '#94a3b8' }} />}
                        placeholder="https://models.inference.ai.azure.com/chat/completions"
                        value={config.endpoint || ''}
                        onChange={(e) =>
                          updateProviderConfig(providerId, { endpoint: e.target.value })
                        }
                      />
                      <Text type="secondary" style={{ fontSize: 11, display: 'block', marginTop: 4 }}>
                        Default: GitHub Models (https://models.inference.ai.azure.com/chat/completions). Supports Azure OpenAI deployments as well.
                      </Text>
                    </Col>
                  )}
                </Row>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 18, flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ flex: '1 1 280px', minWidth: 0, maxWidth: '100%' }}>
                    {testInfo?.result && (
                      <Tag
                        color={testInfo.result.success ? 'success' : 'error'}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'flex-start',
                          gap: 8,
                          padding: '8px 14px',
                          borderRadius: 12,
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

      {/* Danger Zone: Clear all keys and data */}
      <div
        className="apple-glass"
        style={{
          marginTop: 36,
          padding: '24px 28px',
          borderColor: isDarkMode ? 'rgba(239, 68, 68, 0.4)' : 'rgba(239, 68, 68, 0.25)',
          background: isDarkMode ? 'rgba(239, 68, 68, 0.08)' : 'rgba(239, 68, 68, 0.03)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <Title level={5} style={{ margin: 0, color: '#ef4444', fontWeight: 700 }}>
              Reset & Purge All Storage
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Permanently purges all encrypted API keys and saved provider preferences from this browser.
            </Text>
          </div>

          <Popconfirm
            title="Clear all keys and data?"
            description="Are you sure? This cannot be undone."
            onConfirm={async () => {
              await clearAllKeysAndData();
              message.success('All keys and data purged successfully.');
            }}
            okText="Purge Everything"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Button danger icon={<DeleteOutlined />} style={{ borderRadius: 10 }}>
              Clear All Keys & Data
            </Button>
          </Popconfirm>
        </div>
      </div>
    </motion.div>
  );
};
