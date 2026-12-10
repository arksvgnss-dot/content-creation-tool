/**
 * Shared provider utilities, retry logic with exponential backoff + jitter,
 * and friendly error classification.
 */

export interface ProviderErrorDetails {
  provider: string;
  statusCode?: number;
  message: string;
  category: 'auth' | 'quota' | 'network' | 'cors' | 'invalid_response' | 'timeout' | 'cancelled' | 'unknown';
  suggestion: string;
}

/**
 * Categorizes and humanizes errors from AI APIs
 */
export function classifyApiError(err: any, providerName: string): ProviderErrorDetails {
  if (err?.name === 'AbortError' || err?.message?.includes('aborted')) {
    return {
      provider: providerName,
      message: 'Request was cancelled or timed out.',
      category: 'timeout',
      suggestion: 'Try again with a shorter prompt or extend your connection limit.',
    };
  }

  // Only check navigator.onLine in actual browser environments with window
  if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      provider: providerName,
      message: 'You appear to be offline. Check your internet connection.',
      category: 'network',
      suggestion: 'Re-connect to the internet and click retry.',
    };
  }

  const msg = (err?.message || String(err)).toLowerCase();
  const status = err?.status || err?.statusCode;

  if (
    status === 401 ||
    status === 403 ||
    msg.includes('401') ||
    msg.includes('403') ||
    msg.includes('invalid api key') ||
    msg.includes('api key not valid') ||
    msg.includes('api_key_invalid') ||
    msg.includes('unauthorized')
  ) {
    return {
      provider: providerName,
      statusCode: status || 401,
      message: `Invalid or unauthorized API key for ${providerName}.`,
      category: 'auth',
      suggestion: `Please check your API key in Settings > ${providerName}.`,
    };
  }

  if (status === 429 || msg.includes('429') || msg.includes('rate limit') || msg.includes('quota') || msg.includes('resource exhausted')) {
    return {
      provider: providerName,
      statusCode: status || 429,
      message: `Rate limit or quota exceeded for ${providerName}.`,
      category: 'quota',
      suggestion: `Your ${providerName} account is out of credits or hit rate limits. Fallback will try the next provider.`,
    };
  }

  if (msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('cors') || msg.includes('cross-origin')) {
    return {
      provider: providerName,
      message: `Network or browser CORS restriction encountered for ${providerName}.`,
      category: 'cors',
      suggestion: `Ensure your browser allows direct API calls and headers. For Claude, anthropic-dangerous-direct-browser-access is enabled.`,
    };
  }

  if (msg.includes('no longer available') || msg.includes('deprecated') || msg.includes('model not found')) {
    return {
      provider: providerName,
      statusCode: status || 404,
      message: err?.message || `The selected model for ${providerName} is deprecated or unavailable.`,
      category: 'unknown',
      suggestion: `Please go to Settings > ${providerName} and choose the latest recommended model.`,
    };
  }

  return {
    provider: providerName,
    statusCode: status,
    message: err?.message || 'Unexpected API failure.',
    category: 'unknown',
    suggestion: 'Check your API parameters or try another provider in Settings.',
  };
}

/**
 * Delay with jitter
 */
export function sleep(ms: number): Promise<void> {
  const jitter = Math.random() * 200;
  return new Promise((resolve) => setTimeout(resolve, ms + jitter));
}

/**
 * Executes an async task with retry and exponential backoff
 */
export async function withExponentialBackoff<T>(
  task: () => Promise<T>,
  options: {
    maxAttempts?: number;
    initialDelayMs?: number;
    shouldRetry?: (error: any) => boolean;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const { maxAttempts = 3, initialDelayMs = 800, shouldRetry } = options;
  let attempt = 0;
  let delay = initialDelayMs;

  while (attempt < maxAttempts) {
    if (options.signal?.aborted) {
      throw new Error('Operation was cancelled.');
    }

    try {
      attempt++;
      return await task();
    } catch (err: any) {
      if (options.signal?.aborted) {
        throw new Error('Operation was cancelled.');
      }

      // If deterministic client/auth/model error (400, 401, 403, 404), don't retry unnecessarily
      const isNonRetryableClientError =
        err?.status === 400 || err?.status === 401 || err?.status === 403 || err?.status === 404;
      if (isNonRetryableClientError) {
        throw err;
      }

      const canRetry = shouldRetry ? shouldRetry(err) : true;
      if (attempt >= maxAttempts || !canRetry) {
        throw err;
      }

      await sleep(delay);
      delay *= 2;
    }
  }

  throw new Error('All retry attempts exhausted.');
}
