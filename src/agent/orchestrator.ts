import { ContentFormData, SkillName, SkillProgressState, SkillErrorState } from '../types';
import { AppSettings, RouterMeta } from '../types/providers';
import { GenerationResult } from '../types/skills';
import { runTrendScout } from '../skills/trendScout';
import { runPlatformStrategist } from '../skills/platformStrategist';
import { runContentArchitect } from '../skills/contentArchitect';
import { runTimingOptimizer } from '../skills/timingOptimizer';
import { runEngagementPredictor } from '../skills/engagementPredictor';
import { generateN8nWorkflowJson } from '../utils/exportUtils';

export interface OrchestrationCallbacks {
  onProgress?: (progress: SkillProgressState, errors: SkillErrorState) => void;
}

/**
 * Runs the complete multi-agent workflow:
 * 1. Trend Scout (runs first to detect live/domain cultural & market signals)
 * 2a. Platform Strategist & Timing Optimizer run in parallel
 * 2b. Content Architect runs with both TrendScout & PlatformStrategist context
 * 3. Engagement Predictor scores & stress-tests the final plan
 */
export async function runFullCampaignOrchestrator(
  input: ContentFormData,
  settings: AppSettings,
  callbacks?: OrchestrationCallbacks,
  signal?: AbortSignal
): Promise<GenerationResult> {
  const resultId = `gen_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const isRatingExistingContent = Boolean(input.existingContent?.trim());

  const progress: SkillProgressState = {
    trendScout: 'pending',
    platformStrategist: 'pending',
    contentArchitect: 'pending',
    timingOptimizer: 'pending',
    engagementPredictor: 'pending',
  };

  const errors: SkillErrorState = {};
  const liveProviders = new Set<string>();
  const liveSourcesSet = new Set<string>();
  const warningMessages = new Set<string>();
  let anySimulationUsed = false;

  const collectMeta = (meta: RouterMeta) => {
    if (meta.usedSimulation || meta.providerUsed === 'simulation') {
      anySimulationUsed = true;
    } else if (meta.providerUsed) {
      const displayName = settings.providers[meta.providerUsed]?.name || meta.providerUsed;
      liveProviders.add(displayName);
    }
    if (meta.liveSources) {
      for (const s of meta.liveSources) {
        liveSourcesSet.add(s);
      }
    }
    if (meta.warnings) {
      for (const w of meta.warnings) {
        warningMessages.add(w);
      }
    }
  };

  const notify = () => {
    callbacks?.onProgress?.({ ...progress }, { ...errors });
  };

  const generationResult: GenerationResult = {
    id: resultId,
    createdAt: new Date().toISOString(),
    input,
    providerUsed: settings.simulationMode
      ? 'Interactive Simulation Engine'
      : settings.providers[settings.activeProvider]?.apiKey
      ? `${settings.providers[settings.activeProvider]?.name || settings.activeProvider}`
      : 'Interactive Simulation Engine',
    isExistingContentRated: isRatingExistingContent,
  };

  const finalizeMetadata = () => {
    const warningsList = Array.from(warningMessages);
    const liveSourcesList = Array.from(liveSourcesSet);
    if (liveProviders.size > 0) {
      const liveList = Array.from(liveProviders).join(', ');
      generationResult.providerUsed = anySimulationUsed
        ? `${liveList} + Fallback`
        : liveList;
    } else if (anySimulationUsed) {
      generationResult.providerUsed = liveSourcesList.length > 0
        ? `Live Web Grounding (${liveSourcesList.join(' + ')})`
        : settings.simulationMode
        ? 'Interactive Simulation Engine'
        : 'Interactive Simulation (Fallback)';
    }
    generationResult.usedSimulation = anySimulationUsed;
    if (warningsList.length > 0) {
      generationResult.warnings = warningsList;
    }
  };

  // Branch A: Direct rating mode for user's existing content
  if (isRatingExistingContent) {
    progress.trendScout = 'done';
    progress.platformStrategist = 'done';
    progress.contentArchitect = 'done';
    progress.timingOptimizer = 'running';
    progress.engagementPredictor = 'running';
    notify();

    const [timingResult, predictorResult] = await Promise.allSettled([
      runTimingOptimizer(input, settings, signal, collectMeta),
      runEngagementPredictor(input, input.existingContent!, settings, signal, collectMeta),
    ]);

    if (timingResult.status === 'fulfilled') {
      generationResult.timingOptimizer = timingResult.value;
      progress.timingOptimizer = 'done';
    } else {
      errors.timingOptimizer = timingResult.reason?.message || 'Timing analysis failed';
      progress.timingOptimizer = 'failed';
    }

    if (predictorResult.status === 'fulfilled') {
      generationResult.engagementPredictor = predictorResult.value;
      progress.engagementPredictor = 'done';
    } else {
      errors.engagementPredictor = predictorResult.reason?.message || 'Engagement prediction failed';
      progress.engagementPredictor = 'failed';
    }

    notify();
    finalizeMetadata();
    generationResult.n8nWorkflowJson = generateN8nWorkflowJson(generationResult);
    return generationResult;
  }

  // Branch B: Full Generation Pipeline
  // Phase 1: Trend Scout
  progress.trendScout = 'running';
  notify();

  try {
    generationResult.trendScout = await runTrendScout(input, settings, signal, collectMeta);
    progress.trendScout = 'done';
  } catch (err: any) {
    console.error('Trend Scout error:', err);
    errors.trendScout = err?.message || 'Trend Scout failed';
    progress.trendScout = 'failed';
  }
  notify();

  if (signal?.aborted) throw new Error('Generation cancelled by user.');

  // Phase 2a: Run Platform Strategist & Timing Optimizer in Parallel
  progress.platformStrategist = 'running';
  progress.timingOptimizer = 'running';
  notify();

  const [stratSettled, timeSettled] = await Promise.allSettled([
    runPlatformStrategist(input, generationResult.trendScout, settings, signal, collectMeta),
    runTimingOptimizer(input, settings, signal, collectMeta),
  ]);

  if (stratSettled.status === 'fulfilled') {
    generationResult.platformStrategist = stratSettled.value;
    progress.platformStrategist = 'done';
  } else {
    errors.platformStrategist = stratSettled.reason?.message || 'Platform strategy failed';
    progress.platformStrategist = 'failed';
  }

  if (timeSettled.status === 'fulfilled') {
    generationResult.timingOptimizer = timeSettled.value;
    progress.timingOptimizer = 'done';
  } else {
    errors.timingOptimizer = timeSettled.reason?.message || 'Timing optimization failed';
    progress.timingOptimizer = 'failed';
  }
  notify();

  if (signal?.aborted) throw new Error('Generation cancelled by user.');

  // Phase 2b: Content Architect (receives both TrendScout and PlatformStrategist context)
  progress.contentArchitect = 'running';
  notify();

  try {
    generationResult.contentArchitect = await runContentArchitect(
      input,
      generationResult.trendScout,
      generationResult.platformStrategist,
      settings,
      signal,
      collectMeta
    );
    progress.contentArchitect = 'done';
  } catch (err: any) {
    console.error('Content Architect error:', err);
    errors.contentArchitect = err?.message || 'Content architecture failed';
    progress.contentArchitect = 'failed';
  }
  notify();

  if (signal?.aborted) throw new Error('Generation cancelled by user.');

  // Phase 3: Engagement Predictor on the final Content Plan
  progress.engagementPredictor = 'running';
  notify();

  try {
    const contentToScore = generationResult.contentArchitect || input.topic || input.niche;
    generationResult.engagementPredictor = await runEngagementPredictor(
      input,
      contentToScore,
      settings,
      signal,
      collectMeta
    );
    progress.engagementPredictor = 'done';
  } catch (err: any) {
    console.error('Engagement Predictor error:', err);
    errors.engagementPredictor = err?.message || 'Engagement predictor failed';
    progress.engagementPredictor = 'failed';
  }

  notify();
  finalizeMetadata();
  generationResult.n8nWorkflowJson = generateN8nWorkflowJson(generationResult);
  return generationResult;
}

/**
 * Retries a single skill for a failed section and refreshes output.
 */
export async function retrySingleSkill(
  skillName: SkillName,
  currentResult: GenerationResult,
  settings: AppSettings,
  signal?: AbortSignal
): Promise<GenerationResult> {
  const updated = { ...currentResult };
  const { input } = currentResult;

  switch (skillName) {
    case 'trendScout':
      updated.trendScout = await runTrendScout(input, settings, signal);
      break;
    case 'platformStrategist':
      updated.platformStrategist = await runPlatformStrategist(
        input,
        currentResult.trendScout,
        settings,
        signal
      );
      break;
    case 'contentArchitect':
      updated.contentArchitect = await runContentArchitect(
        input,
        currentResult.trendScout,
        currentResult.platformStrategist,
        settings,
        signal
      );
      break;
    case 'timingOptimizer':
      updated.timingOptimizer = await runTimingOptimizer(input, settings, signal);
      break;
    case 'engagementPredictor': {
      const content = currentResult.contentArchitect || input.existingContent || input.niche;
      updated.engagementPredictor = await runEngagementPredictor(input, content, settings, signal);
      break;
    }
  }

  updated.n8nWorkflowJson = generateN8nWorkflowJson(updated);
  return updated;
}
