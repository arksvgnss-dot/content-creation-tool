import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AppSettings, ProviderConfig, ProviderId, ALL_PROVIDER_IDS } from '../types/providers';
import { encryptApiKey, decryptApiKey, purgeCryptoStorage } from '../utils/crypto';
import { PROVIDERS_MAP } from '../providers/router';

interface SettingsContextType {
  settings: AppSettings;
  isLoaded: boolean;
  updateProviderConfig: (id: ProviderId, partial: Partial<ProviderConfig>) => void;
  setActiveProvider: (id: ProviderId) => void;
  toggleProviderEnabled: (id: ProviderId) => void;
  setFallbackOrder: (order: ProviderId[]) => void;
  setEnableLiveSearch: (enabled: boolean) => void;
  setSimulationMode: (enabled: boolean) => void;
  testProviderConnection: (id: ProviderId) => Promise<{ success: boolean; message: string }>;
  clearAllKeysAndData: () => Promise<void>;
  hasConfiguredProvider: boolean;
}

const SETTINGS_STORAGE_KEY = 'cct_settings_config_v1';

const DEFAULT_SETTINGS: AppSettings = {
  activeProvider: 'gemini',
  fallbackOrder: ['gemini', 'openai', 'anthropic', 'meta'],
  enableLiveSearch: true,
  simulationMode: false,
  providers: {
    gemini: {
      id: 'gemini',
      name: 'Google Gemini',
      enabled: true,
      apiKey: '',
      model: 'gemini-2.5-flash',
      customModel: '',
      supportsLiveSearch: true,
    },
    openai: {
      id: 'openai',
      name: 'OpenAI',
      enabled: false,
      apiKey: '',
      model: 'gpt-6.1-sol',
      customModel: '',
      supportsLiveSearch: true,
    },
    anthropic: {
      id: 'anthropic',
      name: 'Anthropic Claude',
      enabled: false,
      apiKey: '',
      model: 'claude-sonnet-5-5',
      customModel: '',
      supportsLiveSearch: true,
    },
    meta: {
      id: 'meta',
      name: 'Meta AI (Llama)',
      enabled: false,
      apiKey: '',
      model: 'Llama-4-Maverick-17B-128E-Instruct-FP8',
      customModel: '',
      endpoint: 'https://api.llama.com/compat/v1/chat/completions',
      supportsLiveSearch: false,
    },
  },
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Load and decrypt settings from localStorage on initial mount
  useEffect(() => {
    async function loadSettings() {
      try {
        const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          const decryptedProviders = { ...DEFAULT_SETTINGS.providers };

          for (const key of ALL_PROVIDER_IDS) {
            if (parsed.providers?.[key]) {
              const encryptedKey = parsed.providers[key].apiKey || '';
              const plainKey = await decryptApiKey(encryptedKey);
              let loadedModel = parsed.providers[key].model;

              // Automatic upgrade if loaded model is obsolete/retired
              if (
                key === 'gemini' &&
                (!loadedModel ||
                  loadedModel === 'gemini-2.0-flash' ||
                  loadedModel === 'gemini-1.5-flash' ||
                  loadedModel === 'gemini-1.5-pro' ||
                  loadedModel === 'gemini-3.8-flash')
              ) {
                loadedModel = 'gemini-2.5-flash';
              }
              if (
                key === 'openai' &&
                (!loadedModel || loadedModel === 'gpt-4' || loadedModel === 'gpt-3.5-turbo')
              ) {
                loadedModel = 'gpt-6.1-sol';
              }
              if (
                key === 'anthropic' &&
                (!loadedModel ||
                  loadedModel === 'claude-3-sonnet-20240229' ||
                  loadedModel === 'claude-2.1')
              ) {
                loadedModel = 'claude-sonnet-5-5';
              }

              let customModel = parsed.providers[key].customModel || '';
              if (customModel.trim() === 'gemini-2.0-flash') {
                customModel = 'gemini-2.5-flash';
              }

              decryptedProviders[key] = {
                ...DEFAULT_SETTINGS.providers[key],
                ...parsed.providers[key],
                model: loadedModel,
                customModel,
                apiKey: plainKey,
              };
            } else {
              decryptedProviders[key] = { ...DEFAULT_SETTINGS.providers[key] };
            }
          }

          // Ensure all current providers are present and filter out retired keys (e.g. legacy copilot)
          const rawStoredFallback: string[] = Array.isArray(parsed.fallbackOrder)
            ? parsed.fallbackOrder
            : DEFAULT_SETTINGS.fallbackOrder;
          const completeFallback: ProviderId[] = rawStoredFallback.filter((pid): pid is ProviderId =>
            ALL_PROVIDER_IDS.includes(pid as ProviderId)
          );
          for (const pid of ALL_PROVIDER_IDS) {
            if (!completeFallback.includes(pid)) {
              completeFallback.push(pid);
            }
          }

          // Ensure active provider is valid and automatically point to an enabled provider
          let finalActive: ProviderId = ALL_PROVIDER_IDS.includes(parsed.activeProvider)
            ? parsed.activeProvider
            : DEFAULT_SETTINGS.activeProvider;
          if (!decryptedProviders[finalActive]?.enabled) {
            const firstEnabled = completeFallback.find((pid) => decryptedProviders[pid]?.enabled);
            if (firstEnabled) {
              finalActive = firstEnabled;
            }
          }

          setSettings({
            activeProvider: finalActive,
            fallbackOrder: completeFallback,
            enableLiveSearch: parsed.enableLiveSearch ?? DEFAULT_SETTINGS.enableLiveSearch,
            simulationMode: parsed.simulationMode ?? DEFAULT_SETTINGS.simulationMode,
            providers: decryptedProviders,
          });
        }
      } catch (err) {
        console.error('Failed to load settings from storage:', err);
      } finally {
        setIsLoaded(true);
      }
    }

    loadSettings();
  }, []);

  // Encrypt and persist settings whenever they change
  const persistSettings = useCallback(async (currentSettings: AppSettings) => {
    try {
      const encryptedProviders: Record<string, any> = {};

      for (const key of ALL_PROVIDER_IDS) {
        const config = currentSettings.providers[key] || DEFAULT_SETTINGS.providers[key];
        const encryptedKey = await encryptApiKey(config.apiKey || '');
        encryptedProviders[key] = {
          ...config,
          apiKey: encryptedKey,
        };
      }

      const toSave = {
        activeProvider: currentSettings.activeProvider,
        fallbackOrder: currentSettings.fallbackOrder,
        enableLiveSearch: currentSettings.enableLiveSearch,
        simulationMode: currentSettings.simulationMode,
        providers: encryptedProviders,
      };

      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(toSave));
    } catch (err) {
      console.error('Failed to save settings:', err);
    }
  }, []);

  const updateProviderConfig = useCallback(
    (id: ProviderId, partial: Partial<ProviderConfig>) => {
      setSettings((prev) => {
        const currentProvider = prev.providers[id] || DEFAULT_SETTINGS.providers[id];
        const newProvider = { ...currentProvider, ...partial };
        const updatedProviders = {
          ...prev.providers,
          [id]: newProvider,
        };

        let nextActive = prev.activeProvider;
        if (partial.enabled === false && prev.activeProvider === id) {
          const next = prev.fallbackOrder.find((pid) => pid !== id && updatedProviders[pid]?.enabled);
          if (next) {
            nextActive = next;
          }
        } else if (partial.enabled === true && !prev.providers[prev.activeProvider]?.enabled) {
          nextActive = id;
        }

        const updated: AppSettings = {
          ...prev,
          activeProvider: nextActive,
          providers: updatedProviders,
        };
        persistSettings(updated);
        return updated;
      });
    },
    [persistSettings]
  );

  // When setting the active provider, automatically ensure it is enabled so it never shows "(Disabled)"!
  const setActiveProvider = useCallback(
    (id: ProviderId) => {
      setSettings((prev) => {
        const updated: AppSettings = {
          ...prev,
          activeProvider: id,
          providers: {
            ...prev.providers,
            [id]: {
              ...prev.providers[id],
              enabled: true,
            },
          },
        };
        persistSettings(updated);
        return updated;
      });
    },
    [persistSettings]
  );

  const toggleProviderEnabled = useCallback(
    (id: ProviderId) => {
      setSettings((prev) => {
        const currentlyEnabled = prev.providers[id]?.enabled ?? false;
        const newEnabled = !currentlyEnabled;
        const updatedProviders = {
          ...prev.providers,
          [id]: {
            ...prev.providers[id],
            enabled: newEnabled,
          },
        };

        let nextActive = prev.activeProvider;
        if (!newEnabled && prev.activeProvider === id) {
          const next = prev.fallbackOrder.find((pid) => pid !== id && updatedProviders[pid]?.enabled);
          if (next) {
            nextActive = next;
          }
        } else if (newEnabled && !prev.providers[prev.activeProvider]?.enabled) {
          nextActive = id;
        }

        const updated: AppSettings = {
          ...prev,
          activeProvider: nextActive,
          providers: updatedProviders,
        };
        persistSettings(updated);
        return updated;
      });
    },
    [persistSettings]
  );

  const setFallbackOrder = useCallback(
    (order: ProviderId[]) => {
      setSettings((prev) => {
        const updated = { ...prev, fallbackOrder: order };
        persistSettings(updated);
        return updated;
      });
    },
    [persistSettings]
  );

  const setEnableLiveSearch = useCallback(
    (enabled: boolean) => {
      setSettings((prev) => {
        const updated = { ...prev, enableLiveSearch: enabled };
        persistSettings(updated);
        return updated;
      });
    },
    [persistSettings]
  );

  const setSimulationMode = useCallback(
    (enabled: boolean) => {
      setSettings((prev) => {
        const updated = { ...prev, simulationMode: enabled };
        persistSettings(updated);
        return updated;
      });
    },
    [persistSettings]
  );

  const testProviderConnection = useCallback(
    async (id: ProviderId): Promise<{ success: boolean; message: string }> => {
      const adapter = PROVIDERS_MAP[id];
      const config = settings.providers[id];
      if (!adapter) {
        return { success: false, message: 'Unknown provider adapter.' };
      }
      return await adapter.testConnection(config);
    },
    [settings]
  );

  const clearAllKeysAndData = useCallback(async () => {
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    purgeCryptoStorage();
    setSettings(DEFAULT_SETTINGS);
  }, []);

  // Check if at least one provider is enabled with an entered API key
  const hasConfiguredProvider = Object.values(settings.providers).some(
    (p) => p.enabled && p.apiKey && p.apiKey.trim().length > 0
  );

  return (
    <SettingsContext.Provider
      value={{
        settings,
        isLoaded,
        updateProviderConfig,
        setActiveProvider,
        toggleProviderEnabled,
        setFallbackOrder,
        setEnableLiveSearch,
        setSimulationMode,
        testProviderConnection,
        clearAllKeysAndData,
        hasConfiguredProvider,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings(): SettingsContextType {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
