import { GenerateOptions, ProviderAdapter, ProviderConfig } from '../types/providers';
import { parseAndValidateJson } from '../utils/jsonRepair';
import { withExponentialBackoff } from './base';

function resolveGeminiModel(config: ProviderConfig): string {
  const raw = config.customModel?.trim() || config.model || 'gemini-2.5-flash';
  if (
    raw === 'gemini-2.0-flash' ||
    raw === 'gemini-1.5-flash' ||
    raw === 'gemini-1.5-pro' ||
    raw.startsWith('gemini-3') ||
    raw.startsWith('gemini-4')
  ) {
    return 'gemini-2.5-flash';
  }
  return raw;
}

export const geminiAdapter: ProviderAdapter = {
  id: 'gemini',
  name: 'Google Gemini',

  async generate<T>(options: GenerateOptions<T>, config: ProviderConfig): Promise<T> {
    const { system, prompt, schema, useSearch, signal } = options;
    const model = resolveGeminiModel(config);

    const executeCall = async (
      userPromptText: string,
      currentModel: string = model,
      withSearchTool: boolean = Boolean(useSearch)
    ): Promise<string> => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        currentModel
      )}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;

      const systemPrompt = `${system}\n\nIMPORTANT: Return ONLY a valid JSON object matching the requested schema. No code fences, no markdown commentary.`;

      const generationConfig: Record<string, any> = {
        temperature: 0.7,
      };

      // Gemini rejects combining googleSearch grounding with responseMimeType: 'application/json' (HTTP 400)
      if (!withSearchTool) {
        generationConfig.responseMimeType = 'application/json';
      }

      const bodyPayload: any = {
        contents: [
          {
            role: 'user',
            parts: [{ text: userPromptText }],
          },
        ],
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        generationConfig,
      };

      if (withSearchTool) {
        bodyPayload.tools = [{ googleSearch: {} }];
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bodyPayload),
        signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const rawMessage = errorData?.error?.message || `HTTP ${response.status}: ${response.statusText}`;

        // If search grounding triggered a 400 error on this key/model, retry cleanly without tools
        if (response.status === 400 && withSearchTool) {
          console.warn(`[Gemini Adapter] Search grounding failed (${rawMessage}). Retrying as standard JSON generation...`);
          return await executeCall(userPromptText, currentModel, false);
        }

        // Dynamic auto-recovery if model was retired by Google or suggested replacement
        const isModelIssue = /not found|no longer|deprecated|retired|not supported/i.test(rawMessage);
        if (isModelIssue) {
          const match =
            rawMessage.match(/models\/([a-zA-Z0-9._-]+)\s+for the latest/i) ||
            rawMessage.match(/use\s+models\/([a-zA-Z0-9._-]+)/i);

          if (match && match[1] && match[1] !== currentModel && match[1] !== 'gemini-2.0-flash') {
            const updatedModel = match[1];
            console.warn(`[Gemini Adapter] Model ${currentModel} is retired or redirected. Auto-migrating request to ${updatedModel}...`);
            return await executeCall(userPromptText, updatedModel, withSearchTool);
          }

          if (currentModel !== 'gemini-2.5-flash') {
            console.warn(`[Gemini Adapter] Model ${currentModel} unavailable (${rawMessage}). Falling back to gemini-2.5-flash...`);
            return await executeCall(userPromptText, 'gemini-2.5-flash', withSearchTool);
          }
        }

        const err: any = new Error(rawMessage);
        err.status = response.status;
        throw err;
      }

      const data = await response.json();
      const candidateText =
        data.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') || '';

      return candidateText;
    };

    const rawOutput = await withExponentialBackoff(
      () => executeCall(prompt),
      { signal }
    );

    const validation = parseAndValidateJson(rawOutput, schema);
    if (validation.success && validation.data) {
      return validation.data;
    }

    // Schema retry once (always use strict JSON mode without search tool)
    const retryPrompt = `${prompt}\n\n[ATTENTION: The previous response had schema validation errors: ${validation.error}. Return ONLY the strictly valid JSON object matching the required schema.]`;
    const retryOutput = await withExponentialBackoff(
      () => executeCall(retryPrompt, model, false),
      { signal }
    );

    const retryValidation = parseAndValidateJson(retryOutput, schema);
    if (retryValidation.success && retryValidation.data) {
      return retryValidation.data;
    }

    throw new Error(
      `Failed to parse valid JSON from Gemini: ${retryValidation.error || 'Schema validation failed'}`
    );
  },

  async testConnection(config: ProviderConfig): Promise<{ success: boolean; message: string }> {
    if (!config.apiKey?.trim()) {
      return { success: false, message: 'API key is required.' };
    }

    const model = resolveGeminiModel(config);

    const testWithModel = async (targetModel: string): Promise<{ success: boolean; message: string }> => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        targetModel
      )}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'ping' }] }],
            generationConfig: {
              maxOutputTokens: 5,
            },
          }),
        });

        if (response.ok) {
          return { success: true, message: `Connected successfully to Google Gemini (${targetModel})!` };
        }

        const errData = await response.json().catch(() => ({}));
        const rawMessage = errData?.error?.message || `HTTP ${response.status}: ${response.statusText}`;

        const isModelIssue = /not found|no longer|deprecated|retired|not supported/i.test(rawMessage);
        if (isModelIssue) {
          const match =
            rawMessage.match(/models\/([a-zA-Z0-9._-]+)\s+for the latest/i) ||
            rawMessage.match(/use\s+models\/([a-zA-Z0-9._-]+)/i);

          if (match && match[1] && match[1] !== targetModel && match[1] !== 'gemini-2.0-flash') {
            return await testWithModel(match[1]);
          }
          if (targetModel !== 'gemini-2.5-flash') {
            return await testWithModel('gemini-2.5-flash');
          }
        }

        return {
          success: false,
          message: rawMessage,
        };
      } catch (err: any) {
        return { success: false, message: err.message || 'Connection failed' };
      }
    };

    return await testWithModel(model);
  },
};
