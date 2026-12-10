import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Auto-detects user's local timezone
 */
export function getAutoDetectedTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/**
 * Popular standard timezones for creator audiences
 */
export const POPULAR_TIMEZONES = [
  { label: 'Auto-detected Local', value: getAutoDetectedTimezone() },
  { label: 'US Eastern Time (New York / EDT / EST)', value: 'America/New_York' },
  { label: 'US Central Time (Chicago / CDT / CST)', value: 'America/Chicago' },
  { label: 'US Mountain Time (Denver / MDT / MST)', value: 'America/Denver' },
  { label: 'US Pacific Time (Los Angeles / PDT / PST)', value: 'America/Los_Angeles' },
  { label: 'UK Time (London / GMT / BST)', value: 'Europe/London' },
  { label: 'Central European Time (Paris, Berlin / CET / CEST)', value: 'Europe/Paris' },
  { label: 'India Standard Time (IST)', value: 'Asia/Kolkata' },
  { label: 'Dubai / UAE (GST)', value: 'Asia/Dubai' },
  { label: 'Singapore / Hong Kong / China (SGT / HKT)', value: 'Asia/Singapore' },
  { label: 'Japan Standard Time (Tokyo / JST)', value: 'Asia/Tokyo' },
  { label: 'Australia Eastern (Sydney / AEST / AEDT)', value: 'Australia/Sydney' },
  { label: 'Brazil (São Paulo / BRT)', value: 'America/Sao_Paulo' },
  { label: 'UTC Universal Time', value: 'UTC' },
];

/**
 * Format timestamp into user readable local string
 */
export function formatDateTime(isoString: string, format = 'MMM D, YYYY h:mm A'): string {
  return dayjs(isoString).format(format);
}

/**
 * Format relative date (e.g. "2 hours ago")
 */
export function formatTimeAgo(isoString: string): string {
  const diffHours = dayjs().diff(dayjs(isoString), 'hour');
  if (diffHours < 1) {
    const diffMinutes = dayjs().diff(dayjs(isoString), 'minute');
    return `${Math.max(1, diffMinutes)}m ago`;
  }
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  const diffDays = dayjs().diff(dayjs(isoString), 'day');
  return `${diffDays}d ago`;
}
