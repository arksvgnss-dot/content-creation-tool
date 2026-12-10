import React, { useState } from 'react';
import { Layout, Drawer, Tooltip, Typography } from 'antd';
import {
  FormOutlined,
  SettingOutlined,
  BulbOutlined,
  LeftOutlined,
  RightOutlined,
  SolutionOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const { Sider } = Layout;
const { Text } = Typography;

interface SiderNavProps {
  mobileDrawerOpen: boolean;
  onCloseMobileDrawer: () => void;
}

interface NavItem {
  key: string;
  icon: React.ReactNode;
  label: string;
}

export const SiderNav: React.FC<SiderNavProps> = ({
  mobileDrawerOpen,
  onCloseMobileDrawer,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();

  const navItems: NavItem[] = [
    {
      key: '/',
      icon: <FormOutlined style={{ fontSize: 17 }} />,
      label: 'Create Studio',
    },
    {
      key: '/career-assist',
      icon: <SolutionOutlined style={{ fontSize: 17 }} />,
      label: 'Job Seeker AI Assist',
    },
    {
      key: '/settings',
      icon: <SettingOutlined style={{ fontSize: 17 }} />,
      label: 'Settings & Models',
    },
    {
      key: '/about',
      icon: <BulbOutlined style={{ fontSize: 17 }} />,
      label: 'Architecture & Guides',
    },
  ];

  const handleNavClick = (key: string) => {
    navigate(key);
    onCloseMobileDrawer();
  };

  const selectedKey = location.pathname;

  const renderNavList = (isCollapsed: boolean) => (
    <nav
      aria-label="Primary Navigation"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: isCollapsed ? '0 12px' : '0 10px',
      }}
    >
      {navItems.map((item) => {
        const isActive = selectedKey === item.key;

        const buttonEl = (
          <button
            key={item.key}
            type="button"
            onClick={() => handleNavClick(item.key)}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}
            style={{
              width: isCollapsed ? 46 : '100%',
              height: isCollapsed ? 46 : 42,
              margin: isCollapsed ? '0 auto' : 0,
              padding: isCollapsed ? 0 : '0 14px',
              borderRadius: isCollapsed ? 12 : 10,
              border: isActive
                ? `1px solid ${isDarkMode ? 'rgba(129, 140, 248, 0.35)' : 'rgba(79, 70, 229, 0.22)'}`
                : '1px solid transparent',
              background: isActive
                ? isDarkMode
                  ? 'rgba(99, 102, 241, 0.22)'
                  : 'rgba(79, 70, 229, 0.1)'
                : 'transparent',
              color: isActive
                ? isDarkMode
                  ? '#e0e7ff'
                  : '#4f46e5'
                : isDarkMode
                ? '#94a3b8'
                : '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isCollapsed ? 'center' : 'flex-start',
              gap: 12,
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: isActive ? 600 : 500,
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              outline: 'none',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.background = isDarkMode
                  ? 'rgba(255, 255, 255, 0.06)'
                  : 'rgba(15, 23, 42, 0.05)';
                e.currentTarget.style.color = isDarkMode ? '#f8fafc' : '#0f172a';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = isDarkMode ? '#94a3b8' : '#475569';
              }
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                lineHeight: 1,
              }}
            >
              {item.icon}
            </span>
            {!isCollapsed && (
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.label}
              </span>
            )}
          </button>
        );

        return isCollapsed ? (
          <Tooltip key={item.key} title={item.label} placement="right">
            {buttonEl}
          </Tooltip>
        ) : (
          buttonEl
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sticky Sider with integrated footer collapse button */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
        breakpoint="lg"
        collapsedWidth={72}
        width={242}
        className="no-print desktop-sider glass-sider"
        style={{
          position: 'sticky',
          top: 64,
          height: 'calc(100vh - 64px)',
          overflowY: 'auto',
          overflowX: 'hidden',
          transition: 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          zIndex: 40,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '100%',
            padding: '16px 0 12px 0',
          }}
        >
          <div>
            {!collapsed && (
              <div style={{ padding: '0 22px 10px 22px' }}>
                <Text
                  type="secondary"
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  Workspace
                </Text>
              </div>
            )}
            {renderNavList(collapsed)}
          </div>

          {/* Sleek Apple-style integrated collapse control */}
          <div style={{ padding: '8px 12px 0 12px' }}>
            <Tooltip title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} placement="right">
              <button
                type="button"
                onClick={() => setCollapsed((prev) => !prev)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                style={{
                  width: collapsed ? 46 : '100%',
                  height: 38,
                  margin: collapsed ? '0 auto' : 0,
                  borderRadius: 10,
                  border: `1px solid ${isDarkMode ? 'rgba(255, 255, 255, 0.09)' : 'rgba(15, 23, 42, 0.08)'}`,
                  background: isDarkMode ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.03)',
                  color: isDarkMode ? '#94a3b8' : '#64748b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'space-between',
                  padding: collapsed ? '0' : '0 12px',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  transition: 'all 0.2s ease',
                }}
              >
                {!collapsed && <span>Collapse Menu</span>}
                {collapsed ? <RightOutlined style={{ fontSize: 12 }} /> : <LeftOutlined style={{ fontSize: 12 }} />}
              </button>
            </Tooltip>
          </div>
        </div>
      </Sider>

      {/* Mobile Responsive Drawer */}
      <Drawer
        title={
          <span style={{ fontWeight: 700, color: isDarkMode ? '#f8fafc' : '#0f172a' }}>
            Content Creation Studio
          </span>
        }
        placement="left"
        width={260}
        onClose={onCloseMobileDrawer}
        open={mobileDrawerOpen}
        styles={{
          body: {
            padding: '14px 4px',
            background: isDarkMode ? '#0b0f19' : '#f8fafc',
          },
          header: {
            background: isDarkMode ? '#0f1422' : '#ffffff',
            borderBottom: `1px solid ${isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.07)'}`,
          },
        }}
      >
        {renderNavList(false)}
      </Drawer>
    </>
  );
};
