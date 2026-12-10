import type { IncomingMessage, ServerResponse } from 'node:http';

export interface LiveNewsArticle {
  title: string;
  snippet: string;
  publisher?: string;
  pubDate?: string;
  source: 'Google News';
  url: string;
}

export interface LiveSearchResponseBody {
  query: string;
  sourcesUsed: string[];
  articles: LiveNewsArticle[];
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'about', 'that', 'this',
  'how', 'why', 'what', 'when', 'where', 'who', 'best', 'top', 'tips',
  'guide', 'review', 'industry', 'strategy', 'marketing', 'content',
]);

export function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#039;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSearchQuery(rawQuery: string): string {
  return rawQuery
    .replace(/[-–—|/\\]+/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseGoogleNewsRss(xml: string, limit = 6): LiveNewsArticle[] {
  const items: LiveNewsArticle[] = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];

  for (const block of itemMatches) {
    if (items.length >= limit) break;

    const rawTitleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
    const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);

    const fullTitle = rawTitleMatch ? decodeXmlEntities(rawTitleMatch[1]) : '';
    if (!fullTitle) continue;

    let publisher = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : '';
    let cleanTitle = fullTitle;

    if (publisher && fullTitle.endsWith(` - ${publisher}`)) {
      cleanTitle = fullTitle.slice(0, fullTitle.length - publisher.length - 3).trim();
    } else if (!publisher && fullTitle.includes(' - ')) {
      const idx = fullTitle.lastIndexOf(' - ');
      if (idx > 12) {
        publisher = fullTitle.slice(idx + 3).trim();
        cleanTitle = fullTitle.slice(0, idx).trim();
      }
    }

    const rawPubDate = pubDateMatch ? decodeXmlEntities(pubDateMatch[1]) : '';
    const shortDate = rawPubDate
      ? rawPubDate.replace(/\s*\d{2}:\d{2}:\d{2}\s*GMT/i, '').trim()
      : '';
    const url = linkMatch ? decodeXmlEntities(linkMatch[1]) : '';

    const snippetParts = [
      publisher ? `Reported by ${publisher}` : 'Live Global News',
      shortDate ? `(${shortDate})` : '',
    ].filter(Boolean);

    items.push({
      title: cleanTitle,
      snippet: snippetParts.join(' '),
      publisher: publisher || undefined,
      pubDate: shortDate || undefined,
      source: 'Google News',
      url,
    });
  }

  return items;
}

async function fetchGoogleNews(query: string, timeoutMs = 4500): Promise<LiveNewsArticle[]> {
  if (!query.trim()) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en`;
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ContentStudioBot/1.0)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
    });
    if (!response.ok) return [];
    const xml = await response.text();
    return parseGoogleNewsRss(xml, 6);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWikiCanonicalQuery(tokens: string[], timeoutMs = 2500): Promise<string | null> {
  if (tokens.length === 0) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const probe = tokens.length >= 2 ? tokens.slice(-2).join(' ') : tokens[0];
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      probe
    )}&utf8=&format=json&srlimit=2`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data: any = await res.json();
    const topTitle = String(data?.query?.search?.[0]?.title || '').trim();
    const suggestion = String(data?.query?.searchinfo?.suggestion || '').trim();
    return topTitle || suggestion || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function executeLiveNewsSearch(rawQuery: string): Promise<LiveSearchResponseBody> {
  const cleaned = normalizeSearchQuery(rawQuery) || rawQuery;
  const articles = await fetchGoogleNews(cleaned);

  if (articles.length < 3) {
    const tokens = cleaned
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !STOP_WORDS.has(t.toLowerCase()));

    const wikiCanonical = await fetchWikiCanonicalQuery(tokens);
    const relaxedQueries: string[] = [];

    if (wikiCanonical) {
      const tailKeyword = tokens.length >= 2 ? tokens[tokens.length - 1] : '';
      relaxedQueries.push(tailKeyword ? `${wikiCanonical} ${tailKeyword}` : wikiCanonical);
    }
    if (tokens.length >= 3) {
      relaxedQueries.push(`${tokens[0]} ${tokens[1]} ${tokens[tokens.length - 1]}`);
      relaxedQueries.push(`${tokens[1]} ${tokens[tokens.length - 1]}`);
    }

    const seen = new Set(articles.map((a) => a.title.toLowerCase()));
    for (const q of relaxedQueries) {
      if (articles.length >= 6) break;
      const extra = await fetchGoogleNews(q);
      for (const item of extra) {
        if (!seen.has(item.title.toLowerCase())) {
          seen.add(item.title.toLowerCase());
          articles.push(item);
        }
      }
    }
  }

  return {
    query: cleaned,
    sourcesUsed: articles.length > 0 ? ['Google News Live'] : [],
    articles: articles.slice(0, 6),
  };
}

/**
 * Shared Node HTTP handler used by both the Vite middleware and Vercel Serverless Function.
 */
export async function handleLiveSearchNodeRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const rawQuery = (reqUrl.searchParams.get('q') || '').trim();
    if (!rawQuery) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Missing q query parameter' }));
      return;
    }

    const payload = await executeLiveNewsSearch(rawQuery);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(payload));
  } catch (err: any) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      JSON.stringify({
        error: err?.message || 'Live search failed',
        articles: [],
        sourcesUsed: [],
      })
    );
  }
}
