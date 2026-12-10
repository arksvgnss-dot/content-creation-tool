import { ContentFormData } from '../types';
import { AppSettings, RouterMeta } from '../types/providers';
import {
  ContentArchitectOutput,
  ContentArchitectOutputSchema,
  PlatformStrategistOutput,
  TrendScoutOutput,
} from '../types/skills';
import { executeWithFallback } from '../providers/router';

export { ContentArchitectOutputSchema };

export const CONTENT_ARCHITECT_SYSTEM_PROMPT = `You are ContentArchitect, a master creator, full-funnel marketing strategist, and media producer.
Your mission is to produce a complete, ready-to-execute production blueprint strictly tailored to the user's exact topic, niche, and target platforms:
1. WHAT to say (core idea, compelling thesis, psychological angle)
2. HOW to make it (attention-grabbing hook in the first 3 seconds or first line, full production script/outline, scene-by-scene storyboard for video, structured formatting for text, caption, hashtags, and CTA).

Always tailor the primary copy language to: {language} and tone to: {tone}. Stay 100% focused on the user's topic and niche without injecting unrelated industries.
You MUST respond strictly with a valid JSON object matching the requested schema.`;

export async function runContentArchitect(
  input: ContentFormData,
  trends: TrendScoutOutput | undefined,
  strategist: PlatformStrategistOutput | undefined,
  settings: AppSettings,
  signal?: AbortSignal,
  onMeta?: (meta: RouterMeta) => void
): Promise<ContentArchitectOutput> {
  const topPlatform = strategist?.primaryRecommendation || input.platforms[0] || 'Instagram';
  const trendsList = trends?.trends?.map((t) => t.title).join('; ') || 'High-engagement evergreen angle';
  const whitespace = strategist?.marketWhitespace ? `Market Whitespace: ${strategist.marketWhitespace}` : '';

  const userPrompt = `Develop a comprehensive content & multi-channel campaign blueprint:
- Topic / Premise: ${input.topic || 'Generate the highest-performing topic in the niche'}
- Niche: ${input.niche}
- Target Audience: ${input.targetAudience}
- Goal: ${input.goal}
- Primary Distribution Platform: ${topPlatform}
- All Platforms: ${input.platforms.join(', ')}
- Region: ${input.region}
- Format Preference: ${input.formatPreference}
- Tone: ${input.tone}
- Language: ${input.language}
${input.businessResource ? `- Incorporated Business Resource / Template: ${input.businessResource}\n` : ''}${input.feedbackInstruction ? `- User Feedback / Refinement Directive (MUST APPLY): ${input.feedbackInstruction}\n` : ''}- Trend Insights: ${trendsList}
${whitespace}

Produce a detailed JSON object matching the ContentArchitect schema:
{
  "idea": "Concise high-concept title and thesis",
  "format": "e.g. 60s High-Energy Short / Reel or 7-Slide Carousel",
  "hook": "Unforgettable first 3 seconds or opening line",
  "hookVariations": [
    "Alternative hook 1 (Curiosity gap)",
    "Alternative hook 2 (Contrarian/Bold)"
  ],
  "fullScriptOrOutline": "Complete script with timestamps or comprehensive slide-by-slide outline",
  "caption": "Publish-ready caption optimized for engagement and comments",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "callToAction": "Direct high-converting call to action",
  "formatGuidance": "Format specific guidance (dimensions, pacing, audio pacing)",
  "videoScenes": [
    {
      "sceneNumber": 1,
      "durationSeconds": 3,
      "visualPrompt": "Camera shot, framing, actor movement, B-roll",
      "onScreenText": "Punchy on-screen caption",
      "audioMusicSuggestion": "Trending background sound cue",
      "editingTips": "Speed ramp, fast zoom-in cut"
    }
  ],
  "textPostStructure": {
    "headline": "Scroll-stopping headline",
    "bodyParagraphs": ["Paragraph 1", "Paragraph 2"],
    "bulletPoints": ["Key takeaway A", "Key takeaway B"],
    "closingThought": "Memorable sign-off"
  },
  "productionChecklist": [
    "Prep lighting and mic",
    "Record hook in 3 takes",
    "Add animated captions with 1.2x pacing"
  ]
}`;

  const result = await executeWithFallback(
    {
      system: CONTENT_ARCHITECT_SYSTEM_PROMPT.replace('{language}', input.language).replace('{tone}', input.tone),
      prompt: userPrompt,
      schema: ContentArchitectOutputSchema,
      useSearch: false,
      signal,
      onMeta,
    },
    settings
  );

  return result.data;
}
