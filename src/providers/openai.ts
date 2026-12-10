import { GenerateOptions, ProviderAdapter, ProviderConfig } from '../types/providers';
import { parseAndValidateJson } from '../utils/jsonRepair';
import { withExponentialBackoff } from './base';

export const openaiAdapter: ProviderAdapter = {
  id: 'openai',
  name: 'OpenAI',

  async generate<T>(options: GenerateOptions<T>, config: ProviderConfig): Promise<T> {
    const { system, prompt, schema, useSearch, signal } = options;
    let model = config.customModel?.trim() || config.model || 'gpt-6.1-sol';
    if (model === 'gpt-3.5-turbo' || model === 'gpt-4') {
      model = 'gpt-6.1-sol';
    }

    const executeCall = async (userPromptText: string): Promise<string> => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey.trim()}`,
      };

      const systemPrompt = `${system}\n\nIMPORTANT: You must output ONLY a valid JSON object matching the requested schema.`;

      const bodyPayload: any = {
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPromptText },
        ],
        response_format: { type: 'json_object' },
      };

      // If live web search requested and supported
      if (useSearch) {
        bodyPayload.tools = [
          {
            type: 'function',
            function: {
              name: 'web_search',
              description: 'Search the live web for trending topics and social media signals',
              parameters: {
                type: 'object',
                properties: {
                  query: { type: 'string', description: 'The search query' },
                },
                required: ['query'],
              },
            },
          },
        ];
      }

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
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
      const rawContent = data.choices?.[0]?.message?.content || '';
      return rawContent;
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
    const retryPrompt = `${prompt}\n\n[ATTENTION: The previous response failed schema validation: ${validation.error}. Return strictly valid JSON matching the schema, with no markdown fences.]`;
    const retryOutput = await withExponentialBackoff(
      () => executeCall(retryPrompt),
      { signal }
    );

    const retryValidation = parseAndValidateJson(retryOutput, schema);
    if (retryValidation.success && retryValidation.data) {
      return retryValidation.data;
    }

    throw new Error(
      `Failed to parse valid JSON from OpenAI: ${retryValidation.error || 'Schema validation failed'}`
    );
  },

  async testConnection(config: ProviderConfig): Promise<{ success: boolean; message: string }> {
    if (!config.apiKey?.trim()) {
      return { success: false, message: 'API key is required.' };
    }

    let model = config.customModel?.trim() || config.model || 'gpt-6.1-sol';
    if (model === 'gpt-3.5-turbo' || model === 'gpt-4') {
      model = 'gpt-6.1-sol';
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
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
        return { success: true, message: `Connected successfully to OpenAI (${model})!` };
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
