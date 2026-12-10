import { ContentFormData } from '../types';
import { AppSettings, RouterMeta } from '../types/providers';
import { TrendScoutOutput, TrendScoutOutputSchema } from '../types/skills';
import { executeWithFallback } from '../providers/router';
import { fetchLiveTopicSignals } from '../utils/liveTopicResearch';

export { TrendScoutOutputSchema };

export const TREND_SCOUT_SYSTEM_PROMPT = `You are TrendScout, a world-class social media trend forecaster and cultural intelligence AI agent.
Your objective is to identify viral trends, emerging topics, breakout hooks, popular formats, sound aesthetics, and high-velocity hashtags tailored specifically to the given niche, platforms, and audience region.

When live web search is enabled, ground your findings in real-time online discourse and search signals.
When live web search is disabled, calculate high-probability AI-estimated trends based on algorithmic momentum and historical virality patterns, explicitly marking the output statusNote as "AI-estimated, not live".

Guidelines:
- Identify 3 to 5 highly relevant, actionable trends.
- For each trend, specify why it is currently gaining traction ('why_trending').
- Provide 3-6 trending hashtags per trend.
- Assess execution difficulty ('Low', 'Medium', or 'High') and freshness (e.g., 'Rising this week', 'Breakout velocity', 'Evergreen viral').
- Recommend the optimal creative format (e.g., 'Fast-paced POV Reel', 'Split-screen reaction', 'Data-driven visual carousel').
- Where applicable, recommend sound, audio vibe, or editing aesthetic.

You MUST respond strictly with a valid JSON object matching the requested schema.`;

export async function runTrendScout(
  input: ContentFormData,
  settings: AppSettings,
  signal?: AbortSignal,
  onMeta?: (meta: RouterMeta) => void
): Promise<TrendScoutOutput> {
  const isSearchOn = settings.enableLiveSearch;
  const statusNote = isSearchOn
    ? 'Live verified trends via Web Search grounding'
    : 'AI-estimated, not live';

  // Fetch fresh real-time news & web signals to ground live LLM providers even past model cutoffs
  const hasLiveProvider =
    !settings.simulationMode &&
    Object.values(settings.providers).some((p) => p.enabled && p.apiKey?.trim());
  const liveSignals =
    isSearchOn && hasLiveProvider
      ? await fetchLiveTopicSignals(input.topic || input.niche, input.niche, signal)
      : null;
  const liveContextBlock =
    liveSignals && liveSignals.articles.length > 0
      ? `\nReal-Time Web & News Signals Found Just Now (${liveSignals.sourcesUsed.join(', ')}):\n${liveSignals.articles
          .slice(0, 4)
          .map(
            (a) =>
              `- [${a.publisher || a.source}${a.pubDate ? `, ${a.pubDate}` : ''}] ${a.title} (${a.snippet})`
          )
          .join('\n')}\nUse these verified real-time headlines when synthesizing trends and creative angles.\n`
      : '';

  const userPrompt = `Analyze current trending dynamics for:
- Niche: ${input.niche}
- Core Topic/Idea: ${input.topic || 'Explore highest-potential emerging topics'}
- Target Audience: ${input.targetAudience}
- Platforms: ${input.platforms.join(', ')}
- Region: ${input.region}
- Content Goal: ${input.goal}
- Tone: ${input.tone}
- Language: ${input.language}
- Live Search Mode: ${isSearchOn ? 'ACTIVE' : 'OFF'}
${liveContextBlock}
Produce a comprehensive JSON response matching the TrendScout schema:
{
  "isLiveSearch": ${isSearchOn},
  "statusNote": "${statusNote}",
  "nicheFocus": "${input.niche}",
  "trends": [
    {
      "title": "Trend title",
      "why_trending": "Explanation of algorithmic or cultural trigger",
      "platform": "Specific platform or All",
      "hashtags": ["#tag1", "#tag2"],
      "difficulty": "Low" | "Medium" | "High",
      "freshness": "e.g. Rising this week",
      "recommendedFormat": "e.g. 7-second looping Reel with text hook",
      "soundOrStyleSuggestion": "Audio vibe or visual style note"
    }
  ]
}`;

  const result = await executeWithFallback(
    {
      system: TREND_SCOUT_SYSTEM_PROMPT,
      prompt: userPrompt,
      schema: TrendScoutOutputSchema,
      useSearch: isSearchOn,
      signal,
      onMeta,
    },
    settings
  );

  return result.data;
}
