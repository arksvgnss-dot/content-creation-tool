import { AppSettings, GenerateOptions, ProviderAdapter, ProviderId } from '../types/providers';
import { anthropicAdapter } from './anthropic';
import { openaiAdapter } from './openai';
import { geminiAdapter } from './gemini';
import { copilotAdapter } from './copilot';
import { classifyApiError, ProviderErrorDetails } from './base';
import { generateSimulatedResponse } from './simulation';
import { fetchLiveTopicSignals } from '../utils/liveTopicResearch';

export const PROVIDERS_MAP: Record<ProviderId, ProviderAdapter> = {
  gemini: geminiAdapter,
  anthropic: anthropicAdapter,
  openai: openaiAdapter,
  copilot: copilotAdapter,
};

export interface RouterExecutionResult<T> {
  data: T;
  providerUsed: ProviderId;
  usedSimulation?: boolean;
  liveSources?: string[];
  warnings?: string[];
}

function extractQueryFromPrompt(prompt: string): { topic: string; niche: string } {
  const nicheMatch = prompt.match(/Niche:?\s*([^\n\r]+)/i);
  const topicMatch = prompt.match(/(?:Core )?Topic(?:\s*\/\s*(?:Idea|Premise))?:?\s*([^\n\r]+)/i);
  const rawTopic = topicMatch ? topicMatch[1].trim() : '';
  const cleanedTopic =
    /^(?:generate the highest-performing|explore highest-potential|high-converting niche topic)/i.test(rawTopic)
      ? ''
      : rawTopic;
  return {
    topic: cleanedTopic,
    niche: nicheMatch ? nicheMatch[1].trim() : '',
  };
}

async function runZeroKeyEngine<T>(
  options: GenerateOptions<T>,
  settings: AppSettings,
  warnings: string[]
): Promise<RouterExecutionResult<T>> {
  const { topic, niche } = extractQueryFromPrompt(options.prompt);
  const liveSignals =
    settings.enableLiveSearch !== false
      ? await fetchLiveTopicSignals(topic, niche, options.signal)
      : null;

  const liveSources = liveSignals?.sourcesUsed?.length ? liveSignals.sourcesUsed : undefined;
  const simulated = generateSimulatedResponse<T>({
    ...options,
    liveSignals,
  }) as T;

  options.onMeta?.({
    providerUsed: 'simulation',
    usedSimulation: true,
    liveSources,
    warnings: warnings.length > 0 ? warnings : undefined,
  });

  return {
    data: simulated,
    providerUsed: settings.activeProvider || 'gemini',
    usedSimulation: true,
    liveSources,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

/**
 * Executes an AI call with automated multi-provider fallback, 45s timeout,
 * real-time zero-key live grounding fallback, and friendly error classification.
 */
export async function executeWithFallback<T>(
  options: GenerateOptions<T>,
  settings: AppSettings
): Promise<RouterExecutionResult<T>> {
  // If simulation mode is explicitly enabled or requested
  if (settings.simulationMode || options.allowSimulation) {
    return runZeroKeyEngine(options, settings, ['Executed via Interactive Simulation Mode']);
  }

  // Build ordered list of providers: active provider first, then fallback order
  const order: ProviderId[] = [
    settings.activeProvider,
    ...settings.fallbackOrder.filter((id) => id !== settings.activeProvider),
  ];

  // Filter to only enabled providers with configured API keys
  const eligibleProviders = order.filter((id) => {
    const config = settings.providers[id];
    return config && config.enabled && config.apiKey?.trim().length > 0;
  });

  if (eligibleProviders.length === 0) {
    if (settings.simulationMode !== false) {
      return runZeroKeyEngine(options, settings, [
        'No active API key detected — running with Zero-Key Live Web Research',
      ]);
    }

    throw new Error(
      'No AI provider is enabled with a valid API key. Please visit the Settings page to configure at least one provider (Gemini, OpenAI, Claude, or Copilot), or enable Simulation Mode.'
    );
  }

  const failures: ProviderErrorDetails[] = [];
  const warnings: string[] = [];

  for (let i = 0; i < eligibleProviders.length; i++) {
    const providerId = eligibleProviders[i];
    const adapter = PROVIDERS_MAP[providerId];
    const config = settings.providers[providerId];

    // Setup 45s timeout combined with any user cancellation signal
    const timeoutController = new AbortController();
    const timeoutTimer = setTimeout(() => {
      timeoutController.abort(new Error(`Request timed out after 45 seconds on ${adapter.name}.`));
    }, 45000);

    const onUserAbort = () => {
      timeoutController.abort(new Error('Generation cancelled by user.'));
    };

    if (options.signal) {
      if (options.signal.aborted) {
        clearTimeout(timeoutTimer);
        throw new Error('Generation cancelled by user.');
      }
      options.signal.addEventListener('abort', onUserAbort);
    }

    try {
      const data = await adapter.generate(
        {
          ...options,
          useSearch: Boolean(options.useSearch) && settings.enableLiveSearch && config.supportsLiveSearch,
          signal: timeoutController.signal,
        },
        config
      );

      clearTimeout(timeoutTimer);
      if (options.signal) {
        options.signal.removeEventListener('abort', onUserAbort);
      }

      options.onMeta?.({
        providerUsed: providerId,
        usedSimulation: false,
        warnings: warnings.length > 0 ? warnings : undefined,
      });

      return {
        data,
        providerUsed: providerId,
        usedSimulation: false,
        warnings: warnings.length > 0 ? warnings : undefined,
      };
    } catch (err: any) {
      clearTimeout(timeoutTimer);
      if (options.signal) {
        options.signal.removeEventListener('abort', onUserAbort);
      }

      if (options.signal?.aborted) {
        throw new Error('Generation cancelled by user.');
      }

      const classified = classifyApiError(err, adapter.name);
      failures.push(classified);
      warnings.push(`${adapter.name} failed: ${classified.message}`);

      if (i === eligibleProviders.length - 1) {
        break;
      }
    }
  }

  // If all live providers failed, fall back to zero-key live engine and surface warnings
  const failureSummary = failures.map((f) => `${f.provider}: ${f.message}`).join('; ');
  const failureList = failures.map((f) => `• [${f.provider}] ${f.message} (${f.suggestion})`).join('\n');
  try {
    console.warn(`[AI Router] Live providers failed (${failureSummary}). Switching to Zero-Key Live Simulation Engine...`);
    return await runZeroKeyEngine(options, settings, [
      `Live AI provider error (${failureSummary}). Switched to Zero-Key Live Web & Simulation Engine.`,
    ]);
  } catch (simErr) {
    throw new Error(`All enabled AI providers failed:\n${failureList}`);
  }
}
