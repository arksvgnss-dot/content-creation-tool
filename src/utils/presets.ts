import { ContentFormData, ContentGoal, ContentTone, ContentFormatPreference, SocialPlatform } from '../types';
import { getAutoDetectedTimezone } from './timezone';
import { GenerationResult } from '../types/skills';
import {
  simulateTrendScout,
  simulatePlatformStrategist,
  simulateContentArchitect,
  simulateTimingOptimizer,
  simulateEngagementPredictor,
} from '../providers/simulation';

export const SUPPORTED_LANGUAGES = [
  'English (US)',
  'English (UK)',
  'Spanish (Español)',
  'French (Français)',
  'German (Deutsch)',
  'Portuguese (Português)',
  'Italian (Italiano)',
  'Dutch (Nederlands)',
  'Japanese (日本語)',
  'Korean (한국어)',
  'Chinese (Mandarin 简体中文)',
  'Hindi (हिन्दी)',
  'Arabic (العربية)',
  'Russian (Русский)',
  'Turkish (Türkçe)',
  'Indonesian (Bahasa Indonesia)',
  'Vietnamese (Tiếng Việt)',
  'Polish (Polski)',
  'Swedish (Svenska)',
  'Thai (ไทย)',
  'Bengali (বাংলা)',
];

export const POPULAR_NICHES = [
  'Forex & CFD Trading (Institutional Broker)',
  'Sports Sponsorship & Brand Activation',
  'Global Macro & Market Volatility (FOMC/NFP/CPI)',
  'Crypto & Digital Asset Trading',
  'Trading Psychology & Risk Management',
  'Tech & AI Tools',
  'Software Engineering & Coding',
  'Fitness & Calisthenics',
  'Personal Finance & Investing',
  'SaaS & Solopreneurship',
  'Digital Marketing & SEO',
  'E-commerce & Dropshipping',
  'Productivity & Notion',
  'Mental Health & Mindfulness',
  'Real Estate & Property Investing',
  'Creator Economy & Podcasting',
];

export const POPULAR_REGIONS = [
  'Global / Worldwide',
  'United States & Canada',
  'United Kingdom & Ireland',
  'Western Europe (DE/FR/NL)',
  'India & South Asia',
  'Southeast Asia (SG/ID/PH)',
  'Australia & New Zealand',
  'Latin America (BR/MX/AR)',
  'Middle East & Gulf (UAE/SA)',
  'East Asia (JP/KR)',
];

export const ALL_PLATFORMS: SocialPlatform[] = [
  'Instagram',
  'LinkedIn',
  'YouTube',
  'Twitter',
  'TikTok',
  'Facebook',
  'Threads',
];

export const SURPRISE_PRESETS: ContentFormData[] = [
  {
    topic: 'Trade Like a Champion: Institutional Spreads & Millisecond Speed',
    niche: 'Sports Sponsorship & Brand Activation',
    targetAudience: 'Active retail & institutional traders seeking ultra-low spreads and Tier-1 execution',
    goal: 'Awareness' as ContentGoal,
    platforms: ['Instagram', 'YouTube', 'LinkedIn', 'Twitter'],
    region: 'Southeast Asia (SG/ID/PH)',
    timezone: getAutoDetectedTimezone(),
    tone: 'Inspirational' as ContentTone,
    language: 'English (US)',
    formatPreference: 'Short-form Video (Reels/Shorts/TikTok)' as ContentFormatPreference,
  },
  {
    topic: 'How Pro Traders Trade US Non-Farm Payrolls (NFP) and CPI Volatility',
    niche: 'Forex & CFD Trading (Institutional Broker)',
    targetAudience: 'Forex and gold traders wanting to manage slippage and protect capital during news events',
    goal: 'Leads' as ContentGoal,
    platforms: ['LinkedIn', 'YouTube', 'Twitter'],
    region: 'Global / Worldwide',
    timezone: getAutoDetectedTimezone(),
    tone: 'Educational' as ContentTone,
    language: 'English (US)',
    formatPreference: 'Carousel' as ContentFormatPreference,
  },
  {
    topic: 'The 1% Stop-Loss Rule: Capital Preservation Secrets of Institutional Desks',
    niche: 'Trading Psychology & Risk Management',
    targetAudience: 'Day traders, swing traders, and crypto investors suffering from drawdowns',
    goal: 'Engagement' as ContentGoal,
    platforms: ['Twitter', 'LinkedIn', 'Instagram'],
    region: 'Australia & New Zealand',
    timezone: getAutoDetectedTimezone(),
    tone: 'Professional' as ContentTone,
    language: 'English (US)',
    formatPreference: 'Text Post' as ContentFormatPreference,
  },
  {
    topic: '5 AI automations that save solo founders 15 hours every week',
    niche: 'SaaS & Solopreneurship',
    targetAudience: 'Bootstrapped founders, freelance developers, and indie hackers',
    goal: 'Leads' as ContentGoal,
    platforms: ['LinkedIn', 'Twitter', 'YouTube'],
    region: 'United States & Canada',
    timezone: getAutoDetectedTimezone(),
    tone: 'Educational' as ContentTone,
    language: 'English (US)',
    formatPreference: 'Carousel' as ContentFormatPreference,
  },
  {
    topic: 'Why 90% of morning routines fail and the 2-minute friction rule',
    niche: 'Productivity & Notion',
    targetAudience: 'Busy young professionals, creators, and college students',
    goal: 'Awareness' as ContentGoal,
    platforms: ['Instagram', 'TikTok', 'YouTube', 'Threads'],
    region: 'Global / Worldwide',
    timezone: getAutoDetectedTimezone(),
    tone: 'Inspirational' as ContentTone,
    language: 'English (US)',
    formatPreference: 'Short-form Video (Reels/Shorts/TikTok)' as ContentFormatPreference,
  },
  {
    topic: 'How to build an AI agent in TypeScript without complex frameworks',
    niche: 'Software Engineering & Coding',
    targetAudience: 'Full-stack developers, frontend devs learning backend, and tech leads',
    goal: 'Followers' as ContentGoal,
    platforms: ['Twitter', 'LinkedIn', 'YouTube'],
    region: 'United States & Canada',
    timezone: getAutoDetectedTimezone(),
    tone: 'Professional' as ContentTone,
    language: 'English (US)',
    formatPreference: 'Text Post' as ContentFormatPreference,
  },
  {
    topic: '3 high-protein zero-prep meals for office workers under $5',
    niche: 'Fitness & Calisthenics',
    targetAudience: 'Corporate 9-to-5 workers wanting to get lean on a budget',
    goal: 'Engagement' as ContentGoal,
    platforms: ['Instagram', 'TikTok', 'Facebook'],
    region: 'Global / Worldwide',
    timezone: getAutoDetectedTimezone(),
    tone: 'Casual' as ContentTone,
    language: 'English (US)',
    formatPreference: 'Short-form Video (Reels/Shorts/TikTok)' as ContentFormatPreference,
  },
  {
    topic: 'The untold truth about Index Funds vs Stock Picking in 2026',
    niche: 'Personal Finance & Investing',
    targetAudience: 'Millennials and Gen-Z retail investors starting their portfolio',
    goal: 'Awareness' as ContentGoal,
    platforms: ['YouTube', 'Instagram', 'LinkedIn', 'Twitter'],
    region: 'United States & Canada',
    timezone: getAutoDetectedTimezone(),
    tone: 'Educational' as ContentTone,
    language: 'English (US)',
    formatPreference: 'Long Video' as ContentFormatPreference,
  },
];

export function getRandomPreset(): ContentFormData {
  const index = Math.floor(Math.random() * SURPRISE_PRESETS.length);
  return {
    ...SURPRISE_PRESETS[index],
    timezone: getAutoDetectedTimezone(),
  };
}

export interface ShowcaseCaseStudy {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  formData: ContentFormData;
}

export const SHOWCASE_CASE_STUDIES: ShowcaseCaseStudy[] = [
  {
    id: 'case_sports_trading',
    badge: 'FinTech x Sports Sponsorship',
    title: 'Trade Like a Champion: Institutional Spreads & Speed',
    subtitle: 'Sports partnership activation linking athlete precision with sub-millisecond CFD execution.',
    formData: SURPRISE_PRESETS[0],
  },
  {
    id: 'case_macro_volatility',
    badge: 'FinTech & Forex',
    title: 'How Pro Traders Trade US NFP & CPI Volatility',
    subtitle: 'Capital protection & slippage management during high-impact market news events.',
    formData: SURPRISE_PRESETS[1],
  },
  {
    id: 'case_ai_automation',
    badge: 'Marketing AI & n8n',
    title: '5 AI Automations That Save Marketing Teams 15h/wk',
    subtitle: 'Step-by-step agentic workflows and pipeline automation for growth teams.',
    formData: SURPRISE_PRESETS[3],
  },
];

export function getCaseStudyResult(caseId: string = 'case_sports_trading'): GenerationResult {
  let preset = SURPRISE_PRESETS[0];
  if (caseId === 'case_macro_volatility') preset = SURPRISE_PRESETS[1];
  if (caseId === 'case_ai_automation') preset = SURPRISE_PRESETS[3];

  const trends = simulateTrendScout(preset, true);
  const strategist = simulatePlatformStrategist(preset, trends);
  const architect = simulateContentArchitect(preset, trends, strategist);
  const timing = simulateTimingOptimizer(preset);
  const predictor = simulateEngagementPredictor(preset, architect);

  return {
    id: `case_${caseId}_${Date.now()}`,
    createdAt: new Date().toISOString(),
    input: preset,
    providerUsed: 'Google Gemini 3.8 Flash (Grounding Grounded)',
    isDemoCaseStudy: true,
    trendScout: trends,
    platformStrategist: strategist,
    contentArchitect: architect,
    timingOptimizer: timing,
    engagementPredictor: predictor,
  };
}
