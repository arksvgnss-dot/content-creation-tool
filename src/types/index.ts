export type SocialPlatform =
  | 'Instagram'
  | 'LinkedIn'
  | 'YouTube'
  | 'Twitter'
  | 'TikTok'
  | 'Facebook'
  | 'Threads'
  | 'Reddit';

export type ContentGoal =
  | 'Awareness'
  | 'Leads'
  | 'Sales'
  | 'Followers'
  | 'Engagement';

export type ContentTone =
  | 'Professional'
  | 'Casual'
  | 'Funny'
  | 'Inspirational'
  | 'Educational';

export type ContentFormatPreference =
  | 'Auto / Best Fit'
  | 'Short-form Video (Reels/Shorts/TikTok)'
  | 'Long Video'
  | 'Carousel'
  | 'Text Post'
  | 'In-depth Article'
  | 'Poll / Discussion';

export interface ContentFormData {
  topic?: string;
  niche: string;
  targetAudience: string;
  goal: ContentGoal;
  platforms: SocialPlatform[];
  region: string;
  timezone: string;
  tone: ContentTone;
  language: string;
  formatPreference: ContentFormatPreference;
  existingContent?: string;
  businessResource?: string;
  feedbackInstruction?: string;
}

export type SkillName =
  | 'trendScout'
  | 'platformStrategist'
  | 'contentArchitect'
  | 'timingOptimizer'
  | 'engagementPredictor';

export type SkillStatus = 'pending' | 'running' | 'done' | 'failed';

export interface SkillProgressState {
  trendScout: SkillStatus;
  platformStrategist: SkillStatus;
  contentArchitect: SkillStatus;
  timingOptimizer: SkillStatus;
  engagementPredictor: SkillStatus;
}

export interface SkillErrorState {
  trendScout?: string;
  platformStrategist?: string;
  contentArchitect?: string;
  timingOptimizer?: string;
  engagementPredictor?: string;
}
