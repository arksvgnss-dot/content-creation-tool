export interface LiveArticleHit {
  title: string;
  snippet: string;
  source: 'Google News' | 'Wikipedia' | 'Hacker News';
  publisher?: string;
  pubDate?: string;
  points?: number;
  comments?: number;
  url?: string;
}

export interface LiveTopicSignals {
  query: string;
  sourcesUsed: string[];
  articles: LiveArticleHit[];
  keyConcepts: string[];
  summarySnippet: string;
  hashtags: string[];
  fetchedAt: string;
}

interface CacheEntry {
  expiresAt: number;
  data: LiveTopicSignals;
}

const LIVE_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 120_000;

const GENERIC_QUERY_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'about', 'that', 'this',
  'how', 'why', 'what', 'when', 'where', 'who', 'best', 'top', 'tips',
  'guide', 'review', 'news', 'update', 'updates', 'latest', 'leak', 'leaks',
  'leaked', 'rumor', 'rumors', 'industry', 'strategy', 'marketing', 'content',
  'video', 'post', 'posts', '2025', '2026', '2027',
]);

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function toHashtag(phrase: string): string | null {
  const cleaned = phrase
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');

  if (cleaned.length < 3 || cleaned.length > 28) return null;
  return `#${cleaned}`;
}

function extractCoreTerms(text: string): string[] {
  return text
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 3 && !GENERIC_QUERY_WORDS.has(w));
}

function combineSignals(
  timeoutMs: number,
  externalSignal?: AbortSignal
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort);
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    },
  };
}

async function queryLocalLiveNewsEndpoint(
  rawQuery: string,
  signal: AbortSignal
): Promise<LiveArticleHit[]> {
  // Only call relative Vite proxy when running inside an HTTP browser session
  if (typeof window === 'undefined' || !window.location?.origin?.startsWith('http')) {
    return [];
  }

  try {
    const res = await fetch(`/api/live-search?q=${encodeURIComponent(rawQuery)}`, { signal });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data?.articles)) return [];
    return data.articles
      .filter((a: any) => a?.title)
      .slice(0, 5)
      .map((a: any) => ({
        title: String(a.title).trim(),
        snippet: String(a.snippet || '').trim(),
        publisher: a.publisher ? String(a.publisher).trim() : undefined,
        pubDate: a.pubDate ? String(a.pubDate).trim() : undefined,
        source: 'Google News' as const,
        url: a.url ? String(a.url) : undefined,
      }));
  } catch {
    return [];
  }
}

async function queryWikipediaWithFallback(
  rawQuery: string,
  coreTerms: string[],
  signal: AbortSignal
): Promise<LiveArticleHit[]> {
  const runWikiSearch = async (q: string) => {
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      q
    )}&utf8=&format=json&origin=*&srlimit=3`;
    const res = await fetch(url, { signal });
    if (!res.ok) return { hits: [], suggestion: '' };
    const data = await res.json();
    return {
      hits: Array.isArray(data?.query?.search) ? data.query.search : [],
      suggestion: String(data?.query?.searchinfo?.suggestion || '').trim(),
    };
  };

  let { hits, suggestion } = await runWikiSearch(rawQuery);

  if (hits.length === 0 && coreTerms.length > 0) {
    const corePhrase = coreTerms.join(' ');
    if (corePhrase.toLowerCase() !== rawQuery.toLowerCase()) {
      const relaxed = await runWikiSearch(corePhrase);
      hits = relaxed.hits;
      if (!suggestion && relaxed.suggestion) {
        suggestion = relaxed.suggestion;
      }
    }
  }

  if (hits.length === 0 && suggestion) {
    const suggested = await runWikiSearch(suggestion);
    hits = suggested.hits;
  }

  if (hits.length === 0 && coreTerms.length >= 2) {
    const entitySearch = await runWikiSearch(coreTerms.slice(0, 2).join(' '));
    hits = entitySearch.hits;
  }

  if (hits.length === 0) return [];

  const topTitle = String(hits[0]?.title || '').trim();
  let topSummary = '';
  if (topTitle) {
    try {
      const sumUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exsentences=2&titles=${encodeURIComponent(
        topTitle
      )}&format=json&origin=*`;
      const sumRes = await fetch(sumUrl, { signal });
      if (sumRes.ok) {
        const sumData = await sumRes.json();
        const pages = sumData?.query?.pages || {};
        const firstPage: any = Object.values(pages)[0];
        if (firstPage?.extract) {
          topSummary = String(firstPage.extract).replace(/\s+/g, ' ').trim();
        }
      }
    } catch {
      // Non-fatal; fallback to search snippet
    }
  }

  return hits.slice(0, 3).map((hit: any, idx: number) => {
    const title = String(hit.title || '').trim();
    const fallbackSnippet = stripHtmlTags(String(hit.snippet || ''));
    return {
      title,
      snippet: idx === 0 && topSummary ? topSummary : fallbackSnippet,
      source: 'Wikipedia' as const,
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}`,
    };
  });
}

/**
 * Fetches live real-time topic signals using:
 * 1) Local Vite /api/live-search proxy -> Google News RSS (global breaking news across any topic)
 * 2) Wikipedia Live Search & Intro Extracts API
 * 3) Hacker News Algolia Live Search API (for tech/startup threads)
 */
export async function fetchLiveTopicSignals(
  topic: string,
  niche: string,
  externalSignal?: AbortSignal
): Promise<LiveTopicSignals | null> {
  const rawQuery = (topic?.trim() || niche?.trim() || '').trim();
  if (!rawQuery) return null;

  const cacheKey = `${rawQuery.toLowerCase()}::${(niche || '').toLowerCase()}`;
  const cached = LIVE_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  if (typeof fetch !== 'function') return null;

  const { signal, cleanup } = combineSignals(4800, externalSignal);
  const coreTerms = extractCoreTerms(rawQuery);

  try {
    const hnQuery = coreTerms.length > 0 ? coreTerms.join(' ') : rawQuery;
    const hnUrl = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(
      hnQuery
    )}&tags=story&hitsPerPage=5`;

    const [newsRes, wikiRes, hnRes] = await Promise.allSettled([
      queryLocalLiveNewsEndpoint(rawQuery, signal),
      queryWikipediaWithFallback(rawQuery, coreTerms, signal),
      fetch(hnUrl, { signal }).then((r) => (r.ok ? r.json() : null)),
    ]);

    const articles: LiveArticleHit[] = [];
    const sourcesUsed: string[] = [];

    if (newsRes.status === 'fulfilled' && newsRes.value.length > 0) {
      sourcesUsed.push('Google News Live');
      articles.push(...newsRes.value);
    }

    if (hnRes.status === 'fulfilled' && Array.isArray(hnRes.value?.hits)) {
      const relevantHn = hnRes.value.hits
        .filter((h: any) => {
          if (!h?.title || (h.points ?? 0) < 3) return false;
          if (coreTerms.length === 0) return true;
          const titleLower = String(h.title).toLowerCase();
          return coreTerms.some((term) => titleLower.includes(term));
        })
        .slice(0, 3);

      if (relevantHn.length > 0) {
        sourcesUsed.push('Hacker News Live');
        for (const hit of relevantHn) {
          articles.push({
            title: String(hit.title).trim(),
            snippet: `${hit.points || 0} upvotes, ${hit.num_comments || 0} community comments`,
            source: 'Hacker News',
            points: Number(hit.points || 0),
            comments: Number(hit.num_comments || 0),
            url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
          });
        }
      }
    }

    if (wikiRes.status === 'fulfilled' && wikiRes.value.length > 0) {
      sourcesUsed.push('Wikipedia Live');
      articles.push(...wikiRes.value);
    }

    if (articles.length === 0) {
      return null;
    }

    const keyConcepts = Array.from(
      new Set(
        articles
          .map((a) => a.title.replace(/\s*\([^)]*\)\s*/g, '').trim())
          .filter((t) => t.length >= 3 && t.length <= 90)
      )
    ).slice(0, 5);

    const hashtags: string[] = [];
    for (const candidate of [rawQuery, ...coreTerms, ...keyConcepts.slice(0, 3), niche]) {
      const tag = toHashtag(candidate);
      if (tag && !hashtags.some((h) => h.toLowerCase() === tag.toLowerCase())) {
        hashtags.push(tag);
      }
    }

    const newsFirst = articles.find((a) => a.source === 'Google News');
    const wikiFirst = articles.find((a) => a.source === 'Wikipedia');
    const hnFirst = articles.find((a) => a.source === 'Hacker News');
    const summarySnippet =
      (newsFirst
        ? `${newsFirst.publisher ? `${newsFirst.publisher}: ` : ''}"${newsFirst.title}"${newsFirst.pubDate ? ` (${newsFirst.pubDate})` : ''}.`
        : '') ||
      wikiFirst?.snippet ||
      (hnFirst ? `Active discussion: "${hnFirst.title}" (${hnFirst.snippet}).` : '');

    const result: LiveTopicSignals = {
      query: rawQuery,
      sourcesUsed,
      articles,
      keyConcepts,
      summarySnippet,
      hashtags: hashtags.slice(0, 6),
      fetchedAt: new Date().toISOString(),
    };

    LIVE_CACHE.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      data: result,
    });

    return result;
  } catch {
    return null;
  } finally {
    cleanup();
  }
}
