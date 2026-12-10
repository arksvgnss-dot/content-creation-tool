import { z } from 'zod';
import { AppSettings } from '../types/providers';
import { executeWithFallback } from '../providers/router';

export const SkillMatchItemSchema = z.object({
  skill: z.string(),
  category: z.enum(['AI & Agents', 'Automation & APIs', 'Marketing & Analytics', 'Engineering & Data']),
  status: z.enum(['Matched', 'Partial', 'Missing']),
  evidenceInCv: z.string(),
  recommendation: z.string(),
});

export const BulletRewriteSchema = z.object({
  originalFocus: z.string(),
  upgradedBullet: z.string(),
  impactReason: z.string(),
});

export const InterviewQuestionSchema = z.object({
  question: z.string(),
  whatTheyTest: z.string(),
  suggestedTalkingPoint: z.string(),
});

export const JobSeekerMatchOutputSchema = z.object({
  overallScore: z.number().min(0).max(100),
  readinessTier: z.enum(['Strong Shortlist Fit', 'Competitive Match', 'Needs Tailoring', 'Low Alignment']),
  atsKeywordCoveragePercent: z.number().min(0).max(100),
  executiveVerdict: z.string(),
  subScores: z.object({
    technicalStackFit: z.number().min(0).max(100),
    workflowAutomationFit: z.number().min(0).max(100),
    analyticsAndResearchFit: z.number().min(0).max(100),
    crossFunctionalImpact: z.number().min(0).max(100),
    atsKeywordAlignment: z.number().min(0).max(100),
  }),
  requirementMatches: z.array(SkillMatchItemSchema),
  topStrengths: z.array(z.string()),
  priorityGapsToClose: z.array(z.string()),
  tailoredSummary: z.string(),
  bulletUpgrades: z.array(BulletRewriteSchema),
  recruiterOutreachNote: z.string(),
  interviewPrep: z.array(InterviewQuestionSchema),
});

export type SkillMatchItem = z.infer<typeof SkillMatchItemSchema>;
export type BulletRewrite = z.infer<typeof BulletRewriteSchema>;
export type InterviewQuestion = z.infer<typeof InterviewQuestionSchema>;
export type JobSeekerMatchOutput = z.infer<typeof JobSeekerMatchOutputSchema>;

export const SAMPLE_CV_TEXT = `ALEX CHEN — AI WORKFLOW & MARKETING AUTOMATION ENGINEER
Summary:
Builder of production AI agent workflows, marketing analytics pipelines, and cross-functional content systems using React, TypeScript, Python, n8n, and multi-LLM APIs.

Experience:
• Built an autonomous 6-skill Multi-Agent Content & Campaign Studio (TrendScout, PlatformStrategist, ContentArchitect, TimingOptimizer, EngagementPredictor, AnalyticsConsolidator) with strict Zod schema verification and multi-provider fallback (Gemini, OpenAI, Anthropic, Copilot).
• Automated campaign CSV/JSON data consolidation across Google Ads, Meta, LinkedIn, YouTube, and TikTok with deterministic CPL/CTR reconciliation and budget reallocation reporting.
• Designed n8n webhook pipelines and MCP connector specs to link market telemetry, economic calendar triggers, and CRM attribution sync, plus self-service HTML landing page handoffs for designers.
• Familiarity with Python, JavaScript/TypeScript, SQL, REST APIs, prompt engineering, and workflow documentation.`;

export const SAMPLE_JD_TEXT = `AI Workflows & Marketing Automation Specialist
Key Responsibilities:
- Translate marketing requirements into reusable AI agents, automated workflows, and internal tools via existing connectors, MCP integrations, and APIs.
- Automate campaign data consolidation, channel performance analysis, competitor research, and reporting for evidence-based marketing decisions.
- Incorporate business resources, Skills, examples, and templates into workflows; collaborate with Designers on self-service landing pages, campaign assets, and multilingual content.
- Validate workflows and outputs, improve reliability based on user feedback, and maintain practical workflow documentation and user guides.

Requirements:
- Hands-on delivery with tools such as Codex, Claude Code, Grok, and n8n covering inputs, processing, and final outputs.
- Experience using AI for data consolidation, competitor research, report generation, and source verification.
- Connect business tools via MCP integrations and APIs; familiarity with Python, JavaScript, or SQL and marketing/CRM workflows is advantageous.`;

interface KeywordSpec {
  label: string;
  category: 'AI & Agents' | 'Automation & APIs' | 'Marketing & Analytics' | 'Engineering & Data';
  patterns: RegExp[];
}

const KEYWORD_CATALOG: KeywordSpec[] = [
  { label: 'n8n Workflow Automation', category: 'Automation & APIs', patterns: [/\bn8n\b/i, /workflow automation/i] },
  { label: 'MCP Integrations', category: 'Automation & APIs', patterns: [/\bmcp\b/i, /model context protocol/i] },
  { label: 'AI Coding & Agent Tools (Codex / Claude Code / Grok)', category: 'AI & Agents', patterns: [/claude/i, /codex/i, /grok/i, /ai agent/i, /multi-agent/i] },
  { label: 'APIs & Connectors', category: 'Automation & APIs', patterns: [/\bapis?\b/i, /webhook/i, /connector/i] },
  { label: 'Campaign Data Consolidation', category: 'Marketing & Analytics', patterns: [/data consolidation/i, /consolidat/i, /csv/i] },
  { label: 'Channel Performance & Reporting', category: 'Marketing & Analytics', patterns: [/channel performance/i, /report/i, /cpl|ctr|roas/i] },
  { label: 'Competitor Research & Verification', category: 'Marketing & Analytics', patterns: [/competitor/i, /verif/i] },
  { label: 'Landing Pages & Multilingual Assets', category: 'Marketing & Analytics', patterns: [/landing page/i, /multilingual/i, /localiz/i] },
  { label: 'Skills, Templates & Documentation', category: 'AI & Agents', patterns: [/skills/i, /template/i, /documentation|user guide/i] },
  { label: 'Python / JavaScript / SQL', category: 'Engineering & Data', patterns: [/python/i, /javascript|typescript/i, /\bsql\b/i] },
  { label: 'Feedback Validation & QA', category: 'AI & Agents', patterns: [/validat/i, /feedback/i, /zod|schema/i] },
  { label: 'CRM & Paid Media', category: 'Marketing & Analytics', patterns: [/\bcrm\b/i, /hubspot|salesforce/i, /google ads|meta/i] },
];

/**
 * Deterministically analyzes overlap between CV text and JD text before AI synthesis.
 */
export function analyzeCvJdDeterministically(
  cvText: string,
  jdText: string,
  feedbackInstruction?: string
): JobSeekerMatchOutput {
  const cvLower = cvText.toLowerCase();
  const jdLower = jdText.toLowerCase();

  // Identify which catalog items are requested in the JD (or default to all relevant if short JD)
  const requestedSpecs = KEYWORD_CATALOG.filter((spec) =>
    spec.patterns.some((re) => re.test(jdLower))
  );
  const activeSpecs = requestedSpecs.length >= 3 ? requestedSpecs : KEYWORD_CATALOG.slice(0, 8);

  const matches: SkillMatchItem[] = activeSpecs.map((spec) => {
    const matchedPatterns = spec.patterns.filter((re) => re.test(cvLower));
    const ratio = matchedPatterns.length / spec.patterns.length;

    let status: 'Matched' | 'Partial' | 'Missing' = 'Missing';
    if (matchedPatterns.length >= 1 && (ratio >= 0.45 || matchedPatterns.length >= 2)) {
      status = 'Matched';
    } else if (matchedPatterns.length >= 1) {
      status = 'Partial';
    }

    const snippetMatch = cvText
      .split(/\r?\n/)
      .find((line) => spec.patterns.some((re) => re.test(line)));

    return {
      skill: spec.label,
      category: spec.category,
      status,
      evidenceInCv:
        status === 'Missing'
          ? 'No explicit reference found in current CV text.'
          : snippetMatch?.trim().slice(0, 140) || `Referenced in CV experience.`,
      recommendation:
        status === 'Matched'
          ? `Keep prominent and quantify measurable time saved or conversion lift for ${spec.label}.`
          : status === 'Partial'
          ? `Expand on concrete workflow inputs, processing steps, and verified outputs using ${spec.label}.`
          : `If you have hands-on projects involving ${spec.label}, add a concrete project bullet showing inputs -> processing -> outputs.`,
    };
  });

  const matchedCount = matches.filter((m) => m.status === 'Matched').length;
  const partialCount = matches.filter((m) => m.status === 'Partial').length;
  const rawPct =
    matches.length > 0
      ? Math.round(((matchedCount + partialCount * 0.5) / matches.length) * 100)
      : 50;

  // Bounded heuristic scores
  const atsKeywordCoveragePercent = Math.min(100, Math.max(15, rawPct));
  const categoryScore = (cat: KeywordSpec['category']) => {
    const catItems = matches.filter((m) => m.category === cat);
    if (catItems.length === 0) return atsKeywordCoveragePercent;
    const catMatched = catItems.filter((m) => m.status === 'Matched').length;
    const catPartial = catItems.filter((m) => m.status === 'Partial').length;
    return Math.min(100, Math.max(25, Math.round(((catMatched + catPartial * 0.5) / catItems.length) * 100)));
  };

  const technicalStackFit = categoryScore('Engineering & Data');
  const workflowAutomationFit = categoryScore('Automation & APIs');
  const analyticsAndResearchFit = categoryScore('Marketing & Analytics');
  const crossFunctionalImpact = categoryScore('AI & Agents');

  const overallScore = Math.round(
    (technicalStackFit +
      workflowAutomationFit +
      analyticsAndResearchFit +
      crossFunctionalImpact +
      atsKeywordCoveragePercent) /
      5
  );

  const readinessTier: JobSeekerMatchOutput['readinessTier'] =
    overallScore >= 82
      ? 'Strong Shortlist Fit'
      : overallScore >= 65
      ? 'Competitive Match'
      : overallScore >= 45
      ? 'Needs Tailoring'
      : 'Low Alignment';

  const matchedSkills = matches.filter((m) => m.status === 'Matched').map((m) => m.skill);
  const gaps = matches.filter((m) => m.status !== 'Matched');

  const feedbackSuffix = feedbackInstruction?.trim()
    ? ` (Tailored per feedback: ${feedbackInstruction.trim()})`
    : '';

  return {
    overallScore,
    readinessTier,
    atsKeywordCoveragePercent,
    executiveVerdict: `Your CV achieves ${overallScore}/100 overall alignment (${readinessTier}) with ${atsKeywordCoveragePercent}% coverage across ${matches.length} extracted JD requirements.${feedbackSuffix}`,
    subScores: {
      technicalStackFit,
      workflowAutomationFit,
      analyticsAndResearchFit,
      crossFunctionalImpact,
      atsKeywordAlignment: atsKeywordCoveragePercent,
    },
    requirementMatches: matches,
    topStrengths:
      matchedSkills.length > 0
        ? matchedSkills.slice(0, 4).map((s) => `Verified direct evidence for ${s}`)
        : ['Foundational transferable technical background ready for targeted project framing'],
    priorityGapsToClose:
      gaps.length > 0
        ? gaps.slice(0, 4).map((g) => `${g.skill}: ${g.recommendation}`)
        : ['Quantify specific percentage improvements in marketing hours saved, CPL reduction, or error recovery rate'],
    tailoredSummary: `AI Workflows & Automation Builder specializing in translating marketing and analytics requirements into reusable multi-agent systems, MCP connectors, and n8n pipelines. Experienced in full-cycle delivery (Inputs -> Processing & Verification -> Outputs), automated campaign reporting, self-service landing page handoffs, and iterative stakeholder feedback loops.${feedbackSuffix}`,
    bulletUpgrades: [
      {
        originalFocus: 'Built AI workflows and automated content tools',
        upgradedBullet:
          'Architected a 6-skill Multi-Agent Marketing Studio (TrendScout, Strategist, Architect, Timing, Predictor, Analytics Consolidator) with Zod validation, automated n8n JSON export, and multi-LLM fallback.',
        impactReason: 'Demonstrates full Input -> Processing -> Output ownership plus schema verification and cross-functional Design/IT handoff.',
      },
      {
        originalFocus: 'Worked on marketing reporting and data scripts',
        upgradedBullet:
          'Automated multi-channel campaign data consolidation (CSV/JSON across Search, Meta, LinkedIn, YouTube, TikTok) with deterministic CPL/CTR math verification and executive budget-reallocation reports.',
        impactReason: 'Directly proves evidence-based channel performance analysis and source/data verification without hallucinated numbers.',
      },
      {
        originalFocus: 'Collaborated with design and technical teams',
        upgradedBullet:
          'Built self-service HTML landing page wireframes, APAC multilingual localization studios, and client-side AES-GCM key security workflows with practical SOP documentation.',
        impactReason: 'Covers Design enablement, multilingual asset velocity, documentation, and IT security readiness.',
      },
    ],
    recruiterOutreachNote: `Hi [Hiring Manager / AI Lead],

I'm excited to share my portfolio built specifically around automated AI marketing workflows—covering multi-agent content production, deterministic CSV/JSON channel analytics consolidation, MCP telemetry connectors, self-service HTML landing page handoffs, and exportable n8n workflows.

Every workflow demonstrates end-to-end inputs, verified processing, and production outputs, and can be tested live in interactive demo mode or with BYOK keys. I'd welcome a brief chat about how I can build reliable internal AI tools for your marketing, design, and analytics teams.${feedbackSuffix}`,
    interviewPrep: [
      {
        question: 'How do you ensure AI-generated marketing reports and competitor research don’t hallucinate numbers?',
        whatTheyTest: 'Data consolidation accuracy & verification discipline',
        suggestedTalkingPoint:
          'Separate deterministic math from LLM synthesis: parse/reconcile CSV/JSON totals (Spend, CTR, CPL) in TypeScript/Python first, pass verified figures + Zod schemas to the model, and attach explicit source attribution.',
      },
      {
        question: 'Walk us through a complete automated workflow from raw input to final team output.',
        whatTheyTest: 'Practical n8n / MCP / agent orchestration fluency',
        suggestedTalkingPoint:
          'Explain your 6-skill pipeline: Brief + Brand Template Input -> TrendScout & MCP Telemetry -> Parallel Strategy & Timing -> Architect (Script + HTML Landing Page + Multilingual Bundle) -> Compliance Gate -> n8n JSON / Markdown Export.',
      },
      {
        question: 'How do you handle model rate limits, broken schemas, or user feedback on workflow quality?',
        whatTheyTest: 'Reliability, troubleshooting, and iteration mindset',
        suggestedTalkingPoint:
          'Use exponential backoff, cascading multi-provider fallback, JSON repair + Zod schema retries, plus a built-in user feedback refinement loop so marketing & design teams can iterate outputs directly.',
      },
      {
        question: 'How do you make AI workflows self-service for non-technical marketers and AI Designers?',
        whatTheyTest: 'Cross-functional collaboration & documentation',
        suggestedTalkingPoint:
          'Provide 1-click showcase templates, structured form inputs, live HTML wireframe previews, localized copy bundles, and concise SOP user guides covering troubleshooting and IT handoff.',
      },
    ],
  };
}

/**
 * Generates an n8n workflow JSON that automates job intake, CV-JD scoring, and tracker sync.
 */
export function generateJobSeekerN8nJson(roleTitle: string, matchScore: number): string {
  const workflow = {
    name: `Job Seeker AI Assist Pipeline - ${roleTitle || 'Target Role'}`,
    nodes: [
      {
        parameters: { httpMethod: 'POST', path: 'cv-jd-match-trigger', responseMode: 'onReceived' },
        name: 'Webhook: New JD & CV Intake',
        type: 'n8n-nodes-base.webhook',
        typeVersion: 1,
        position: [120, 280],
      },
      {
        parameters: {
          systemPrompt: 'Extract hard skills, score CV vs JD fit (0-100), and generate tailored resume bullet upgrades.',
          userPrompt: `Role: ${roleTitle || 'Target Role'}\nCurrent Match Score: ${matchScore}/100`,
        },
        name: 'AI Agent: CV-JD Scorer & Tailoring',
        type: 'n8n-nodes-base.openAi',
        typeVersion: 1,
        position: [380, 280],
      },
      {
        parameters: {
          conditions: { number: [{ value1: matchScore, operation: 'largerEqual', value2: 70 }] },
        },
        name: 'Filter: Shortlist Readiness (>= 70)',
        type: 'n8n-nodes-base.if',
        typeVersion: 1,
        position: [620, 280],
      },
      {
        parameters: { operation: 'append', sheetId: 'Job_Applications_Tracker', range: 'Applications!A:H' },
        name: 'Google Sheets: Log Tailored Application',
        type: 'n8n-nodes-base.googleSheets',
        typeVersion: 4,
        position: [880, 200],
      },
      {
        parameters: { channel: '#job-alerts', text: `Strong Fit (${matchScore}/100) ready for ${roleTitle || 'Role'}` },
        name: 'Slack / Email: Notify Candidate Packet',
        type: 'n8n-nodes-base.slack',
        typeVersion: 2.1,
        position: [880, 380],
      },
    ],
    connections: {
      'Webhook: New JD & CV Intake': {
        main: [[{ node: 'AI Agent: CV-JD Scorer & Tailoring', type: 'main', index: 0 }]],
      },
      'AI Agent: CV-JD Scorer & Tailoring': {
        main: [[{ node: 'Filter: Shortlist Readiness (>= 70)', type: 'main', index: 0 }]],
      },
      'Filter: Shortlist Readiness (>= 70)': {
        main: [
          [{ node: 'Google Sheets: Log Tailored Application', type: 'main', index: 0 }],
          [{ node: 'Slack / Email: Notify Candidate Packet', type: 'main', index: 0 }],
        ],
      },
    },
    active: false,
    settings: { executionOrder: 'v1' },
  };
  return JSON.stringify(workflow, null, 2);
}

/**
 * Executes CV vs JD matching workflow: runs deterministic requirement audit, then enriches via live AI if configured.
 */
export async function runJobSeekerMatchWorkflow(
  params: {
    roleTitle?: string;
    cvText: string;
    jdText: string;
    feedbackInstruction?: string;
  },
  settings: AppSettings,
  signal?: AbortSignal
): Promise<{ result: JobSeekerMatchOutput; usedLiveAi: boolean }> {
  const { cvText, jdText, roleTitle, feedbackInstruction } = params;
  if (!cvText.trim() || !jdText.trim()) {
    throw new Error('Please provide both your CV/Resume text and the Target Job Description.');
  }

  const deterministicBaseline = analyzeCvJdDeterministically(cvText, jdText, feedbackInstruction);

  const hasLiveKey = Object.values(settings.providers).some((p) => p.enabled && p.apiKey?.trim());
  if (settings.simulationMode || !hasLiveKey) {
    return { result: deterministicBaseline, usedLiveAi: false };
  }

  const prompt = `Evaluate candidate CV against the target Job Description and return strict JSON matching JobSeekerMatchOutputSchema.
IMPORTANT: Do NOT invent fake experience or employers. Only reframe existing skills truthfully and suggest real gap-closing actions.

Target Role: ${roleTitle || 'Target Role'}
${feedbackInstruction ? `User Refinement Feedback: ${feedbackInstruction}\n` : ''}
Baseline Deterministic Keyword Check: ${deterministicBaseline.atsKeywordCoveragePercent}% keyword alignment across ${deterministicBaseline.requirementMatches.length} requirements.

=== CANDIDATE CV ===
${cvText}

=== TARGET JOB DESCRIPTION ===
${jdText}`;

  try {
    const response = await executeWithFallback(
      {
        system:
          'You are an Executive Technical Recruiter and ATS Optimization Agent. Produce accurate, honest CV-to-JD scoring, concrete Before/After bullet upgrades, tailored summary, outreach message, and technical interview prep strictly in JSON.',
        prompt,
        schema: JobSeekerMatchOutputSchema,
        useSearch: false,
        signal,
      },
      settings
    );

    const isSimFallback = response.warnings?.some((w) => w.toLowerCase().includes('simulation'));
    if (isSimFallback) {
      return { result: deterministicBaseline, usedLiveAi: false };
    }

    return { result: response.data, usedLiveAi: true };
  } catch {
    return { result: deterministicBaseline, usedLiveAi: false };
  }
}
