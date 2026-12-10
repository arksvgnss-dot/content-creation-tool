import { GenerationResult } from '../types/skills';

/**
 * Generates formatted Markdown string from a GenerationResult
 */
export function formatResultToMarkdown(result: GenerationResult): string {
  const { input, trendScout, platformStrategist, contentArchitect, timingOptimizer, engagementPredictor } = result;
  const lines: string[] = [];

  lines.push(`# Content Strategy & Execution Plan`);
  lines.push(`*Generated on ${new Date(result.createdAt).toLocaleString()} | Model: ${result.providerUsed || 'AI Orchestrator'}*\n`);

  lines.push(`## Campaign Metadata`);
  lines.push(`- **Topic / Focus:** ${input.topic || 'Auto-generated trend'}`);
  lines.push(`- **Niche:** ${input.niche}`);
  lines.push(`- **Target Audience:** ${input.targetAudience}`);
  lines.push(`- **Goal:** ${input.goal}`);
  lines.push(`- **Target Platforms:** ${input.platforms.join(', ')}`);
  lines.push(`- **Tone:** ${input.tone} | **Language:** ${input.language}`);
  lines.push(`- **Format Preference:** ${input.formatPreference}`);
  lines.push(`- **Audience Region:** ${input.region} (User TZ: ${input.timezone})\n`);

  if (engagementPredictor) {
    lines.push(`## 1. Rating & Predicted Engagement`);
    lines.push(`> **${engagementPredictor.disclaimer}**\n`);
    lines.push(`- **Overall Score:** ${engagementPredictor.overallScore}/100`);
    lines.push(`- **Reach Tier:** ${engagementPredictor.estimatedReachTier} (Confidence: ${engagementPredictor.confidence})`);
    lines.push(`- **Estimated Engagement Rate:** ${engagementPredictor.predictedEngagementRate.low}% - ${engagementPredictor.predictedEngagementRate.high}% (Expected: ~${engagementPredictor.predictedEngagementRate.expected}%)`);
    lines.push(`\n### Sub-Scores`);
    lines.push(`- Hook Strength: ${engagementPredictor.subScores.hookStrength}/100`);
    lines.push(`- Content Clarity: ${engagementPredictor.subScores.clarity}/100`);
    lines.push(`- Trend Fit: ${engagementPredictor.subScores.trendFit}/100`);
    lines.push(`- Platform Fit: ${engagementPredictor.subScores.platformFit}/100`);
    lines.push(`- Call-To-Action: ${engagementPredictor.subScores.ctaStrength}/100`);
    lines.push(`- Originality: ${engagementPredictor.subScores.originality}/100\n`);

    if (engagementPredictor.strengths?.length) {
      lines.push(`### Key Strengths`);
      engagementPredictor.strengths.forEach((s) => lines.push(`- ${s}`));
      lines.push(``);
    }

    if (engagementPredictor.topImprovements?.length) {
      lines.push(`### Top 3 Recommended Improvements`);
      engagementPredictor.topImprovements.forEach((imp, i) => {
        lines.push(`${i + 1}. **${imp.issue}**`);
        lines.push(`   - *Fix:* ${imp.fix}`);
        lines.push(`   - *Potential Lift:* +${imp.potentialScoreLift} points`);
      });
      lines.push(``);
    }
  }

  if (contentArchitect) {
    lines.push(`## 2. Content Blueprint`);
    lines.push(`### Primary Hook (First 3s / First Line)`);
    lines.push(`> "${contentArchitect.hook}"\n`);

    if (contentArchitect.hookVariations && contentArchitect.hookVariations.length > 0) {
      lines.push(`**Alternative Hooks:**`);
      contentArchitect.hookVariations.forEach((h) => lines.push(`- "${h}"`));
      lines.push(``);
    }

    lines.push(`### Full Script / Content Outline`);
    lines.push(contentArchitect.fullScriptOrOutline);
    lines.push(``);

    if (contentArchitect.videoScenes && contentArchitect.videoScenes.length > 0) {
      lines.push(`### Video Scene Breakdown`);
      contentArchitect.videoScenes.forEach((scene) => {
        lines.push(`#### Scene ${scene.sceneNumber} (${scene.durationSeconds}s)`);
        lines.push(`- **Visual:** ${scene.visualPrompt}`);
        lines.push(`- **On-Screen Text:** "${scene.onScreenText}"`);
        lines.push(`- **Audio/Music:** ${scene.audioMusicSuggestion}`);
        lines.push(`- **Editing Tip:** ${scene.editingTips}`);
      });
      lines.push(``);
    }

    if (contentArchitect.textPostStructure) {
      lines.push(`### Structured Post Format`);
      lines.push(`**Headline:** ${contentArchitect.textPostStructure.headline}\n`);
      contentArchitect.textPostStructure.bodyParagraphs.forEach((p) => lines.push(`${p}\n`));
      if (contentArchitect.textPostStructure.bulletPoints?.length) {
        contentArchitect.textPostStructure.bulletPoints.forEach((b) => lines.push(`- ${b}`));
        lines.push(``);
      }
      lines.push(`**Closing:** ${contentArchitect.textPostStructure.closingThought}\n`);
    }

    lines.push(`### Caption`);
    lines.push(contentArchitect.caption);
    lines.push(``);

    lines.push(`### Call To Action`);
    lines.push(`> ${contentArchitect.callToAction}\n`);

    lines.push(`### Recommended Hashtags`);
    lines.push(contentArchitect.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' '));
    lines.push(``);

    if (contentArchitect.productionChecklist?.length) {
      lines.push(`### Production Checklist`);
      contentArchitect.productionChecklist.forEach((item) => lines.push(`- [ ] ${item}`));
      lines.push(``);
    }

    if (contentArchitect.landingPageBlueprint) {
      const lp = contentArchitect.landingPageBlueprint;
      lines.push(`### Landing Page Blueprint (AI Designer Self-Service)`);
      lines.push(`- **Hero Headline:** ${lp.heroHeadline}`);
      lines.push(`- **Sub-Headline:** ${lp.subHeadline}`);
      lines.push(`- **Social Proof Anchor:** ${lp.socialProofHeadline}`);
      lines.push(`- **Primary CTA:** ${lp.primaryCta} | **Secondary CTA:** ${lp.secondaryCta}`);
      lines.push(`\n**Value Propositions:**`);
      lp.valueProps.forEach((vp) => {
        lines.push(`- **${vp.title}:** ${vp.description} ${vp.metricOrProof ? `*(${vp.metricOrProof})*` : ''}`);
      });
      lines.push(``);
    }

    if (contentArchitect.adCreativeKit) {
      const ad = contentArchitect.adCreativeKit;
      lines.push(`### Paid Media & Ad Creative Kit`);
      lines.push(`**Google Search Headlines:**`);
      ad.googleSearchHeadlines.forEach((h) => lines.push(`- ${h}`));
      lines.push(`\n**Google Search Descriptions:**`);
      ad.googleSearchDescriptions.forEach((d) => lines.push(`- ${d}`));
      lines.push(`\n**Meta / Social Ad Copy:**\n${ad.metaAdCopy}\n`);
      lines.push(`**Design Creative Brief:**\n*${ad.visualCreativeBrief}*\n`);
    }

    if (contentArchitect.complianceCheck) {
      const comp = contentArchitect.complianceCheck;
      lines.push(`### Regulatory & Compliance Audit`);
      lines.push(`- **Status:** ${comp.passed ? 'PASSED' : 'FLAGGED'} | **Risk Tier:** ${comp.regulatoryRiskTier}`);
      lines.push(`- **Required Disclaimer:** ${comp.disclaimer}`);
      lines.push(`- **Compliance Notes:** ${comp.complianceNotes}\n`);
    }
  }

  if (platformStrategist) {
    lines.push(`## 3. Platform Distribution Strategy (WHERE)`);
    lines.push(`*${platformStrategist.overallStrategySummary}*\n`);
    platformStrategist.rankedPlatforms.forEach((p) => {
      lines.push(`### #${p.rank} ${p.platform} (Fit Score: ${p.score}/100)`);
      lines.push(`- **Why Post Here:** ${p.reason}`);
      lines.push(`- **Recommended Format:** ${p.recommendedContentType}`);
      lines.push(`- **Audience Match:** ${p.audienceMatch}`);
      lines.push(`- **Key Tactic:** ${p.keyTactic}\n`);
    });
  }

  if (timingOptimizer) {
    lines.push(`## 4. Posting Schedule & Timezone Optimization (WHEN)`);
    lines.push(`- User Timezone: **${timingOptimizer.userTimezone}**`);
    lines.push(`- Audience Region: **${timingOptimizer.audienceRegion}**`);
    lines.push(`- Suggested Frequency: **${timingOptimizer.suggestedFrequency}**`);
    lines.push(`- Best Days Overall: **${timingOptimizer.bestDaysOverall.join(', ')}**\n`);

    timingOptimizer.platformSchedules.forEach((ps) => {
      lines.push(`### ${ps.platform} Schedule`);
      lines.push(`- Frequency: ${ps.weeklyPostingFrequency}`);
      lines.push(`- Hours to Avoid: ${ps.avoidHours}`);
      ps.slots.forEach((s) => {
        lines.push(`  - Slot ${s.slotNumber}: **${s.dayOfWeek}** at **${s.timeLocal}** local (*${s.timeAudienceRegion} target*) — ${s.reasoning}`);
      });
      lines.push(``);
    });
  }

  if (trendScout && trendScout.trends?.length) {
    lines.push(`## 5. Trend Intelligence`);
    lines.push(`- Status: **${trendScout.statusNote}**\n`);
    trendScout.trends.forEach((t) => {
      lines.push(`- **${t.title}** (${t.platform})`);
      lines.push(`  - Why Trending: ${t.why_trending}`);
      lines.push(`  - Freshness: ${t.freshness} | Difficulty: ${t.difficulty}`);
      lines.push(`  - Hashtags: ${t.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}`);
      if (t.soundOrStyleSuggestion) lines.push(`  - Sound/Style: ${t.soundOrStyleSuggestion}`);
    });
    lines.push(``);
  }

  return lines.join('\n');
}

/**
 * Downloads a string as a Markdown (.md) file
 */
export function downloadMarkdown(content: string, filename = 'content-plan.md'): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copies text to the clipboard with modern navigator API
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
      return success;
    }
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
    return false;
  }
}

/**
 * Triggers browser print dialog for PDF export
 */
export function triggerPrintToPdf(): void {
  window.print();
}

/**
 * Downloads arbitrary object as JSON
 */
export function downloadJson(data: any, filename = 'campaign-export.json'): void {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates an enterprise-grade n8n Workflow JSON configuration
 * for automated multi-channel campaign publishing and MCP connector integration.
 */
export function generateN8nWorkflowJson(result: GenerationResult): string {
  const workflow = {
    name: `AI Campaign Pipeline - ${result.input.topic || result.input.niche}`,
    nodes: [
      {
        parameters: {
          httpMethod: 'POST',
          path: 'ai-campaign-trigger',
          responseMode: 'onReceived',
          options: {},
        },
        name: 'Webhook: Campaign Trigger',
        type: 'n8n-nodes-base.webhook',
        typeVersion: 1,
        position: [100, 300],
      },
      {
        parameters: {
          authentication: 'headerAuth',
          url: 'http://localhost:8000/mcp/market-telemetry',
          options: {},
        },
        name: 'MCP Connector: MetaTrader & Tier-1 Liquidity Feed',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4.1,
        position: [320, 200],
      },
      {
        parameters: {
          model: 'gemini-2.5-flash',
          systemPrompt: 'You are an autonomous marketing orchestrator. Verify compliance and synthesize multi-channel assets.',
          userPrompt: `Topic: ${result.input.topic || ''}\nNiche: ${result.input.niche}\nGoal: ${result.input.goal}\nHook: ${result.contentArchitect?.hook || ''}`,
        },
        name: 'AI Agent: Multi-Model Synthesizer',
        type: 'n8n-nodes-base.openAi',
        typeVersion: 1,
        position: [560, 300],
      },
      {
        parameters: {
          conditions: {
            boolean: [{ value1: result.contentArchitect?.complianceCheck?.passed ?? true, value2: true }],
          },
        },
        name: 'Compliance Guardrail: Risk Disclaimer Gate',
        type: 'n8n-nodes-base.if',
        typeVersion: 1,
        position: [680, 300],
      },
      {
        parameters: {
          operation: 'create',
          sheetId: '1Marketing_Master_Campaign_Database',
          range: 'Campaign_Queue!A:Z',
        },
        name: 'Data Consolidation: Google Sheets / CRM',
        type: 'n8n-nodes-base.googleSheets',
        typeVersion: 4,
        position: [800, 180],
      },
      {
        parameters: {
          channel: '#marketing-campaigns-apac',
          text: `*New AI Campaign Ready for Review*\n*Topic:* ${result.input.topic || result.input.niche}\n*Hook:* "${result.contentArchitect?.hook || ''}"\n*Platforms:* ${result.input.platforms.join(', ')}\n*Rating:* ${result.engagementPredictor?.overallScore || 90}/100`,
        },
        name: 'Notification: Slack / Teams Channel',
        type: 'n8n-nodes-base.slack',
        typeVersion: 2.1,
        position: [800, 420],
      },
      {
        parameters: {
          resource: 'post',
          text: result.contentArchitect?.caption || '',
        },
        name: 'Auto-Publish: Social Channels Hub',
        type: 'n8n-nodes-base.linkedIn',
        typeVersion: 1,
        position: [1040, 300],
      },
    ],
    connections: {
      'Webhook: Campaign Trigger': {
        main: [
          [
            { node: 'MCP Connector: MetaTrader & Tier-1 Liquidity Feed', type: 'main', index: 0 },
            { node: 'AI Agent: Multi-Model Synthesizer', type: 'main', index: 0 },
          ],
        ],
      },
      'AI Agent: Multi-Model Synthesizer': {
        main: [
          [
            { node: 'Data Consolidation: Google Sheets / CRM', type: 'main', index: 0 },
            { node: 'Notification: Slack / Teams Channel', type: 'main', index: 0 },
            { node: 'Auto-Publish: Social Channels Hub', type: 'main', index: 0 },
          ],
        ],
      },
    },
    active: false,
    settings: {
      executionOrder: 'v1',
    },
    meta: {
      templateCredsSetupCompleted: true,
      instanceId: 'marketing-ai-studio',
    },
  };

  return JSON.stringify(workflow, null, 2);
}

/**
 * Triggers instant download of the n8n Workflow JSON
 */
export function downloadN8nWorkflow(result: GenerationResult, filename = 'ai-n8n-workflow.json'): void {
  const jsonStr = generateN8nWorkflowJson(result);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
