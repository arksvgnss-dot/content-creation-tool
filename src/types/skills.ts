import { z } from 'zod';
import { ContentFormData, SocialPlatform } from './index';

// 1. Trend Scout Schema & Type
export const TrendItemSchema = z.object({
  title: z.string(),
  why_trending: z.string(),
  platform: z.string(),
  hashtags: z.array(z.string()),
  difficulty: z.enum(['Low', 'Medium', 'High']),
  freshness: z.string(),
  recommendedFormat: z.string(),
  soundOrStyleSuggestion: z.string().optional(),
});

export const TrendScoutOutputSchema = z.object({
  isLiveSearch: z.boolean(),
  statusNote: z.string(),
  nicheFocus: z.string(),
  trends: z.array(TrendItemSchema),
});

export type TrendItem = z.infer<typeof TrendItemSchema>;
export type TrendScoutOutput = z.infer<typeof TrendScoutOutputSchema>;

// 2. Platform Strategist Schema & Type
export const RankedPlatformSchema = z.object({
  platform: z.string(),
  rank: z.number(),
  score: z.number().min(0).max(100),
  reason: z.string(),
  recommendedContentType: z.string(),
  audienceMatch: z.string(),
  keyTactic: z.string(),
});

export const CompetitorInsightSchema = z.object({
  competitorName: z.string(),
  commonTactic: z.string(),
  counterStrategy: z.string(),
});

export const PlatformStrategistOutputSchema = z.object({
  overallStrategySummary: z.string(),
  primaryRecommendation: z.string(),
  rankedPlatforms: z.array(RankedPlatformSchema),
  competitorInsights: z.array(CompetitorInsightSchema).optional(),
  marketWhitespace: z.string().optional(),
  channelFunnelStage: z.enum(['Top of Funnel (TOFU)', 'Middle of Funnel (MOFU)', 'Bottom of Funnel (BOFU)']).optional(),
});

export type RankedPlatform = z.infer<typeof RankedPlatformSchema>;
export type CompetitorInsight = z.infer<typeof CompetitorInsightSchema>;
export type PlatformStrategistOutput = z.infer<typeof PlatformStrategistOutputSchema>;

// 3. Content Architect Schema & Type
export const VideoSceneSchema = z.object({
  sceneNumber: z.number(),
  durationSeconds: z.number(),
  visualPrompt: z.string(),
  onScreenText: z.string(),
  audioMusicSuggestion: z.string(),
  editingTips: z.string(),
});

export const TextPostStructureSchema = z.object({
  headline: z.string(),
  bodyParagraphs: z.array(z.string()),
  bulletPoints: z.array(z.string()).optional(),
  closingThought: z.string(),
});

export const ValuePropSchema = z.object({
  title: z.string(),
  description: z.string(),
  metricOrProof: z.string().optional(),
});

export const LandingPageBlueprintSchema = z.object({
  heroHeadline: z.string(),
  subHeadline: z.string(),
  valueProps: z.array(ValuePropSchema),
  socialProofHeadline: z.string(),
  primaryCta: z.string(),
  secondaryCta: z.string(),
});

export const AdCreativeKitSchema = z.object({
  googleSearchHeadlines: z.array(z.string()),
  googleSearchDescriptions: z.array(z.string()),
  metaAdCopy: z.string(),
  visualCreativeBrief: z.string(),
});

export const ComplianceCheckSchema = z.object({
  passed: z.boolean(),
  regulatoryRiskTier: z.enum(['Low', 'Medium', 'High']),
  disclaimer: z.string(),
  prohibitedClaimsDetected: z.array(z.string()).optional(),
  complianceNotes: z.string(),
});

export const MultilingualAssetSchema = z.object({
  language: z.string(),
  localizedHeadline: z.string(),
  localizedHook: z.string(),
  localizedCaption: z.string(),
  localizedCta: z.string(),
});

export const ContentArchitectOutputSchema = z.object({
  idea: z.string(),
  format: z.string(),
  hook: z.string(),
  hookVariations: z.array(z.string()).optional(),
  fullScriptOrOutline: z.string(),
  caption: z.string(),
  hashtags: z.array(z.string()),
  callToAction: z.string(),
  formatGuidance: z.string(),
  videoScenes: z.array(VideoSceneSchema).optional(),
  textPostStructure: TextPostStructureSchema.optional(),
  productionChecklist: z.array(z.string()),
  landingPageBlueprint: LandingPageBlueprintSchema.optional(),
  adCreativeKit: AdCreativeKitSchema.optional(),
  complianceCheck: ComplianceCheckSchema.optional(),
  multilingualAssets: z.array(MultilingualAssetSchema).optional(),
});

export type VideoScene = z.infer<typeof VideoSceneSchema>;
export type TextPostStructure = z.infer<typeof TextPostStructureSchema>;
export type ValueProp = z.infer<typeof ValuePropSchema>;
export type LandingPageBlueprint = z.infer<typeof LandingPageBlueprintSchema>;
export type AdCreativeKit = z.infer<typeof AdCreativeKitSchema>;
export type ComplianceCheck = z.infer<typeof ComplianceCheckSchema>;
export type MultilingualAsset = z.infer<typeof MultilingualAssetSchema>;
export type ContentArchitectOutput = z.infer<typeof ContentArchitectOutputSchema>;

// 4. Timing Optimizer Schema & Type
export const PostingSlotSchema = z.object({
  slotNumber: z.number(),
  dayOfWeek: z.string(),
  timeLocal: z.string(),
  timeAudienceRegion: z.string(),
  reasoning: z.string(),
  expectedPeakTraffic: z.string(),
});

export const PlatformScheduleSchema = z.object({
  platform: z.string(),
  slots: z.array(PostingSlotSchema),
  weeklyPostingFrequency: z.string(),
  avoidHours: z.string(),
});

export const TimingOptimizerOutputSchema = z.object({
  userTimezone: z.string(),
  audienceRegion: z.string(),
  suggestedFrequency: z.string(),
  bestDaysOverall: z.array(z.string()),
  platformSchedules: z.array(PlatformScheduleSchema),
});

export type PostingSlot = z.infer<typeof PostingSlotSchema>;
export type PlatformSchedule = z.infer<typeof PlatformScheduleSchema>;
export type TimingOptimizerOutput = z.infer<typeof TimingOptimizerOutputSchema>;

// 5. Engagement Predictor Schema & Type
export const TopImprovementSchema = z.object({
  issue: z.string(),
  fix: z.string(),
  potentialScoreLift: z.number(),
});

export const EngagementPredictorOutputSchema = z.object({
  overallScore: z.number().min(0).max(100),
  disclaimer: z.string(),
  subScores: z.object({
    hookStrength: z.number().min(0).max(100),
    clarity: z.number().min(0).max(100),
    trendFit: z.number().min(0).max(100),
    platformFit: z.number().min(0).max(100),
    ctaStrength: z.number().min(0).max(100),
    originality: z.number().min(0).max(100),
  }),
  predictedEngagementRate: z.object({
    low: z.number(),
    expected: z.number(),
    high: z.number(),
  }),
  estimatedReachTier: z.enum([
    'Niche (1k - 10k)',
    'Growing (10k - 50k)',
    'High Impact (50k - 250k)',
    'Viral Potential (250k+)',
  ]),
  confidence: z.enum(['Low', 'Medium', 'High']),
  strengths: z.array(z.string()),
  topImprovements: z.array(TopImprovementSchema),
});

export type TopImprovement = z.infer<typeof TopImprovementSchema>;
export type EngagementPredictorOutput = z.infer<typeof EngagementPredictorOutputSchema>;

// Aggregate Generation Result
export interface GenerationResult {
  id: string;
  createdAt: string;
  input: ContentFormData;
  providerUsed?: string;
  warnings?: string[];
  usedSimulation?: boolean;
  isExistingContentRated?: boolean;
  isDemoCaseStudy?: boolean;
  n8nWorkflowJson?: string;
  trendScout?: TrendScoutOutput;
  platformStrategist?: PlatformStrategistOutput;
  contentArchitect?: ContentArchitectOutput;
  timingOptimizer?: TimingOptimizerOutput;
  engagementPredictor?: EngagementPredictorOutput;
}
