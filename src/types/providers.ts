import { ZodSchema } from 'zod';

export type ProviderId = 'anthropic' | 'openai' | 'gemini' | 'copilot';

export const ALL_PROVIDER_IDS: ProviderId[] = ['gemini', 'openai', 'anthropic', 'copilot'];

export interface ProviderModelOption {
  label: string;
  value: string;
}

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  enabled: boolean;
  apiKey: string; // Plaintext when in-memory, encrypted when in localStorage
  model: string;
  customModel?: string;
  endpoint?: string; // Optional custom endpoint for Azure / Copilot / GitHub Models
  supportsLiveSearch: boolean;
}

export interface AppSettings {
  activeProvider: ProviderId;
  fallbackOrder: ProviderId[];
  enableLiveSearch: boolean;
  simulationMode?: boolean;
  providers: Record<ProviderId, ProviderConfig>;
}

export interface RouterMeta {
  providerUsed: ProviderId | 'simulation';
  usedSimulation: boolean;
  liveSources?: string[];
  warnings?: string[];
}

export interface GenerateOptions<T = any> {
  system: string;
  prompt: string;
  schema: ZodSchema<T>;
  useSearch?: boolean;
  signal?: AbortSignal;
  allowSimulation?: boolean;
  onMeta?: (meta: RouterMeta) => void;
}

export interface ProviderAdapter {
  id: ProviderId;
  name: string;
  generate<T>(options: GenerateOptions<T>, config: ProviderConfig): Promise<T>;
  testConnection(config: ProviderConfig): Promise<{ success: boolean; message: string }>;
}
