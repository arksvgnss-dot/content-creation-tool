import React from 'react';
import { Tag } from 'antd';
import {
  InstagramOutlined,
  LinkedinOutlined,
  YoutubeOutlined,
  TwitterOutlined,
  FacebookOutlined,
  GlobalOutlined,
} from '@ant-design/icons';
import { SocialPlatform } from '../../types';
import { useTheme } from '../../context/ThemeContext';

interface PlatformIconProps {
  platform: SocialPlatform | string;
  size?: number;
  showTag?: boolean;
}

export const PlatformIcon: React.FC<PlatformIconProps> = ({
  platform,
  size = 16,
  showTag = false,
}) => {
  const { isDarkMode } = useTheme();
  const mutedIconColor = isDarkMode ? '#cbd5e1' : '#334155';

  const getIcon = () => {
    switch (platform) {
      case 'Instagram':
        return <InstagramOutlined style={{ fontSize: size, color: mutedIconColor }} />;
      case 'LinkedIn':
        return <LinkedinOutlined style={{ fontSize: size, color: mutedIconColor }} />;
      case 'YouTube':
        return <YoutubeOutlined style={{ fontSize: size, color: mutedIconColor }} />;
      case 'Twitter':
      case 'X (Twitter)':
        return <TwitterOutlined style={{ fontSize: size, color: mutedIconColor }} />;
      case 'Reddit':
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{ display: 'inline-block', verticalAlign: 'middle', color: '#ff4500' }}
            aria-hidden="true"
          >
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.8 11.33c.05.23.08.47.08.71 0 2.6-3.03 4.71-6.77 4.71-3.73 0-6.76-2.11-6.76-4.71 0-.25.03-.49.08-.72-.48-.28-.8-.79-.8-1.38 0-.88.72-1.6 1.6-1.6.43 0 .82.17 1.1.45 1.09-.77 2.57-1.26 4.21-1.31l.89-4.18c.04-.17.19-.29.37-.29.03 0 .06 0 .09.01l2.92.62a1.2 1.2 0 1 1-.23.75l-2.46-.52-.74 3.48c1.56.07 2.97.55 4.02 1.3.28-.28.67-.44 1.09-.44.88 0 1.6.72 1.6 1.6 0 .59-.32 1.1-.79 1.38zM9.2 12.2a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3zm5.6 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3zm-5.22 3.74a.42.42 0 0 0 0 .59c.64.64 1.54.92 2.42.92.88 0 1.78-.28 2.42-.92a.42.42 0 0 0-.59-.59c-.46.46-1.15.68-1.83.68-.68 0-1.37-.22-1.83-.68a.42.42 0 0 0-.59 0z" />
          </svg>
        );
      case 'TikTok':
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{ display: 'inline-block', verticalAlign: 'middle', color: mutedIconColor }}
          >
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.34 6.34 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.16 8.16 0 0 0 4.77 1.52V6.82a4.85 4.85 0 0 1-1-.13z" />
          </svg>
        );
      case 'Facebook':
        return <FacebookOutlined style={{ fontSize: size, color: mutedIconColor }} />;
      case 'Threads':
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ display: 'inline-block', verticalAlign: 'middle', color: mutedIconColor }}
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M15.5 13.5a3.5 3.5 0 1 1-2.5-3.37v1.87a1.5 1.5 0 1 0 1 1.5" />
          </svg>
        );
      default:
        return <GlobalOutlined style={{ fontSize: size, color: mutedIconColor }} />;
    }
  };

  if (!showTag) {
    return getIcon();
  }

  return (
    <Tag
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 10px',
        borderRadius: 9999,
        backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.04)',
        color: isDarkMode ? '#e2e8f0' : '#1e293b',
        border: `1px solid ${isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.1)'}`,
        fontWeight: 600,
        fontSize: 12,
        margin: 0,
      }}
    >
      {getIcon()}
      <span>{platform}</span>
    </Tag>
  );
};
