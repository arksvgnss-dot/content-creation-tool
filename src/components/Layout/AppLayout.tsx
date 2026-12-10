import React, { useState } from 'react';
import { Layout, Typography, Space, Divider } from 'antd';
import { Outlet } from 'react-router-dom';
import { HeaderBar } from './HeaderBar';
import { SiderNav } from './SiderNav';
import { useTheme } from '../../context/ThemeContext';
import { InfoCircleOutlined } from '@ant-design/icons';

const { Content, Footer } = Layout;
const { Text } = Typography;

export const AppLayout: React.FC = () => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const { isDarkMode } = useTheme();

  return (
    <Layout style={{ minHeight: '100vh', background: 'transparent', overflowX: 'clip', width: '100%', maxWidth: '100vw' }}>
      <HeaderBar onToggleMobileDrawer={() => setMobileDrawerOpen(true)} />
      <Layout hasSider style={{ background: 'transparent', overflowX: 'clip', minWidth: 0 }}>
        <SiderNav
          mobileDrawerOpen={mobileDrawerOpen}
          onCloseMobileDrawer={() => setMobileDrawerOpen(false)}
        />
        <Layout style={{ padding: '0', background: 'transparent', overflowX: 'clip', minWidth: 0 }}>
          <Content
            className="app-main-content"
            style={{
              padding: '28px 24px',
              minHeight: 'calc(100vh - 140px)',
              maxWidth: 1320,
              margin: '0 auto',
              width: '100%',
            }}
          >
            <Outlet />
          </Content>

          <Footer
            className="no-print"
            style={{
              textAlign: 'center',
              background: 'transparent',
              padding: '24px 16px',
              borderTop: `1px solid ${isDarkMode ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)'}`,
            }}
          >
            <Space direction="vertical" size={4}>
              <Text type="secondary" style={{ fontSize: 12, fontWeight: 500, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
                <span>Content Creation Studio</span>
                <Divider type="vertical" style={{ margin: '0 6px' }} />
                <span>Autonomous Multi-Agent & Workflow Suite</span>
              </Text>
              <Text
                type="secondary"
                style={{
                  fontSize: 11,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  flexWrap: 'wrap',
                  opacity: 0.8,
                }}
              >
                <InfoCircleOutlined /> Keys are encrypted locally with Web Crypto AES-GCM. Demo Simulation runs natively without API keys.
              </Text>
            </Space>
          </Footer>
        </Layout>
      </Layout>
    </Layout>
  );
};
