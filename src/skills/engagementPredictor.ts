import { ContentFormData } from '../types';
import { AppSettings, RouterMeta } from '../types/providers';
import {
  ContentArchitectOutput,
  EngagementPredictorOutput,
  EngagementPredictorOutputSchema,
} from '../types/skills';
import { executeWithFallback } from '../providers/router';

export { EngagementPredictorOutputSchema };

export const ENGAGEMENT_PREDICTOR_SYSTEM_PROMPT = `You are EngagementPredictor, a rigorous content auditor, algorithmic analyst, and audience retention scientist.
Your role is to critically stress-test and score content before publication.

Scoring Criteria:
1. hookStrength (0-100): Will it stop someone mid-scroll in the first 3 seconds or first 2 lines?
2. clarity (0-100): Is the core thesis instantly comprehensible without cognitive fatigue?
3. trendFit (0-100): Does it tap into current algorithmic momentum, memes, or format styles?
4. platformFit (0-100): Does the formatting match the platform culture?
5. ctaStrength (0-100): Is the desired action clear, natural, and low-friction?
6. originality (0-100): Does it avoid tired clichés and offer unique perspective or value?

Calculate:
- overallScore (0-100): Weighted synthesis of the sub-scores.
- predictedEngagementRate: Object with { low: %, expected: %, high: % } realistic benchmark percentages.
- estimatedReachTier: Exactly one of ['Niche (1k - 10k)', 'Growing (10k - 50k)', 'High Impact (50k - 250k)', 'Viral Potential (250k+)']
- confidence: 'Low' | 'Medium' | 'High'
- strengths: 2 to 4 bullet points celebrating what works exceptionally well.
- topImprovements: Exactly 3 high-impact, prioritized improvements, each with:
    - issue: Specific weak spot
    - fix: Concrete rewrite or structural fix
    - potentialScoreLift: Numeric score boost (e.g. 5, 8, 12 points)

Mandatory disclaimer:
"Predictions are AI estimates, not guarantees."

You MUST respond strictly with a valid JSON object matching the requested schema.`;

export async function runEngagementPredictor(
  input: ContentFormData,
  contentToEvaluate: ContentArchitectOutput | string,
  settings: AppSettings,
  signal?: AbortSignal,
  onMeta?: (meta: RouterMeta) => void
): Promise<EngagementPredictorOutput> {
  let contentDescription = '';

  if (typeof contentToEvaluate === 'string') {
    contentDescription = `User's Existing Draft/Content to Rate:\n"""\n${contentToEvaluate}\n"""`;
  } else {
    contentDescription = `Generated Content Blueprint:
- Idea: ${contentToEvaluate.idea || ''}
- Hook: "${contentToEvaluate.hook || ''}"
- Alternative Hooks: ${(contentToEvaluate.hookVariations || []).join(' | ') || 'None'}
- Script/Outline:\n${contentToEvaluate.fullScriptOrOutline || ''}
- Caption:\n${contentToEvaluate.caption || ''}
- Call To Action: "${contentToEvaluate.callToAction || ''}"
- Hashtags: ${(contentToEvaluate.hashtags || []).join(' ')}`;
  }

  const userPrompt = `Perform a comprehensive rating and predictive engagement audit:
- Topic: ${input.topic || input.niche}
- Platforms: ${(input.platforms || []).join(', ')}
- Goal: ${input.goal}
- Target Audience: ${input.targetAudience}
- Niche: ${input.niche}
- Tone: ${input.tone}
- Language: ${input.language}

${contentDescription}

Output JSON schema format:
{
  "overallScore": 88,
  "disclaimer": "Predictions are AI estimates, not guarantees.",
  "subScores": {
    "hookStrength": 92,
    "clarity": 89,
    "trendFit": 85,
    "platformFit": 91,
    "ctaStrength": 84,
    "originality": 87
  },
  "predictedEngagementRate": {
    "low": 3.8,
    "expected": 6.2,
    "high": 11.5
  },
  "estimatedReachTier": "High Impact (50k - 250k)",
  "confidence": "High",
  "strengths": [
    "Compelling pattern-interrupt opening",
    "High value-to-time ratio in body section"
  ],
  "topImprovements": [
    {
      "issue": "First sentence could provoke higher curiosity",
      "fix": "Start with a contrarian statistic rather than a generic question",
      "potentialScoreLift": 6
    },
    {
      "issue": "Call to action asks for two different actions",
      "fix": "Limit to one clear prompt: comment a keyword for the resource link",
      "potentialScoreLift": 4
    },
    {
      "issue": "Middle section has slight pacing drop",
      "fix": "Trim the 2nd paragraph by 30% and use bullet points",
      "potentialScoreLift": 5
    }
  ]
}`;

  const result = await executeWithFallback(
    {
      system: ENGAGEMENT_PREDICTOR_SYSTEM_PROMPT,
      prompt: userPrompt,
      schema: EngagementPredictorOutputSchema,
      useSearch: false,
      signal,
      onMeta,
    },
    settings
  );

  return result.data;
}
