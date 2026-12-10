import { describe, it, expect } from 'vitest';
import {
  SAMPLE_CV_TEXT,
  SAMPLE_JD_TEXT,
  analyzeCvJdDeterministically,
  generateJobSeekerN8nJson,
  JobSeekerMatchOutputSchema,
} from '../skills/jobSeekerMatch';

describe('Job Seeker AI Assist & CV-JD Match Scorer', () => {
  it('scores strong sample CV vs JD alignment and satisfies Zod schema', () => {
    const result = analyzeCvJdDeterministically(SAMPLE_CV_TEXT, SAMPLE_JD_TEXT);
    const parsed = JobSeekerMatchOutputSchema.safeParse(result);

    expect(parsed.success).toBe(true);
    expect(result.overallScore).toBeGreaterThanOrEqual(75);
    expect(result.requirementMatches.length).toBeGreaterThanOrEqual(5);
    expect(result.bulletUpgrades.length).toBeGreaterThanOrEqual(3);
    expect(result.interviewPrep.length).toBeGreaterThanOrEqual(3);
  });

  it('flags missing requirements when CV lacks JD keywords', () => {
    const bareCv = 'Retail store cashier with 2 years experience in customer service and POS billing.';
    const result = analyzeCvJdDeterministically(bareCv, SAMPLE_JD_TEXT);

    expect(result.overallScore).toBeLessThan(65);
    expect(result.requirementMatches.some((m) => m.status === 'Missing')).toBe(true);
    expect(result.priorityGapsToClose.length).toBeGreaterThan(0);
  });

  it('incorporates user feedback directive into executive verdict and summary', () => {
    const result = analyzeCvJdDeterministically(
      SAMPLE_CV_TEXT,
      SAMPLE_JD_TEXT,
      'Emphasize n8n webhooks and MCP tooling'
    );
    expect(result.executiveVerdict).toContain('Emphasize n8n webhooks and MCP tooling');
    expect(result.tailoredSummary).toContain('Emphasize n8n webhooks and MCP tooling');
  });

  it('generates valid import-ready n8n workflow JSON for job application tracking', () => {
    const jsonStr = generateJobSeekerN8nJson('AI Workflows Engineer', 88);
    const parsed = JSON.parse(jsonStr);

    expect(parsed.name).toContain('AI Workflows Engineer');
    expect(Array.isArray(parsed.nodes)).toBe(true);
    expect(parsed.nodes.length).toBeGreaterThanOrEqual(4);
    expect(parsed.connections).toBeDefined();
  });
});
