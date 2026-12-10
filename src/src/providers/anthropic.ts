import { GenerateOptions, ProviderAdapter, ProviderConfig } from '../types/providers';
import { parseAndValidateJson } from '../utils/jsonRepair';
import { withExponentialBackoff } from './base';

export const anthropicAdapter: ProviderAdapter = {
  id: 'anthropic',
  name: 'Anthropic Claude',

  async generate<T>(options: GenerateOptions<T>, config: ProviderConfig): Promise<T> {
    const { system, prompt, schema, useSearch, signal } = options;
    let model = config.customModel?.trim() || config.model || 'claude-sonnet-5-5';
    if (model === 'claude-3-sonnet-20240229' || model === 'claude-2.1') {
      model = 'claude-sonnet-5-5';
    }

    const executeCall = async (userPromptText: string): Promise<string> => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey.trim(),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      };

      const systemPrompt = `${system}\n\nIMPORTANT: You must respond ONLY with a raw, valid JSON object that matches the required schema. No conversational chatter, no explanations outside JSON.`;

      const bodyPayload: any = {
        model,
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPromptText }],
      };

      if (useSearch) {
        bodyPayload.tools = [
          {
            type: 'web_search_20250305',
            name: 'web_search',
          },
        ];
      }

      const response = await fetch('https://api.anthropic.com/v1/messages', {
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
      // Concatenate all text blocks
      const textBlocks = (data.content || [])
        .filter((block: any) => block.type === 'text')
        .map((block: any) => block.text)
        .join('\n');

      return textBlocks;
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
    const retryPrompt = `${prompt}\n\n[ATTENTION: The previous response failed schema validation: ${validation.error}. Return strictly valid JSON with no markdown fences.]`;
    const retryOutput = await withExponentialBackoff(
      () => executeCall(retryPrompt),
      { signal }
    );

    const retryValidation = parseAndValidateJson(retryOutput, schema);
    if (retryValidation.success && retryValidation.data) {
      return retryValidation.data;
    }

    throw new Error(
      `Failed to parse valid JSON from Claude: ${retryValidation.error || 'Schema validation failed'}`
    );
  },

  async testConnection(config: ProviderConfig): Promise<{ success: boolean; message: string }> {
    if (!config.apiKey?.trim()) {
      return { success: false, message: 'API key is required.' };
    }

    let model = config.customModel?.trim() || config.model || 'claude-sonnet-5-5';
    if (model === 'claude-3-sonnet-20240229' || model === 'claude-2.1') {
      model = 'claude-sonnet-5-5';
    }

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey.trim(),
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model,
          max_tokens: 5,
          messages: [{ role: 'user', content: 'ping' }],
        }),
      });

      if (response.ok) {
        return { success: true, message: `Connected successfully to Anthropic Claude (${model})!` };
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
