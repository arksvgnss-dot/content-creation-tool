import React from 'react';
import { Layout, Button, Space, Tooltip } from 'antd';
import {
  MenuOutlined,
  ThunderboltFilled,
  ApiOutlined,
} from '@ant-design/icons';
import { useTheme } from '../../context/ThemeContext';
import { useSettings } from '../../context/SettingsContext';
import { useNavigate } from 'react-router-dom';

const { Header } = Layout;

interface HeaderBarProps {
  onToggleMobileDrawer: () => void;
}

const SunIcon: React.FC<{ size?: number; color?: string }> = ({ size = 14, color = '#f59e0b' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ display: 'inline-block', verticalAlign: 'middle' }}
  >
    <circle cx="12" cy="12" r="5" fill={color} />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const MoonIcon: React.FC<{ size?: number; color?: string }> = ({ size = 14, color = '#818cf8' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    stroke={color}
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ display: 'inline-block', verticalAlign: 'middle' }}
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

export const HeaderBar: React.FC<HeaderBarProps> = ({ onToggleMobileDrawer }) => {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { settings, hasConfiguredProvider } = useSettings();
  const navigate = useNavigate();

  const activeConfig = settings.providers[settings.activeProvider];
  const isSimOnly = settings.simulationMode === true || !hasConfiguredProvider;

  return (
    <Header
      className="no-print glass-header"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        height: 64,
        lineHeight: 'normal',
        background: isDarkMode ? 'rgba(11, 15, 25, 0.9)' : 'rgba(255, 255, 255, 0.84)',
        borderBottom: `1px solid ${isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.07)'}`,
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
        transition: 'background-color 0.25s ease, border-color 0.25s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <Button
          type="text"
          icon={
            <MenuOutlined
              style={{
                fontSize: 18,
                color: isDarkMode ? '#f8fafc' : '#0f172a',
              }}
            />
          }
          onClick={onToggleMobileDrawer}
          className="mobile-menu-btn"
          aria-label="Open navigation menu"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px 8px',
            height: 36,
          }}
        />
        <div
          onClick={() => navigate('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
            userSelect: 'none',
            minWidth: 0,
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.35)',
              flexShrink: 0,
            }}
          >
            <ThunderboltFilled style={{ fontSize: 17 }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <span
              className="header-brand-title"
              style={{
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: isDarkMode ? '#f8fafc' : '#0f172a',
                display: 'block',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
              }}
            >
              Content Creation Studio
            </span>
            <span
              className="header-brand-subtitle"
              style={{
                fontSize: 11,
                color: isDarkMode ? '#94a3b8' : '#64748b',
                letterSpacing: '-0.01em',
                display: 'block',
                lineHeight: 1.1,
                whiteSpace: 'nowrap',
              }}
            >
              Multi-Agent Marketing & Workflows
            </span>
          </div>
        </div>
      </div>

      <Space size={10} align="center" style={{ flexWrap: 'nowrap', flexShrink: 0 }}>
        {/* Active Provider Pill Badge */}
        <Tooltip
          title={
            hasConfiguredProvider && !settings.simulationMode
              ? `Live Engine: ${activeConfig?.name} (${activeConfig?.model}). Click to manage keys.`
              : 'Interactive Demo Simulation Ready. Click to add API keys or switch AI engine.'
          }
        >
          <div
            onClick={() => navigate('/settings')}
            className="header-provider-pill"
            style={{
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              height: 34,
              padding: '0 12px',
              borderRadius: 9999,
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '-0.01em',
            }}
          >
            <ApiOutlined style={{ color: isSimOnly ? '#6366f1' : '#10b981', fontSize: 14 }} />
            <span className="header-provider-pill-name">
              {activeConfig?.name || 'Google Gemini'}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.03em',
                textTransform: 'uppercase',
                padding: '2px 7px',
                borderRadius: 9999,
                background: !isSimOnly
                  ? isDarkMode
                    ? 'rgba(16, 185, 129, 0.18)'
                    : 'rgba(16, 185, 129, 0.12)'
                  : isDarkMode
                  ? 'rgba(99, 102, 241, 0.22)'
                  : 'rgba(79, 70, 229, 0.1)',
                color: !isSimOnly
                  ? isDarkMode
                    ? '#34d399'
                    : '#059669'
                  : isDarkMode
                  ? '#a5b4fc'
                  : '#4f46e5',
                border: `1px solid ${
                  !isSimOnly
                    ? isDarkMode
                      ? 'rgba(16, 185, 129, 0.35)'
                      : 'rgba(16, 185, 129, 0.28)'
                    : isDarkMode
                    ? 'rgba(129, 140, 248, 0.35)'
                    : 'rgba(79, 70, 229, 0.22)'
                }`,
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  backgroundColor: !isSimOnly ? '#10b981' : '#818cf8',
                }}
              />
              {!isSimOnly ? 'Live' : 'Demo Ready'}
            </span>
          </div>
        </Tooltip>

        {/* Apple Segmented Frosted Theme Control */}
        <Tooltip title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
          <div
            onClick={toggleDarkMode}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleDarkMode();
              }
            }}
            aria-label="Toggle Theme"
            style={{
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              height: 34,
              padding: '2px 3px',
              borderRadius: 9999,
              background: isDarkMode ? 'rgba(22, 27, 38, 0.92)' : 'rgba(241, 245, 249, 0.95)',
              border: `1px solid ${isDarkMode ? 'rgba(255, 255, 255, 0.12)' : '#e2e8f0'}`,
              boxShadow: isDarkMode ? '0 2px 6px rgba(0, 0, 0, 0.35)' : '0 1px 2px rgba(15, 23, 42, 0.05)',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              userSelect: 'none',
              gap: 2,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 28,
                height: 28,
                borderRadius: 9999,
                background: !isDarkMode ? '#ffffff' : 'transparent',
                boxShadow: !isDarkMode ? '0 1px 3px rgba(15, 23, 42, 0.12)' : 'none',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <SunIcon size={14} color={!isDarkMode ? '#f59e0b' : '#64748b'} />
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 28,
                height: 28,
                borderRadius: 9999,
                background: isDarkMode ? 'rgba(99, 102, 241, 0.35)' : 'transparent',
                boxShadow: isDarkMode
                  ? '0 1px 4px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.15)'
                  : 'none',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <MoonIcon size={14} color={isDarkMode ? '#c7d2fe' : '#94a3b8'} />
            </div>
          </div>
        </Tooltip>
      </Space>
    </Header>
  );
};
