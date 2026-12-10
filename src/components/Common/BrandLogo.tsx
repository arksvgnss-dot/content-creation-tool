import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Custom architectural spark-prism logo mark for Content Creation Studio.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 34,
  className,
  style,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const bgId = `ccs-bg-${uid}`;
  const strokeId = `ccs-stroke-${uid}`;
  const sparkId = `ccs-spark-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'inline-block', flexShrink: 0, ...style }}
      aria-label="Content Creation Studio Logo"
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="55%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={strokeId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818cf8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={sparkId} x1="20" y1="16" x2="46" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c7d2fe" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill={`url(#${bgId})`}
        stroke={`url(#${strokeId})`}
        strokeWidth="2"
      />
      <rect
        x="12"
        y="12"
        width="40"
        height="40"
        rx="10"
        stroke="#818cf8"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      <path
        d="M32 16L35.8 28.2L48 32L35.8 35.8L32 48L28.2 35.8L16 32L28.2 28.2L32 16Z"
        fill={`url(#${sparkId})`}
      />
      <circle cx="46" cy="18" r="2.6" fill="#38bdf8" />
    </svg>
  );
};
