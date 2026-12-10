export interface ScrapedUrlResult {
  title: string;
  text: string;
  sourceType: 'github' | 'webpage';
  skillsDetected: string[];
}

const KNOWN_SKILLS = [
  'n8n',
  'MCP',
  'Claude',
  'Codex',
  'Grok',
  'OpenAI',
  'Gemini',
  'Python',
  'TypeScript',
  'JavaScript',
  'React',
  'SQL',
  'Node.js',
  'API',
  'REST',
  'Webhook',
  'Docker',
  'CRM',
  'HubSpot',
  'Salesforce',
  'SEO',
  'Google Ads',
  'Meta Ads',
  'Analytics',
  'Next.js',
  'Tailwind',
  'FastAPI',
];

export function detectSkillsFromText(text: string): string[] {
  const found: string[] = [];
  for (const skill of KNOWN_SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text)) {
      found.push(skill);
    }
  }
  return found;
}

/**
 * Extracts clean structured readable text from raw HTML markup.
 */
export function extractReadableTextFromHtml(html: string): { title: string; text: string } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const title = doc.querySelector('title')?.textContent?.trim() || 'Web Portfolio / Page';
  const metaDesc =
    doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';

  // Remove non-content tags
  doc
    .querySelectorAll('script, style, noscript, svg, iframe, template')
    .forEach((el) => el.remove());

  const blocks: string[] = [];
  if (title) blocks.push(title);
  if (metaDesc) blocks.push(metaDesc);

  const elements = doc.querySelectorAll('h1, h2, h3, h4, p, li');
  const seen = new Set<string>();

  elements.forEach((el) => {
    const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (txt.length >= 4 && !seen.has(txt)) {
      seen.add(txt);
      blocks.push(txt);
    }
  });

  // Fallback to body text if structured tags were sparse
  if (blocks.length <= 2) {
    const bodyText = (doc.body?.textContent || '').replace(/\s+/g, ' ').trim();
    if (bodyText) {
      blocks.push(bodyText.slice(0, 8000));
    }
  }

  return {
    title,
    text: blocks.join('\n').trim(),
  };
}

function normalizeHttpUrl(rawUrl: string): URL {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Please enter a valid portfolio or job URL.');
  }
  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed);
  const withProtocol = hasExplicitScheme ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withProtocol);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS URLs are supported.');
  }
  return parsed;
}

async function scrapeGitHubProfile(username: string, repoName?: string): Promise<ScrapedUrlResult> {
  const headers = { Accept: 'application/vnd.github.v3+json' };

  if (repoName) {
    const repoResp = await fetch(`https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}`, { headers });
    if (!repoResp.ok) {
      throw new Error(`GitHub repository lookup failed (HTTP ${repoResp.status}).`);
    }
    const repoData = await repoResp.json();
    let readmeText = '';
    try {
      const readmeResp = await fetch(
        `https://raw.githubusercontent.com/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/${repoData.default_branch || 'main'}/README.md`
      );
      if (readmeResp.ok) {
        readmeText = (await readmeResp.text()).slice(0, 4000);
      }
    } catch {
      // Optional README
    }

    const lines = [
      `PROJECT PORTFOLIO: ${repoData.full_name}`,
      repoData.description ? `Description: ${repoData.description}` : '',
      repoData.language ? `Primary Language: ${repoData.language}` : '',
      Array.isArray(repoData.topics) && repoData.topics.length > 0
        ? `Topics: ${repoData.topics.join(', ')}`
        : '',
      readmeText ? `\nProject Highlights:\n${readmeText}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return {
      title: `GitHub Project: ${repoData.full_name}`,
      text: lines,
      sourceType: 'github',
      skillsDetected: detectSkillsFromText(lines),
    };
  }

  const [userResp, reposResp] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=10`, { headers }),
  ]);

  if (!userResp.ok) {
    throw new Error(`GitHub profile lookup failed (HTTP ${userResp.status}).`);
  }

  const user = await userResp.json();
  const repos = reposResp.ok ? await reposResp.json() : [];

  const repoSummaries = Array.isArray(repos)
    ? repos
        .filter((r: any) => !r.fork)
        .slice(0, 8)
        .map((r: any) => {
          const lang = r.language ? `[${r.language}]` : '';
          const topics = Array.isArray(r.topics) && r.topics.length > 0 ? ` (${r.topics.join(', ')})` : '';
          return `• ${r.name} ${lang}: ${r.description || 'Repository project'}${topics}`;
        })
    : [];

  const combined = [
    `CANDIDATE PORTFOLIO (GitHub: ${user.login})`,
    user.name ? `Name: ${user.name}` : '',
    user.bio ? `Bio: ${user.bio}` : '',
    user.location ? `Location: ${user.location}` : '',
    user.blog ? `Website: ${user.blog}` : '',
    repoSummaries.length > 0 ? `\nFeatured Projects & Repositories:\n${repoSummaries.join('\n')}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    title: `${user.name || user.login} — GitHub Portfolio`,
    text: combined,
    sourceType: 'github',
    skillsDetected: detectSkillsFromText(combined),
  };
}

/**
 * Fetches and extracts clean portfolio/resume or job text from a public URL.
 * Supports GitHub profiles/repos via official CORS-enabled REST API and direct CORS-enabled websites.
 */
export async function scrapePortfolioOrPageUrl(rawUrl: string): Promise<ScrapedUrlResult> {
  const url = normalizeHttpUrl(rawUrl);

  // GitHub official API path (supports browser CORS natively)
  if (url.hostname === 'github.com' || url.hostname === 'www.github.com') {
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts.length >= 1) {
      return await scrapeGitHubProfile(parts[0], parts[1]);
    }
  }

  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Accept: 'text/html,application/xhtml+xml,text/plain,application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type') || '';
    const body = await response.text();

    if (contentType.includes('text/html') || body.trim().toLowerCase().startsWith('<!doctype') || body.includes('<html')) {
      const { title, text } = extractReadableTextFromHtml(body);
      if (!text.trim()) {
        throw new Error('The page returned HTML without extractable text content.');
      }
      return {
        title,
        text: text.slice(0, 12000),
        sourceType: 'webpage',
        skillsDetected: detectSkillsFromText(text),
      };
    }

    return {
      title: url.hostname,
      text: body.slice(0, 12000).trim(),
      sourceType: 'webpage',
      skillsDetected: detectSkillsFromText(body),
    };
  } catch (err: any) {
    if (err instanceof TypeError || /failed to fetch|network|cors/i.test(err?.message || '')) {
      throw new Error(
        `Browser CORS blocked direct scraping of "${url.hostname}". Note: GitHub URLs (github.com/username) and CORS-enabled portfolio sites work directly; otherwise export the page as PDF and upload it with "Upload Resume PDF".`
      );
    }
    throw err;
  }
}
