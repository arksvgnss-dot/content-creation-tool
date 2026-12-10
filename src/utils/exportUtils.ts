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

