import { describe, it, expect, vi } from 'vitest';
import { classifyApiError, withExponentialBackoff } from '../providers/base';
import { PROVIDERS_MAP, executeWithFallback } from '../providers/router';
import { generateSimulatedResponse } from '../providers/simulation';
import { ALL_PLATFORMS } from '../utils/presets';
import { z } from 'zod';
import {
  TrendScoutOutputSchema,
  PlatformStrategistOutputSchema,
  ContentArchitectOutputSchema,
  TimingOptimizerOutputSchema,
  EngagementPredictorOutputSchema,
} from '../types/skills';
import { TREND_SCOUT_SYSTEM_PROMPT } from '../skills/trendScout';
import { PLATFORM_STRATEGIST_SYSTEM_PROMPT } from '../skills/platformStrategist';
import { CONTENT_ARCHITECT_SYSTEM_PROMPT } from '../skills/contentArchitect';
import { TIMING_OPTIMIZER_SYSTEM_PROMPT } from '../skills/timingOptimizer';
import { ENGAGEMENT_PREDICTOR_SYSTEM_PROMPT } from '../skills/engagementPredictor';

describe('Provider Base & Error Classification', () => {
  it('registers all 4 providers in PROVIDERS_MAP including meta', () => {
    expect(PROVIDERS_MAP.gemini).toBeDefined();
    expect(PROVIDERS_MAP.openai).toBeDefined();
    expect(PROVIDERS_MAP.anthropic).toBeDefined();
    expect(PROVIDERS_MAP.meta).toBeDefined();
    expect(PROVIDERS_MAP.meta.id).toBe('meta');
  });
  it('classifies 401 unauthorized errors as auth', () => {
    const error = { status: 401, message: 'Invalid API key provided' };
    const classified = classifyApiError(error, 'OpenAI');

    expect(classified.category).toBe('auth');
    expect(classified.statusCode).toBe(401);
    expect(classified.message).toContain('Invalid or unauthorized');
    expect(classified.suggestion).toContain('Settings');
  });

  it('classifies 429 quota errors as quota', () => {
    const error = { status: 429, message: 'You exceeded your current quota' };
    const classified = classifyApiError(error, 'Google Gemini');

    expect(classified.category).toBe('quota');
    expect(classified.statusCode).toBe(429);
    expect(classified.message).toContain('Rate limit or quota');
    expect(classified.suggestion).toContain('Fallback');
  });

  it('classifies CORS / Failed to fetch errors properly', () => {
    const error = new Error('Failed to fetch');
    const classified = classifyApiError(error, 'Anthropic Claude');

    expect(classified.category).toBe('cors');
    expect(classified.message).toContain('CORS restriction');
  });

  it('retries with exponential backoff and succeeds on eventual success', async () => {
    let attempts = 0;
    const task = async () => {
      attempts++;
      if (attempts < 3) {
        throw new Error('Temporary server error 503');
      }
      return 'success_result';
    };

    const res = await withExponentialBackoff(task, {
      maxAttempts: 3,
      initialDelayMs: 20,
    });

    expect(res).toBe('success_result');
    expect(attempts).toBe(3);
  });

  it('does not retry 401 auth errors', async () => {
    let attempts = 0;
    const task = async () => {
      attempts++;
      const err: any = new Error('Unauthorized');
      err.status = 401;
      throw err;
    };

    await expect(
      withExponentialBackoff(task, { maxAttempts: 3, initialDelayMs: 20 })
    ).rejects.toThrow('Unauthorized');

    expect(attempts).toBe(1);
  });

  it('does not retry 400 invalid API key errors and classifies them as auth', async () => {
    let attempts = 0;
    const task = async () => {
      attempts++;
      const err: any = new Error('API key not valid. Please pass a valid API key.');
      err.status = 400;
      throw err;
    };

    await expect(
      withExponentialBackoff(task, { maxAttempts: 3, initialDelayMs: 20 })
    ).rejects.toThrow('API key not valid');

    expect(attempts).toBe(1);
    const classified = classifyApiError({ status: 400, message: 'API key not valid' }, 'Google Gemini');
    expect(classified.category).toBe('auth');
  });

  it('routes all 5 agent prompts via generateSimulatedResponse to their exact Zod schemas', () => {
    const sharedPromptContainingKeywords = `Topic: Test AI Campaign
Niche: Forex & CFD Trading
Platforms: LinkedIn, YouTube
"hashtags": ["#tag1"]
Trend Insights: Macro Volatility`;

    const trendRes = generateSimulatedResponse({
      system: TREND_SCOUT_SYSTEM_PROMPT,
      prompt: sharedPromptContainingKeywords,
      schema: TrendScoutOutputSchema,
    });
    expect(TrendScoutOutputSchema.safeParse(trendRes).success).toBe(true);

    const stratRes = generateSimulatedResponse({
      system: PLATFORM_STRATEGIST_SYSTEM_PROMPT,
      prompt: sharedPromptContainingKeywords,
      schema: PlatformStrategistOutputSchema,
    });
    expect(PlatformStrategistOutputSchema.safeParse(stratRes).success).toBe(true);

    const archRes = generateSimulatedResponse({
      system: CONTENT_ARCHITECT_SYSTEM_PROMPT,
      prompt: sharedPromptContainingKeywords,
      schema: ContentArchitectOutputSchema,
    });
    const parsedArch = ContentArchitectOutputSchema.safeParse(archRes);
    expect(parsedArch.success).toBe(true);
    expect(Array.isArray(parsedArch.data?.hashtags)).toBe(true);

    const timeRes = generateSimulatedResponse({
      system: TIMING_OPTIMIZER_SYSTEM_PROMPT,
      prompt: sharedPromptContainingKeywords,
      schema: TimingOptimizerOutputSchema,
    });
    expect(TimingOptimizerOutputSchema.safeParse(timeRes).success).toBe(true);

    const predRes = generateSimulatedResponse({
      system: ENGAGEMENT_PREDICTOR_SYSTEM_PROMPT,
      prompt: sharedPromptContainingKeywords,
      schema: EngagementPredictorOutputSchema,
    });
    expect(EngagementPredictorOutputSchema.safeParse(predRes).success).toBe(true);
  });

  it('generates topic-relevant non-finance output for React Security without leaking Forex copy', () => {
    const reactPrompt = `Develop a comprehensive content blueprint:
- Topic / Premise: React Security
- Niche: React Security
- Target Audience: Software developers, tech enthusiasts, and digital creators
- Goal: Awareness
- All Platforms: Instagram, LinkedIn, YouTube, Twitter`;

    const archRes = generateSimulatedResponse({
      system: CONTENT_ARCHITECT_SYSTEM_PROMPT,
      prompt: reactPrompt,
      schema: ContentArchitectOutputSchema,
    });
    const parsed = ContentArchitectOutputSchema.parse(archRes);

    expect(parsed.idea).toContain('React Security');
    expect(parsed.hook).toContain('React Security');
    expect(parsed.caption).toContain('React Security');
    expect(parsed.caption).not.toMatch(/Forex|CFD|pips|Gold|XAU/i);
    expect(parsed.hashtags.join(' ')).not.toMatch(/Forex|CFD|XAU/i);

    const predRes = generateSimulatedResponse({
      system: ENGAGEMENT_PREDICTOR_SYSTEM_PROMPT,
      prompt: reactPrompt,
      schema: EngagementPredictorOutputSchema,
    });
    const parsedPred = EngagementPredictorOutputSchema.parse(predRes);
    const predText = JSON.stringify(parsedPred);
    expect(predText).toContain('React Security');
    expect(predText).not.toMatch(/Forex|CFD|XAUUSD|candlestick|demo account|Tier-1 liquidity/i);
  });

  it('respects options.useSearch=false even when settings.enableLiveSearch=true', async () => {
    const spy = vi.spyOn(PROVIDERS_MAP.gemini, 'generate').mockResolvedValueOnce({ ok: true } as any);

    const settings: any = {
      activeProvider: 'gemini',
      fallbackOrder: ['gemini'],
      enableLiveSearch: true,
      simulationMode: false,
      providers: {
        gemini: {
          id: 'gemini',
          name: 'Google Gemini',
          enabled: true,
          apiKey: 'AIzaTestFakeKeyForUnitTest',
          model: 'gemini-2.5-flash',
          supportsLiveSearch: true,
        },
      },
    };

    const res = await executeWithFallback(
      {
        system: CONTENT_ARCHITECT_SYSTEM_PROMPT,
        prompt: 'Topic: React Security',
        schema: z.object({ ok: z.boolean() }),
        useSearch: false,
      },
      settings
    );

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].useSearch).toBe(false);
    expect(res.usedSimulation).toBe(false);
    spy.mockRestore();
  });

  it('incorporates live topic signals when running without API keys', () => {
    const liveSignals = {
      query: 'React Security',
      sourcesUsed: ['Hacker News Live', 'Wikipedia Live'],
      articles: [
        {
          title: 'Preventing XSS in React Server Components',
          snippet: '312 upvotes, 84 community comments',
          source: 'Hacker News' as const,
          points: 312,
          comments: 84,
        },
        {
          title: 'Content Security Policy',
          snippet: 'Content Security Policy (CSP) mitigates cross-site scripting risks.',
          source: 'Wikipedia' as const,
        },
      ],
      keyConcepts: ['Preventing XSS in React Server Components', 'Content Security Policy'],
      summarySnippet: 'Content Security Policy (CSP) mitigates cross-site scripting risks.',
      hashtags: ['#ReactSecurity', '#ContentSecurityPolicy'],
      fetchedAt: new Date().toISOString(),
    };

    const arch = generateSimulatedResponse({
      system: CONTENT_ARCHITECT_SYSTEM_PROMPT,
      prompt: 'Topic: React Security\nNiche: Software Engineering & Coding\nGoal: Awareness\nAll Platforms: LinkedIn, YouTube',
      schema: ContentArchitectOutputSchema,
      liveSignals,
    });
    const parsed = ContentArchitectOutputSchema.parse(arch);
    expect(parsed.hook).toContain('312');
    expect(parsed.fullScriptOrOutline).toContain('Preventing XSS in React Server Components');
    expect(parsed.hashtags).toContain('#ContentSecurityPolicy');
  });

  it('generates domain-appropriate Cinema Industry output without software engineering jargon', () => {
    const cinemaPrompt = `Develop a comprehensive content blueprint:
- Topic / Premise: Thalapathy Vijay - Jananyagan Leak
- Niche: Cinema Industry
- Goal: Awareness
- All Platforms: Instagram, LinkedIn, YouTube, Twitter`;

    const arch = generateSimulatedResponse({
      system: CONTENT_ARCHITECT_SYSTEM_PROMPT,
      prompt: cinemaPrompt,
      schema: ContentArchitectOutputSchema,
    });
    const parsed = ContentArchitectOutputSchema.parse(arch);
    const fullText = JSON.stringify(parsed);

    expect(parsed.hook).toMatch(/real vs rumor|spoiler-free|viral clip/i);
    expect(fullText).toMatch(/copyright|DMCA|Spoiler-Free|official/i);
    expect(fullText).not.toMatch(/breaks in production|least-privilege|CI\/CD|entry boundary|#BestPractices|#Workflow/i);
  });

  it('builds live-news-grounded blueprints using real Google News article data', () => {
    const sampleNewsHits = [
      {
        title: 'Why was Vijay silent during Jana Nayagan leak? Director H Vinoth reveals',
        snippet: 'Reported by India Today (Wed, 22 Jul 2026)',
        publisher: 'India Today',
        pubDate: 'Wed, 22 Jul 2026',
        source: 'Google News' as const,
        url: 'https://news.google.com/rss/articles/sample1',
      },
    ];

    const liveNewsArch = generateSimulatedResponse({
      system: CONTENT_ARCHITECT_SYSTEM_PROMPT,
      prompt: `Topic: Thalapathy Vijay - Jananyagan Leak\nNiche: Cinema Industry\nGoal: Awareness\nAll Platforms: Instagram, YouTube`,
      schema: ContentArchitectOutputSchema,
      liveSignals: {
        query: 'Thalapathy Vijay Jananyagan Leak',
        sourcesUsed: ['Google News Live'],
        articles: sampleNewsHits,
        keyConcepts: [sampleNewsHits[0].title],
        summarySnippet: `${sampleNewsHits[0].publisher}: ${sampleNewsHits[0].title}`,
        hashtags: ['#JanaNayagan', '#ThalapathyVijay'],
        fetchedAt: new Date().toISOString(),
      },
    });

    const validated = ContentArchitectOutputSchema.parse(liveNewsArch);
    expect(validated.hook).toContain('India Today');
    expect(validated.hook).toContain('Jana Nayagan');
    expect(validated.fullScriptOrOutline).toContain('Director H Vinoth reveals');
  });

  it('includes Reddit in target platforms and evaluates Reddit distribution strategy', () => {
    expect(ALL_PLATFORMS).toContain('Reddit');

    const redditStrategy = generateSimulatedResponse({
      system: PLATFORM_STRATEGIST_SYSTEM_PROMPT,
      prompt: `Topic: React Security\nNiche: Software Engineering & Coding\nGoal: Awareness\nSelected Platforms: Reddit, LinkedIn`,
      schema: PlatformStrategistOutputSchema,
    });
    const parsed = PlatformStrategistOutputSchema.parse(redditStrategy);
    const redditEntry = parsed.rankedPlatforms.find((p) => p.platform === 'Reddit');
    expect(redditEntry).toBeDefined();
    expect(redditEntry?.reason.toLowerCase()).toContain('subreddit');
  });
});
