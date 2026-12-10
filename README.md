# Content Creation Tool ⚡

An autonomous, multi-agent AI web application that helps creators and marketers decide **WHAT** to post, **HOW** to make it, **WHERE** to post it, and **WHEN** to post it, then rates the content and predicts engagement across 7 platforms: **Instagram, LinkedIn, YouTube, X (Twitter), TikTok, Facebook, and Threads**.

---

## 🌟 Features & Highlights

- **5 Specialized AI Skills in `/src/skills`:**
  1. `trendScout`: Surfaces viral formats, topics, hashtags, and sound aesthetics (supports live search grounding).
  2. `platformStrategist` (WHERE): Evaluates and ranks chosen platforms with conversion fit scores (0-100), key growth tactics, and format recommendations.
  3. `contentArchitect` (WHAT + HOW): Constructs high-retention hooks (first 3s / first line), A/B variations, full production scripts, scene-by-scene video storyboards (durations, visuals, text, music cues, editing tips), captions, and CTAs in 20+ languages.
  4. `timingOptimizer` (WHEN): Converts peak publishing windows to your local timezone (auto-detected via `Intl.DateTimeFormat`) and cross-references audience target regions with a weekly heatmap.
  5. `engagementPredictor` (RATE + PREDICT): Grades content 0-100 across 6 sub-scores, estimates reach tiers, provides expected engagement rate ranges, and pinpoints top 3 improvements with a 1-click **"Regenerate with improvements"** action.
- **Orchestrator Pipeline:** Runs `trendScout` first, feeds output into `platformStrategist`, `contentArchitect`, and `timingOptimizer` in parallel (`Promise.allSettled`), then runs `engagementPredictor` on the synthesized blueprint.
- **Rate My Existing Content Mode:** Paste an existing draft to skip generation and immediately grade hooks, retention, and receive tactical revisions.
- **Dark / Light Mode:** Mandatory sun/moon toggle on every page. Adapts all Ant Design components using `ConfigProvider` theme tokens and respects system preferences (`prefers-color-scheme`).
- **Bring-Your-Own-Key (BYOK) Privacy Architecture:** No backend server or proxy. API requests are dispatched directly from your browser to Google Gemini, Anthropic Claude, or OpenAI. Keys are encrypted with **Web Crypto AES-GCM** before saving in browser `localStorage`.
- **Automated Fallback & Exponential Backoff:** Automatically cascades to alternative enabled providers on 429 quota exhaustion or transient server errors, with a 45s timeout and cancellation support.
- **Multi-Format Export:** 1-click Markdown download (`.md`), copy-all to clipboard, and print-optimized PDF export via `@media print` stylesheet.
- **Local Campaign History:** Stored locally in IndexedDB (`idb-keyval`) with real-time search and platform filtering.

---

## 🛠️ Tech Stack

- **Framework:** React 18 + Vite + TypeScript
- **UI Components:** Ant Design (`antd` v5) + `@ant-design/icons`
- **Animations:** Framer Motion
- **Navigation:** React Router v6
- **Schema Validation:** Zod
- **Date & Timezone:** Dayjs (`dayjs/plugin/utc`, `dayjs/plugin/timezone`)
- **Storage:** Web Crypto API + `localStorage` + IndexedDB (`idb-keyval`)
- **Testing:** Vitest

---

## 🚀 Quickstart & Setup

### Prerequisites
- Node.js `v18+` or `v20+` (tested on Node v22)
- npm `v9+`

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

### Run Unit Tests

```bash
npm test
```

---

## 🔑 Setting Up AI Provider API Keys

When you first open the app, navigate to the **Settings** page:
1. **Google Gemini:** Enter your API key from [Google AI Studio](https://aistudio.google.com/). Default model: `gemini-2.0-flash`.
2. **OpenAI:** Enter your API key from [OpenAI Platform](https://platform.openai.com/). Default model: `gpt-4o` or `gpt-4o-mini`.
3. **Anthropic Claude:** Enter your API key from [Anthropic Console](https://console.anthropic.com/). Claude direct browser calls are enabled via `anthropic-dangerous-direct-browser-access: true`.
4. Click **"Test Connection"** on any provider to verify connectivity.
5. Select your **Primary Active Provider** and reorder the **Fallback Sequence** as desired.

---

## 🧩 How to Add a New AI Skill

All skills reside in `src/skills/` and adhere to a clean 3-part structure:
1. **System Prompt**
2. **Zod Output Schema**
3. **`run()` function**

### Example: Adding a `competitorAnalyzer` skill

```typescript
// 1. In src/skills/competitorAnalyzer.ts
import { z } from 'zod';
import { ContentFormData } from '../types';
import { AppSettings } from '../types/providers';
import { executeWithFallback } from '../providers/router';

// A. Zod Schema
export const CompetitorAnalyzerOutputSchema = z.object({
  topCompetitorAngles: z.array(z.string()),
  unexploitedContentGaps: z.array(z.string()),
  differentiationHook: z.string(),
});
export type CompetitorAnalyzerOutput = z.infer<typeof CompetitorAnalyzerOutputSchema>;

// B. System Prompt
export const SYSTEM_PROMPT = `You are CompetitorAnalyzer. Identify saturated versus unexploited angles. Respond strictly in JSON matching the schema.`;

// C. Run Function
export async function runCompetitorAnalyzer(
  input: ContentFormData,
  settings: AppSettings,
  signal?: AbortSignal
): Promise<CompetitorAnalyzerOutput> {
  const result = await executeWithFallback(
    {
      system: SYSTEM_PROMPT,
      prompt: `Analyze niche: ${input.niche}`,
      schema: CompetitorAnalyzerOutputSchema,
      signal,
    },
    settings
  );
  return result.data;
}
```

Then hook it into `src/agent/orchestrator.ts` and export it in `src/skills/index.ts`.

---

## 🔌 How to Add a New Provider Adapter

All AI providers implement the `ProviderAdapter` interface in `src/types/providers.ts`:

```typescript
export interface ProviderAdapter {
  id: ProviderId;
  name: string;
  generate<T>(options: GenerateOptions<T>, config: ProviderConfig): Promise<T>;
  testConnection(config: ProviderConfig): Promise<{ success: boolean; message: string }>;
}
```

To add a new provider (e.g., DeepSeek, Mistral, Groq):
1. Create `src/providers/<providerName>.ts`.
2. Implement `generate` and `testConnection`. Use `parseAndValidateJson(raw, schema)` from `src/utils/jsonRepair.ts` to automatically strip code fences, repair minor syntax errors, and validate with Zod.
3. Register the adapter in `src/providers/router.ts` in `PROVIDERS_MAP`.

---

## 🔒 Security & Privacy

- **No Remote Servers:** The app is 100% client-side. There is no tracking server or intermediary proxy.
- **Web Crypto AES-GCM:** API keys are never stored in raw plaintext in `localStorage`. Before persistence, they are encrypted with a device-derived 256-bit key using the native Web Cryptography API (`crypto.subtle.encrypt`).
- **One-Click Purge:** The "Clear all keys and data" button in Settings immediately purges all keys, device seeds, and IndexedDB history.

---

## 📄 License

MIT License. Built for creators, marketers, and growth teams.
