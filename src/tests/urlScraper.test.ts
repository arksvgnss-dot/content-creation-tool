import { describe, it, expect } from 'vitest';
import { detectSkillsFromText, scrapePortfolioOrPageUrl } from '../utils/urlScraper';

describe('Portfolio URL Scraper & Skill Detector', () => {
  it('detects engineering, AI, and automation skills accurately from text', () => {
    const sample =
      'Built n8n automation workflows using MCP, Claude, TypeScript, React, Python, SQL, and REST API webhooks for CRM reporting.';
    const detected = detectSkillsFromText(sample);

    expect(detected).toContain('n8n');
    expect(detected).toContain('MCP');
    expect(detected).toContain('Claude');
    expect(detected).toContain('TypeScript');
    expect(detected).toContain('Python');
    expect(detected).toContain('SQL');
    expect(detected).toContain('CRM');
  });

  it('rejects empty URLs and non-HTTP protocols cleanly', async () => {
    await expect(scrapePortfolioOrPageUrl('')).rejects.toThrow('valid portfolio or job URL');
    await expect(scrapePortfolioOrPageUrl('ftp://example.com/cv')).rejects.toThrow(
      'HTTP and HTTPS URLs'
    );
  });
});
