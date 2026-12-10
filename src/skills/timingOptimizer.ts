import { ContentFormData } from '../types';
import { AppSettings, RouterMeta } from '../types/providers';
import { TimingOptimizerOutput, TimingOptimizerOutputSchema } from '../types/skills';
import { executeWithFallback } from '../providers/router';

export { TimingOptimizerOutputSchema };

export const TIMING_OPTIMIZER_SYSTEM_PROMPT = `You are TimingOptimizer, an algorithmic publishing strategist and global audience chronobiologist.
Your task is to determine the highest-velocity posting slots for the creator's target platforms, factoring in:
- The user's local timezone
- The primary geographical region of their target audience
- The platform-specific algorithmic indexing window (e.g. LinkedIn morning b2b commute, TikTok evening leisure, YouTube weekend morning)
- The creator's niche and goal

For each selected platform:
- Provide the top 3 high-impact posting windows with:
  - Day of week (e.g. Tuesday, Thursday, Sunday)
  - Time formatted in user's local timezone (e.g. "9:15 AM")
  - Corresponding time formatted for audience's region (e.g. "12:15 PM EST")
  - Algorithmic reasoning and peak traffic rationale
- Overall suggested posting cadence (e.g. "4-5x per week")
- Hours to strictly avoid (dead zones)

You MUST respond strictly with a valid JSON object matching the requested schema.`;

export async function runTimingOptimizer(
  input: ContentFormData,
  settings: AppSettings,
  signal?: AbortSignal,
  onMeta?: (meta: RouterMeta) => void
): Promise<TimingOptimizerOutput> {
  const userPrompt = `Determine optimal publishing schedule:
- Topic: ${input.topic || input.niche}
- User Timezone: ${input.timezone}
- Target Audience Region: ${input.region}
- Platforms: ${input.platforms.join(', ')}
- Niche: ${input.niche}
- Campaign Goal: ${input.goal}
- Content Format: ${input.formatPreference}

Produce a JSON object matching the TimingOptimizer schema:
{
  "userTimezone": "${input.timezone}",
  "audienceRegion": "${input.region}",
  "suggestedFrequency": "e.g. 3-4 high-retention posts per week",
  "bestDaysOverall": ["Tuesday", "Thursday", "Sunday"],
  "platformSchedules": [
    {
      "platform": "Platform Name",
      "slots": [
        {
          "slotNumber": 1,
          "dayOfWeek": "Tuesday",
          "timeLocal": "9:30 AM",
          "timeAudienceRegion": "12:30 PM EST",
          "reasoning": "Captures audience lunch break scrolling window",
          "expectedPeakTraffic": "Very High"
        },
        {
          "slotNumber": 2,
          "dayOfWeek": "Thursday",
          "timeLocal": "6:15 PM",
          "timeAudienceRegion": "9:15 PM EST",
          "reasoning": "Post-dinner relaxation and algorithmic second wave",
          "expectedPeakTraffic": "Peak"
        },
        {
          "slotNumber": 3,
          "dayOfWeek": "Sunday",
          "timeLocal": "10:00 AM",
          "timeAudienceRegion": "1:00 PM EST",
          "reasoning": "Weekend reflection and planning mindset",
          "expectedPeakTraffic": "High"
        }
      ],
      "weeklyPostingFrequency": "3 times per week",
      "avoidHours": "Avoid 1:00 AM - 6:00 AM local"
    }
  ]
}`;

  const result = await executeWithFallback(
    {
      system: TIMING_OPTIMIZER_SYSTEM_PROMPT,
      prompt: userPrompt,
      schema: TimingOptimizerOutputSchema,
      useSearch: false,
      signal,
      onMeta,
    },
    settings
  );

  return result.data;
}
