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

export const PLATFORM_COLORS_LIGHT: Record<string, { bg: string; color: string; border: string }> = {
  Instagram: { bg: '#fdf2f8', color: '#db2777', border: '#fbcfe8' },
  LinkedIn: { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  YouTube: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
  Twitter: { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
  TikTok: { bg: '#f8fafc', color: '#0f172a', border: '#cbd5e1' },
  Facebook: { bg: '#eef2ff', color: '#4338ca', border: '#c7d2fe' },
  Threads: { bg: '#faf5ff', color: '#7e22ce', border: '#e9d5ff' },
};

export const PLATFORM_COLORS = PLATFORM_COLORS_LIGHT;

export const PLATFORM_COLORS_DARK: Record<string, { bg: string; color: string; border: string }> = {
  Instagram: { bg: 'rgba(225, 48, 108, 0.18)', color: '#f472b6', border: 'rgba(225, 48, 108, 0.35)' },
  LinkedIn: { bg: 'rgba(10, 102, 194, 0.18)', color: '#60a5fa', border: 'rgba(10, 102, 194, 0.35)' },
  YouTube: { bg: 'rgba(239, 68, 68, 0.18)', color: '#f87171', border: 'rgba(239, 68, 68, 0.35)' },
  Twitter: { bg: 'rgba(29, 155, 240, 0.18)', color: '#38bdf8', border: 'rgba(29, 155, 240, 0.35)' },
  TikTok: { bg: 'rgba(255, 255, 255, 0.08)', color: '#f8fafc', border: 'rgba(255, 255, 255, 0.18)' },
  Facebook: { bg: 'rgba(99, 102, 241, 0.18)', color: '#a5b4fc', border: 'rgba(99, 102, 241, 0.35)' },
  Threads: { bg: 'rgba(168, 85, 247, 0.18)', color: '#d8b4fe', border: 'rgba(168, 85, 247, 0.35)' },
};

export const PlatformIcon: React.FC<PlatformIconProps> = ({
  platform,
  size = 16,
  showTag = false,
}) => {
  const { isDarkMode } = useTheme();

  const getIcon = () => {
    switch (platform) {
      case 'Instagram':
        return <InstagramOutlined style={{ fontSize: size, color: '#e1306c' }} />;
      case 'LinkedIn':
        return <LinkedinOutlined style={{ fontSize: size, color: isDarkMode ? '#60a5fa' : '#0a66c2' }} />;
      case 'YouTube':
        return <YoutubeOutlined style={{ fontSize: size, color: '#ef4444' }} />;
      case 'Twitter':
      case 'X (Twitter)':
        return <TwitterOutlined style={{ fontSize: size, color: '#38bdf8' }} />;
      case 'TikTok':
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{ display: 'inline-block', verticalAlign: 'middle', color: isDarkMode ? '#f8fafc' : '#0f172a' }}
          >
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.34 6.34 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.16 8.16 0 0 0 4.77 1.52V6.82a4.85 4.85 0 0 1-1-.13z" />
          </svg>
        );
      case 'Facebook':
        return <FacebookOutlined style={{ fontSize: size, color: isDarkMode ? '#818cf8' : '#1877f2' }} />;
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
            style={{ display: 'inline-block', verticalAlign: 'middle', color: isDarkMode ? '#d8b4fe' : '#9333ea' }}
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M15.5 13.5a3.5 3.5 0 1 1-2.5-3.37v1.87a1.5 1.5 0 1 0 1 1.5" />
          </svg>
        );
      default:
        return <GlobalOutlined style={{ fontSize: size }} />;
    }
  };

  if (!showTag) {
    return getIcon();
  }

  const colorPalette = isDarkMode ? PLATFORM_COLORS_DARK : PLATFORM_COLORS_LIGHT;
  const themeStyle = colorPalette[platform] || {
    bg: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : '#f1f5f9',
    color: isDarkMode ? '#f8fafc' : '#475569',
    border: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : '#cbd5e1',
  };

  return (
    <Tag
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 10px',
        borderRadius: 9999,
        backgroundColor: themeStyle.bg,
        color: themeStyle.color,
        borderColor: themeStyle.border,
        fontWeight: 600,
        fontSize: 12,
      }}
    >
      {getIcon()}
      <span>{platform}</span>
    </Tag>
  );
};
