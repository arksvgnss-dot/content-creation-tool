import { ContentFormData } from '../types';
import { AppSettings, RouterMeta } from '../types/providers';
import { PlatformStrategistOutput, PlatformStrategistOutputSchema, TrendScoutOutput } from '../types/skills';
import { executeWithFallback } from '../providers/router';

export { PlatformStrategistOutputSchema };

export const PLATFORM_STRATEGIST_SYSTEM_PROMPT = `You are PlatformStrategist, an elite omnichannel growth architect, competitor researcher, and distribution strategist.
Your objective is to evaluate and rank the creator's chosen social media platforms based on where their content will achieve maximum conversion, viral reach, and audience engagement for their specific goal, while mapping competitor tactics and market whitespace.

Platforms to evaluate may include: Instagram, LinkedIn, YouTube, X (Twitter), Reddit, TikTok, Facebook, Threads.

Evaluation Criteria:
- Platform algorithmic alignment with the user's specific goal (Awareness, Leads, Sales, Followers, Engagement).
- Audience demographic and behavioral match with target audience.
- Content format affinity (e.g. short-form video vs text essay vs carousel vs long-form documentary).
- Competitive benchmarking and clear market differentiation (whitespace).

You MUST respond strictly with a valid JSON object matching the requested schema.`;

export async function runPlatformStrategist(
  input: ContentFormData,
  trends: TrendScoutOutput | undefined,
  settings: AppSettings,
  signal?: AbortSignal,
  onMeta?: (meta: RouterMeta) => void
): Promise<PlatformStrategistOutput> {
  const trendsContext = trends?.trends?.length
    ? `Identified Trends: ${trends.trends.map((t) => t.title).join(', ')}`
    : 'No pre-scouted trend data available; use general niche intelligence.';

  const userPrompt = `Formulate an omnichannel platform distribution & competitor differentiation strategy:
- User Goal: ${input.goal}
- Target Audience: ${input.targetAudience}
- Niche: ${input.niche}
- Topic: ${input.topic || 'High-converting niche topic'}
- Selected Platforms: ${input.platforms.join(', ')}
- Region: ${input.region}
- Format Preference: ${input.formatPreference}
- Tone: ${input.tone}
- Language: ${input.language}
${input.businessResource ? `- Business Resource / Context: ${input.businessResource}\n` : ''}${input.feedbackInstruction ? `- User Refinement Directive: ${input.feedbackInstruction}\n` : ''}- Trend Intelligence: ${trendsContext}

Output JSON schema format:
{
  "overallStrategySummary": "Concise 2-3 sentence overarching syndication strategy",
  "primaryRecommendation": "Primary platform name to prioritize as the content anchor",
  "channelFunnelStage": "Top of Funnel (TOFU)" | "Middle of Funnel (MOFU)" | "Bottom of Funnel (BOFU)",
  "marketWhitespace": "Specific positioning gap competitors are missing that this brand can own",
  "competitorInsights": [
    {
      "competitorName": "Competitor brand or archetype",
      "commonTactic": "What they typically do in marketing/ads",
      "counterStrategy": "How we outperform them with verified value & differentiation"
    }
  ],
  "rankedPlatforms": [
    {
      "platform": "Platform Name",
      "rank": 1,
      "score": 95,
      "reason": "Why this platform dominates for this campaign",
      "recommendedContentType": "e.g. Multi-slide Carousel / Short Reel",
      "audienceMatch": "How the demographic overlaps with the target audience",
      "keyTactic": "Actionable algorithmic trick or engagement hack"
    }
  ]
}`;

  const result = await executeWithFallback(
    {
      system: PLATFORM_STRATEGIST_SYSTEM_PROMPT,
      prompt: userPrompt,
      schema: PlatformStrategistOutputSchema,
      useSearch: false,
      signal,
      onMeta,
    },
    settings
  );

  return result.data;
}
