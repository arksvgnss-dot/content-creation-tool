import { describe, it, expect } from 'vitest';
import {
  TrendScoutOutputSchema,
  PlatformStrategistOutputSchema,
  ContentArchitectOutputSchema,
  TimingOptimizerOutputSchema,
  EngagementPredictorOutputSchema,
} from '../types/skills';

describe('Skill Zod Schemas', () => {
  it('validates TrendScout output correctly', () => {
    const validData = {
      isLiveSearch: true,
      statusNote: 'Live verified trends',
      nicheFocus: 'Tech & AI',
      trends: [
        {
          title: 'AI Coding Agents in 2026',
          why_trending: 'Massive surge in autonomous tool adoption',
          platform: 'Twitter',
          hashtags: ['#ai', '#developers', '#tech'],
          difficulty: 'Medium' as const,
          freshness: 'Breakout this week',
          recommendedFormat: 'Text post with code carousel',
          soundOrStyleSuggestion: 'Minimalist tech vibe',
        },
      ],
    };

    const parsed = TrendScoutOutputSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
  });

  it('validates PlatformStrategist output correctly', () => {
    const validData = {
      overallStrategySummary: 'Syndicate video first on YouTube and Reels, repurpose to LinkedIn.',
      primaryRecommendation: 'LinkedIn',
      rankedPlatforms: [
        {
          platform: 'LinkedIn',
          rank: 1,
          score: 95,
          reason: 'B2B target match',
          recommendedContentType: 'Carousel',
          audienceMatch: 'Professionals & founders',
          keyTactic: 'First comment link',
        },
      ],
    };

    const parsed = PlatformStrategistOutputSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
  });

  it('validates ContentArchitect output correctly', () => {
    const validData = {
      idea: '5 Habits of Top 1% Devs',
      format: 'Short Reel',
      hook: 'Stop coding 12 hours a day.',
      hookVariations: ['Why working less makes you code better'],
      fullScriptOrOutline: 'Scene 1: Hook\nScene 2: Problem\nScene 3: Solution',
      caption: 'Save this before your next sprint!',
      hashtags: ['#coding', '#devlife'],
      callToAction: 'Comment SPRINT for the free guide',
      formatGuidance: '9:16 vertical video',
      videoScenes: [
        {
          sceneNumber: 1,
          durationSeconds: 3,
          visualPrompt: 'Frustrated coder slamming laptop',
          onScreenText: 'Stop coding 12h/day',
          audioMusicSuggestion: 'Dramatic bass drop',
          editingTips: 'Quick zoom cut',
        },
      ],
      productionChecklist: ['Film in 4K', 'Check audio levels'],
    };

    const parsed = ContentArchitectOutputSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
  });

  it('validates TimingOptimizer output correctly', () => {
    const validData = {
      userTimezone: 'America/New_York',
      audienceRegion: 'United States',
      suggestedFrequency: '3x per week',
      bestDaysOverall: ['Tuesday', 'Thursday'],
      platformSchedules: [
        {
          platform: 'Instagram',
          slots: [
            {
              slotNumber: 1,
              dayOfWeek: 'Tuesday',
              timeLocal: '10:00 AM',
              timeAudienceRegion: '10:00 AM EST',
              reasoning: 'Morning break',
              expectedPeakTraffic: 'High',
            },
          ],
          weeklyPostingFrequency: '3 posts',
          avoidHours: '12am - 6am',
        },
      ],
    };

    const parsed = TimingOptimizerOutputSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
  });

  it('validates EngagementPredictor output correctly', () => {
    const validData = {
      overallScore: 88,
      disclaimer: 'Predictions are AI estimates, not guarantees.',
      subScores: {
        hookStrength: 92,
        clarity: 90,
        trendFit: 85,
        platformFit: 88,
        ctaStrength: 80,
        originality: 85,
      },
      predictedEngagementRate: {
        low: 3.5,
        expected: 6.8,
        high: 12.0,
      },
      estimatedReachTier: 'High Impact (50k - 250k)' as const,
      confidence: 'High' as const,
      strengths: ['High curiosity hook', 'Punchy delivery'],
      topImprovements: [
        {
          issue: 'CTA is slightly weak',
          fix: 'Use a single direct action',
          potentialScoreLift: 5,
        },
      ],
    };

    const parsed = EngagementPredictorOutputSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
  });
});
