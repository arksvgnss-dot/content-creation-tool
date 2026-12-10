import { GenerateOptions, ProviderAdapter, ProviderConfig } from '../types/providers';
import { parseAndValidateJson } from '../utils/jsonRepair';
import { withExponentialBackoff } from './base';

const DEFAULT_META_ENDPOINT = 'https://api.llama.com/compat/v1/chat/completions';
const DEFAULT_META_MODEL = 'Llama-4-Maverick-17B-128E-Instruct-FP8';

export const metaAdapter: ProviderAdapter = {
  id: 'meta',
  name: 'Meta AI (Llama)',

  async generate<T>(options: GenerateOptions<T>, config: ProviderConfig): Promise<T> {
    const { system, prompt, schema, signal } = options;
    const model = config.customModel?.trim() || config.model || DEFAULT_META_MODEL;
    const endpoint = config.endpoint?.trim() || DEFAULT_META_ENDPOINT;

    const executeCall = async (userPromptText: string): Promise<string> => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey.trim()}`,
      };

      const systemPrompt = `${system}\n\nIMPORTANT: You must output ONLY a valid JSON object matching the requested schema. No code fences, no extra text.`;

      const bodyPayload: Record<string, any> = {
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPromptText },
        ],
        response_format: { type: 'json_object' },
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(bodyPayload),
        signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData?.error?.message || `HTTP ${response.status}: ${response.statusText}`;
        const err: any = new Error(message);
        err.status = response.status;
        throw err;
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || '';
    };

    const rawOutput = await withExponentialBackoff(
      () => executeCall(prompt),
      { signal }
    );

    const validation = parseAndValidateJson(rawOutput, schema);
    if (validation.success && validation.data) {
      return validation.data;
    }

    // Schema retry once
    const retryPrompt = `${prompt}\n\n[ATTENTION: The previous JSON output failed validation: ${validation.error}. Please return strictly valid JSON matching the schema, with no markdown wrappers.]`;
    const retryOutput = await withExponentialBackoff(
      () => executeCall(retryPrompt),
      { signal }
    );

    const retryValidation = parseAndValidateJson(retryOutput, schema);
    if (retryValidation.success && retryValidation.data) {
      return retryValidation.data;
    }

    throw new Error(
      `Failed to parse valid JSON from Meta AI: ${retryValidation.error || 'Schema validation failed'}`
    );
  },

  async testConnection(config: ProviderConfig): Promise<{ success: boolean; message: string }> {
    if (!config.apiKey?.trim()) {
      return { success: false, message: 'API key is required.' };
    }

    const model = config.customModel?.trim() || config.model || DEFAULT_META_MODEL;
    const endpoint = config.endpoint?.trim() || DEFAULT_META_ENDPOINT;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: 'ping' }],
          max_tokens: 5,
        }),
      });

      if (response.ok) {
        return { success: true, message: `Connected successfully to Meta AI (${model})!` };
      }

      const errData = await response.json().catch(() => ({}));
      return {
        success: false,
        message: errData?.error?.message || `HTTP ${response.status}: ${response.statusText}`,
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Connection failed' };
    }
  },
};
