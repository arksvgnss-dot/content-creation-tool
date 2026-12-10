import { ContentFormData } from '../types';
import {
  TrendScoutOutput,
  PlatformStrategistOutput,
  ContentArchitectOutput,
  TimingOptimizerOutput,
  EngagementPredictorOutput,
} from '../types/skills';
import { LiveArticleHit, LiveTopicSignals } from '../utils/liveTopicResearch';

/**
 * Domain-Aware Zero-Key & Simulation Engine
 * Adapts tone, vocabulary, structure, and hooks to the actual domain
 * (Cinema/Entertainment, Tech/Engineering, Finance, or General Creator)
 * and enriches outputs with live Wikipedia / Hacker News signals when available.
 */

type DomainCategory = 'cinema' | 'tech' | 'finance' | 'general';

const CINEMA_REGEX = /\b(cinema|movie|movies|film|films|actor|actress|trailer|teaser|leak|leaks|leaked|spoiler|box office|kollywood|bollywood|tollywood|hollywood|thalapathy|vijay|ott|series|song|album|celebrity|director|entertainment|jananyagan|jana nayagan)\b/i;
const TECH_REGEX = /\b(react|javascript|typescript|python|security|xss|csrf|api|code|coding|software|devops|ai|llm|agent|cloud|saas|database|docker|kubernetes|frontend|backend|app|web|github|typescript|automation|notion)\b/i;
const FINANCE_REGEX = /\b(forex|cfd|trading|trader|traders|xauusd|gold trading|broker|liquidity|slippage|fomc|nfp|cpi|crypto|investing|stock)\b/i;

function detectDomain(input: ContentFormData): DomainCategory {
  const combined = `${input.niche} ${input.topic} ${input.targetAudience} ${input.businessResource || ''}`;
  if (CINEMA_REGEX.test(combined)) return 'cinema';
  if (FINANCE_REGEX.test(combined)) return 'finance';
  if (TECH_REGEX.test(combined)) return 'tech';
  return 'general';
}

function buildTopicSlugTags(
  subject: string,
  _niche: string,
  domain: DomainCategory,
  liveSignals?: LiveTopicSignals | null
): string[] {
  const domainDefaults: Record<DomainCategory, string[]> = {
    cinema: ['#CinemaNews', '#MovieUpdates', '#TrendingNow', '#FilmBuzz'],
    tech: ['#TechTips', '#WebDev', '#BestPractices', '#SoftwareEngineering'],
    finance: ['#RiskManagement', '#TradingDiscipline', '#MarketInsights', '#Investing'],
    general: ['#TrendingNow', '#CreatorTips', '#ContentStrategy', '#MustKnow'],
  };

  const unique: string[] = [];
  const pushUnique = (tag: string) => {
    if (!unique.some((u) => u.toLowerCase() === tag.toLowerCase())) {
      unique.push(tag);
    }
  };

  if (liveSignals?.hashtags?.length) {
    for (const h of liveSignals.hashtags) {
      pushUnique(h);
    }
  }

  const subjectWords = subject
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3)
    .slice(0, 3);

  for (const w of subjectWords) {
    pushUnique(`#${w.charAt(0).toUpperCase()}${w.slice(1)}`);
  }

  for (const d of domainDefaults[domain]) {
    pushUnique(d);
  }

  return unique.slice(0, 6);
}

function getGoalCallToAction(goal: string, subject: string, domain: DomainCategory): string {
  if (domain === 'cinema') {
    switch (goal) {
      case 'Engagement':
      case 'Followers':
        return `What is your reaction to ${subject}? Drop your honest take in the comments and follow for official updates`;
      case 'Leads':
        return `Save this post and subscribe for instant verified cinema updates as official trailers drop`;
      default:
        return `Share your thoughts on ${subject} below and save this breakdown for official release updates`;
    }
  }

  switch (goal) {
    case 'Leads':
      return `Comment "GUIDE" or grab the ${subject} checklist via link in bio`;
    case 'Sales':
      return `Explore the full ${subject} toolkit via link in bio today`;
    case 'Followers':
      return `Follow for regular ${subject} breakdowns and practical tips`;
    case 'Engagement':
      return `What is your #1 takeaway or question on ${subject}? Comment below`;
    default:
      return `Save this ${subject} breakdown and share it with someone who needs it`;
  }
}

function getDistinctConcepts(
  subject: string,
  domain: DomainCategory,
  liveSignals?: LiveTopicSignals | null
): [string, string, string] {
  const fromLive = (liveSignals?.keyConcepts || []).filter(
    (c) => c.toLowerCase() !== subject.toLowerCase()
  );

  if (domain === 'cinema') {
    const defaults = [
      'verified facts vs social media rumors',
      'fan reaction & copyright-safe coverage',
      'official studio announcement watch',
    ];
    return [
      fromLive[0] || defaults[0],
      fromLive[1] || defaults[1],
      fromLive[2] || defaults[2],
    ];
  }

  if (domain === 'tech') {
    const defaults = [
      'entry-point validation & edge cases',
      'safe defaults & dependency hygiene',
      'automated regression checks',
    ];
    return [
      fromLive[0] || defaults[0],
      fromLive[1] || defaults[1],
      fromLive[2] || defaults[2],
    ];
  }

  if (domain === 'finance') {
    const defaults = [
      '1% per-trade risk cap',
      'liquidity & spread discipline',
      'pre-defined exit rules',
    ];
    return [
      fromLive[0] || defaults[0],
      fromLive[1] || defaults[1],
      fromLive[2] || defaults[2],
    ];
  }

  const defaults = [
    'core context & background',
    'what most people miss',
    'practical next steps',
  ];
  return [
    fromLive[0] || defaults[0],
    fromLive[1] || defaults[1],
    fromLive[2] || defaults[2],
  ];
}

export function simulateTrendScout(
  input: ContentFormData,
  isLiveSearch = true,
  liveSignals?: LiveTopicSignals | null
): TrendScoutOutput {
  const domain = detectDomain(input);
  const subject = input.topic?.trim() || input.niche;
  const tags = buildTopicSlugTags(subject, input.niche, domain, liveSignals);

  if (liveSignals && liveSignals.articles.length > 0) {
    return {
      isLiveSearch: true,
      statusNote: `Live real-time signals fetched via ${liveSignals.sourcesUsed.join(' & ')} (zero API key required).`,
      nicheFocus: input.niche,
      trends: liveSignals.articles.slice(0, 4).map((article, idx) => ({
        title: article.title,
        why_trending:
          article.source === 'Hacker News'
            ? `Active live Hacker News discussion (${article.points ?? 0} points, ${article.comments ?? 0} comments) around "${subject}".`
            : article.source === 'Google News'
            ? `${article.snippet || 'Breaking coverage'} — trending across global news feeds for "${subject}".`
            : article.snippet || `Key reference surfaced in live search for "${subject}".`,
        platform: input.platforms[idx % Math.max(1, input.platforms.length)] || 'LinkedIn',
        hashtags: tags.slice(0, 4),
        difficulty: idx === 0 ? 'Low' : 'Medium',
        freshness:
          article.source === 'Google News'
            ? article.pubDate || 'Live News'
            : article.source === 'Hacker News'
            ? `Live discussion (${article.points ?? 0} pts)`
            : 'Verified live reference',
        recommendedFormat: idx % 2 === 0 ? 'Carousel' : 'Short-form Video (Reels/Shorts/TikTok)',
        soundOrStyleSuggestion:
          domain === 'cinema'
            ? 'Clean editorial commentary with spoiler-free visual cards'
            : 'Crisp visual breakdown highlighting key takeaways',
      })),
    };
  }

  if (domain === 'cinema') {
    return {
      isLiveSearch,
      statusNote: `Cinema & Entertainment trend angles for "${subject}".`,
      nicheFocus: input.niche,
      trends: [
        {
          title: `Spoiler-Free Breakdown: Fact vs Rumor Around ${subject}`,
          why_trending: 'Viewers engage heavily with creators who verify trending clips/news without posting copyright-striked footage or fake edits.',
          platform: input.platforms.includes('YouTube') ? 'YouTube' : input.platforms[0] || 'Instagram',
          hashtags: tags.slice(0, 4),
          difficulty: 'Low',
          freshness: 'Trending across film & fan communities',
          recommendedFormat: 'Short-form Video (Reels/Shorts/TikTok)',
          soundOrStyleSuggestion: 'Dramatic cinema score underbed with clean "Spoiler-Free" badge',
        },
        {
          title: `Fan Sentiment & Industry Impact of ${subject}`,
          why_trending: 'Comment debates and audience polls around major star updates drive strong algorithmic replies and shares.',
          platform: input.platforms.includes('Twitter') ? 'Twitter' : input.platforms[0] || 'Instagram',
          hashtags: tags.slice(0, 4),
          difficulty: 'Low',
          freshness: 'High engagement velocity today',
          recommendedFormat: 'Text Post',
          soundOrStyleSuggestion: 'Bold still graphic or poll layout',
        },
      ],
    };
  }

  if (domain === 'finance') {
    return {
      isLiveSearch,
      statusNote: 'AI-estimated trading momentum and risk-control signals.',
      nicheFocus: input.niche,
      trends: [
        {
          title: 'Macro Volatility: Central Bank Rate Decisions & CPI Surges',
          why_trending: 'Heightened cross-asset activity across major currencies and commodities around data prints.',
          platform: input.platforms.includes('YouTube') ? 'YouTube' : input.platforms[0] || 'LinkedIn',
          hashtags: ['#ForexTrading', '#MarketVolatility', '#RiskManagement'],
          difficulty: 'Medium',
          freshness: 'Trending within the last 6 hours',
          recommendedFormat: 'Short-form Video (Reels/Shorts/TikTok)',
          soundOrStyleSuggestion: 'News breakdown with chart overlays and tight captions',
        },
      ],
    };
  }

  return {
    isLiveSearch,
    statusNote: `Topic-tailored momentum signals for "${subject}".`,
    nicheFocus: input.niche,
    trends: [
      {
        title: `Practical ${subject} Checklists & Real-World Examples`,
        why_trending: `Audiences exploring ${subject} bookmark and share concise step-by-step breakdowns.`,
        platform: input.platforms[0] || 'LinkedIn',
        hashtags: tags.slice(0, 4),
        difficulty: 'Low',
        freshness: 'Surging this week',
        recommendedFormat: 'Carousel',
        soundOrStyleSuggestion: 'Clean minimalist slide pacing with highlighted takeaways',
      },
      {
        title: `Common ${subject} Misconceptions & What Actually Works`,
        why_trending: 'Specific myth-busting posts drive healthy comment discussion.',
        platform: input.platforms.includes('Twitter') ? 'Twitter' : input.platforms[0] || 'Instagram',
        hashtags: tags.slice(0, 4),
        difficulty: 'Medium',
        freshness: 'Trending now',
        recommendedFormat: 'Text Post',
        soundOrStyleSuggestion: 'Direct delivery with bold key-point captions',
      },
    ],
  };
}

export function simulatePlatformStrategist(
  input: ContentFormData,
  _trends?: TrendScoutOutput,
  liveSignals?: LiveTopicSignals | null
): PlatformStrategistOutput {
  const domain = detectDomain(input);
  const subject = input.topic?.trim() || input.niche;
  const [c1, c2] = getDistinctConcepts(subject, domain, liveSignals);
  const selected = input.platforms.length > 0 ? input.platforms : ['LinkedIn', 'YouTube', 'Instagram', 'Twitter'];

  const ranked = selected.map((platform, idx) => {
    const score = Math.max(64, 95 - idx * 6);
    let reason = '';
    let recommendedContentType = '';
    let audienceMatch = '';
    let keyTactic = '';

    if (domain === 'cinema') {
      if (platform === 'YouTube') {
        reason = `Top search & browse discovery for "${subject}" explainers, Shorts, and safe reaction analysis.`;
        recommendedContentType = '60s YouTube Short + Full Breakdown Video';
        audienceMatch = 'Movie fans, entertainment followers, and regional cinema audiences';
        keyTactic = 'Hook in the first 3 seconds with "Spoiler-Free / Rumor Check" and avoid copyrighted leaked clips.';
      } else if (platform === 'Instagram') {
        reason = `Fastest viral reel & carousel reach across fan pages and entertainment feeds for ${subject}.`;
        recommendedContentType = '9:16 Reel with text overlays + Shareable News Slide';
        audienceMatch = 'Mobile-first cinema fans and pop-culture followers';
        keyTactic = 'Use crisp editorial headlines over official stills or silhouette graphics and ask fans for ratings/reactions.';
      } else if (platform === 'Twitter') {
        reason = `Real-time film buzz center where hashtags and quick breaking threads around ${subject} trend fastest.`;
        recommendedContentType = 'Concise 3-5 Tweet Fact-Check & Buzz Thread';
        audienceMatch = 'Entertainment trackers, fan clubs, and film journalists';
        keyTactic = 'Post a clean timeline separating confirmed studio updates from fan speculation.';
      } else if (platform === 'LinkedIn') {
        reason = `Strong niche angle if framed around ${input.niche} business impact, anti-piracy protection, or marketing hype cycles.`;
        recommendedContentType = 'Industry Analysis Post (Box Office & Digital IP Lesson)';
        audienceMatch = 'Media executives, producers, and marketing professionals';
        keyTactic = `Angle ${subject} around studio IP security, release buzz management, and audience retention.`;
      } else if (platform === 'Reddit') {
        reason = `Deep organic subreddit discussion around ${subject} across movie & regional cinema communities.`;
        recommendedContentType = 'Megathread Breakdown / Fact-Checked Discussion Post';
        audienceMatch = 'Dedicated film buffs and community moderators';
        keyTactic = 'Follow strict subreddit self-promotion/spoiler rules and anchor posts with verified sources.';
      } else {
        reason = `High engagement channel for short reaction clips and fan discussion around ${subject}.`;
        recommendedContentType = 'Short-form Explainer + Audience Poll';
        audienceMatch = 'Entertainment & cinema enthusiasts';
        keyTactic = 'Keep visuals strictly copyright-safe while spotlighting the headline story.';
      }
    } else if (platform === 'LinkedIn') {
      reason = `Strong organic reach for structured ${subject} playbooks highlighting ${c1}.`;
      recommendedContentType = 'Document Carousel (5-7 slides) & Structured Breakdown';
      audienceMatch = input.targetAudience || 'Professionals, practitioners, and decision makers';
      keyTactic = `Lead slide 1 with a concrete "${c1}" insight and invite practitioner comments.`;
    } else if (platform === 'YouTube') {
      reason = `Evergreen search discovery for practical ${subject} tutorials and walkthroughs.`;
      recommendedContentType = '60s Discovery Short + Deep-Dive Walkthrough';
      audienceMatch = `Active learners searching for ${subject}`;
      keyTactic = 'Deliver the core answer in the first 20 seconds and pin a summary comment.';
    } else if (platform === 'Instagram') {
      reason = `High reach via Reels and bookmark-worthy carousel summaries on ${subject}.`;
      recommendedContentType = 'Reel (9:16) with fast cuts & clean slides';
      audienceMatch = 'Mobile-first creators and learners';
      keyTactic = `Open with a 3-second visual hook addressing ${c1}.`;
    } else if (platform === 'Twitter') {
      reason = `Fast conversational velocity for concise ${subject} threads and community debate.`;
      recommendedContentType = 'Thread (4-6 posts) with crisp takeaways';
      audienceMatch = 'Builders, researchers, and fast-moving communities';
      keyTactic = `Share a direct comparison on ${c2} and ask followers how they approach it.`;
    } else if (platform === 'Reddit') {
      reason = `High-intent community discussion and organic Google search indexing across niche subreddits for ${subject}.`;
      recommendedContentType = 'Deep-Dive Text Breakdown / Practical Checklist Post';
      audienceMatch = `Skeptical, detail-oriented practitioners discussing ${subject}`;
      keyTactic = `Lead with zero-fluff value covering ${c1} in the post body and avoid overt promotional links.`;
    } else {
      reason = `Distribution channel to spark community replies around ${subject}.`;
      recommendedContentType = 'Short Explainer or Discussion Post';
      audienceMatch = input.targetAudience || 'Target audience';
      keyTactic = 'Close with a focused question.';
    }

    return {
      platform,
      rank: idx + 1,
      score,
      reason,
      recommendedContentType,
      audienceMatch,
      keyTactic,
    };
  });

  // For cinema topics, rank Instagram / YouTube / Twitter naturally ahead of LinkedIn if present
  if (domain === 'cinema') {
    const cinemaPriority = ['Instagram', 'YouTube', 'Twitter', 'TikTok', 'Facebook', 'Threads', 'LinkedIn'];
    ranked.sort((a, b) => {
      const ia = cinemaPriority.indexOf(a.platform);
      const ib = cinemaPriority.indexOf(b.platform);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    ranked.forEach((item, idx) => {
      item.rank = idx + 1;
      item.score = Math.max(66, 96 - idx * 6);
    });
  }

  return {
    overallStrategySummary:
      domain === 'cinema'
        ? `Break the story fast on ${ranked[0]?.platform || 'Instagram'} & ${ranked[1]?.platform || 'YouTube'} with spoiler-free, copyright-safe commentary on "${subject}", then spark real-time fan debate via ${ranked[2]?.platform || 'Twitter'}.`
        : `Anchor authoritative "${subject}" insights on ${ranked[0]?.platform || 'LinkedIn'}, repurpose "${c1}" highlights into crisp visual clips for ${ranked[1]?.platform || 'Instagram'}, and optimize for ${input.goal}.`,
    primaryRecommendation: ranked[0]?.platform || (domain === 'cinema' ? 'Instagram' : 'LinkedIn'),
    rankedPlatforms: ranked,
    competitorInsights:
      domain === 'cinema'
        ? [
            {
              competitorName: 'Generic Fan & Gossip Accounts',
              commonTactic: 'Repost unverified leaked footage or misleading clickbait thumbnails (high risk of DMCA strikes).',
              counterStrategy: 'Build audience trust with clean, spoiler-free breakdowns, verified context, and zero copyrighted leaks.',
            },
          ]
        : [
            {
              competitorName: `Surface-Level ${input.niche} Accounts`,
              commonTactic: `Share vague surface tips about ${subject} without concrete context.`,
              counterStrategy: `Stand out with specific takeaways covering ${c1} and ${c2}.`,
            },
          ],
    marketWhitespace:
      domain === 'cinema'
        ? `Trustworthy, copyright-safe cinema coverage of ${subject} that separates verified updates from fake social edits.`
        : `Turning "${subject}" into clear, actionable steps (${c1}) instead of generic surface commentary.`,
    channelFunnelStage: input.goal === 'Sales' ? 'Bottom of Funnel (BOFU)' : 'Top of Funnel (TOFU)',
  };
}

function buildLiveNewsBlueprint(
  input: ContentFormData,
  subject: string,
  domain: DomainCategory,
  newsHits: LiveArticleHit[],
  wikiContext: string,
  tags: string[],
  cta: string,
  feedbackNote: string,
  resourceTag: string
): ContentArchitectOutput {
  const lead = newsHits[0];
  const second = newsHits[1];
  const third = newsHits[2];

  const publishers = Array.from(
    new Set(newsHits.map((n) => n.publisher).filter((p): p is string => Boolean(p)))
  ).slice(0, 3);
  const sourcesSummary = publishers.length > 0 ? publishers.join(', ') : 'Live News Sources';

  const leadAttr = lead.publisher ? `${lead.publisher}` : 'Breaking news';
  const hook = `${leadAttr}${lead.pubDate ? ` (${lead.pubDate})` : ''} reported: "${lead.title}" — here is what you need to know.`;

  const hookVariations: string[] = [];
  if (second) {
    hookVariations.push(`${second.publisher || 'Update'}: "${second.title}" — breaking down the full story on ${subject}.`);
  }
  if (third) {
    hookVariations.push(`Why ${subject} is trending right now: ${third.title}.`);
  }
  if (hookVariations.length === 0) {
    hookVariations.push(`Everything happening right now around ${subject}, summarized in 60 seconds.`);
  }

  const newsBullets = newsHits.slice(0, 4).map((n) => {
    const src = n.publisher ? `${n.publisher}${n.pubDate ? ` • ${n.pubDate}` : ''}` : 'Live Report';
    return `[${src}] ${n.title}`;
  });

  const domainTakeawayLine =
    domain === 'cinema'
      ? 'Important reminder for creators & fans: cover verified news commentary and official promo stills only—avoid reposting raw leaked clips to prevent copyright strikes.'
      : domain === 'finance'
      ? 'Monitor market volatility and liquidity conditions closely around breaking announcements.'
      : domain === 'tech'
      ? 'Verify affected versions, audit dependencies, and monitor official upstream advisories.'
      : `Stay focused on verified updates from primary sources before acting on early headlines.`;

  const scriptLines = [
    `[00:00 - 00:05] HOOK:\n"${hook}"`,
    `[00:05 - 00:25] LIVE REPORTED DEVELOPMENTS (${sourcesSummary}):\n${newsHits
      .slice(0, 3)
      .map(
        (n, i) =>
          `${i + 1}. ${n.publisher || 'Report'}${n.pubDate ? ` (${n.pubDate})` : ''}: ${n.title}`
      )
      .join('\n')}${wikiContext ? `\n\nBackground context: ${wikiContext}` : ''}`,
    `[00:25 - 00:45] CREATOR TAKEAWAY:\n"${domainTakeawayLine}"`,
    `[00:45 - 01:00] CALL TO ACTION:\n"${cta}."`,
  ].join('\n\n');

  const checklist = [
    `Cite live reporting sources accurately (${sourcesSummary})`,
    domain === 'cinema'
      ? 'Use official promotional stills or commentary graphics only—never upload raw leaked footage/audio'
      : 'Keep headline overlay text crisp and legible above mobile captions',
    'Pin a top comment summarizing the latest updates and asking viewers for their take',
  ];

  return {
    idea: `${subject}: Live News Briefing (${lead.publisher || 'Breaking Coverage'})${feedbackNote}`,
    format:
      input.formatPreference && input.formatPreference !== 'Auto / Best Fit'
        ? input.formatPreference
        : '60s Breaking News Explainer + Summary Carousel',
    hook,
    hookVariations,
    fullScriptOrOutline: scriptLines,
    caption: `Latest updates on ${subject} (${sourcesSummary}):\n\n${newsHits
      .slice(0, 3)
      .map((n) => `• ${n.title} — ${n.publisher || 'News'}${n.pubDate ? ` (${n.pubDate})` : ''}`)
      .join('\n')}${wikiContext ? `\n\nContext: ${wikiContext}` : ''}\n\n${cta}\n\n${tags.join(' ')}`,
    hashtags: tags,
    callToAction: cta,
    formatGuidance: `Open immediately with the headline screenshot or source badge (${leadAttr}) in the first 3 seconds, followed by crisp multi-source cards.${resourceTag}`,
    videoScenes: [
      {
        sceneNumber: 1,
        durationSeconds: 4,
        visualPrompt: `Creator on camera beside headline card: "${lead.title}".`,
        onScreenText: `${leadAttr}: Breaking Update`,
        audioMusicSuggestion: 'Crisp newsroom pulse with clear voiceover',
        editingTips: 'Highlight source badge cleanly at top corner.',
      },
      {
        sceneNumber: 2,
        durationSeconds: 20,
        visualPrompt: `Scrolling source-attributed headline cards (${sourcesSummary}).`,
        onScreenText: second ? second.title.slice(0, 64) : `Latest Updates on ${subject}`,
        audioMusicSuggestion: 'Steady rhythmic ambient beat',
        editingTips: 'Cut cleanly between each reported development every 4–5 seconds.',
      },
      {
        sceneNumber: 3,
        durationSeconds: 22,
        visualPrompt: wikiContext
          ? `Context graphic summarizing: ${wikiContext.slice(0, 100)}`
          : 'Key takeaway card breaking down what comes next.',
        onScreenText: 'What Happens Next',
        audioMusicSuggestion: 'Subtle transition whooshes per takeaway',
        editingTips: 'Keep text concise (under 15 words per frame).',
      },
      {
        sceneNumber: 4,
        durationSeconds: 14,
        visualPrompt: 'Engaging outro screen asking viewers to share their thoughts.',
        onScreenText: cta.slice(0, 56),
        audioMusicSuggestion: 'Clean warm fade-out',
        editingTips: 'Keep bottom 20% unobstructed for platform buttons.',
      },
    ],
    textPostStructure: {
      headline: `${subject}: Latest Live Developments (${sourcesSummary})`,
      bodyParagraphs: [
        wikiContext || `Fresh coverage around ${subject} has sparked major discussion across ${sourcesSummary}.`,
        domainTakeawayLine,
      ],
      bulletPoints: newsBullets,
      closingThought: `Following verified reporting from ${sourcesSummary} keeps audiences accurately informed.`,
    },
    productionChecklist: checklist,
  };
}

export function simulateContentArchitect(
  input: ContentFormData,
  _trends?: TrendScoutOutput,
  _strategist?: PlatformStrategistOutput,
  liveSignals?: LiveTopicSignals | null
): ContentArchitectOutput {
  const domain = detectDomain(input);
  const subject = input.topic?.trim() || input.niche;
  const feedbackNote = input.feedbackInstruction?.trim()
    ? ` [Refined: ${input.feedbackInstruction.trim()}]`
    : '';
  const resourceTag = input.businessResource?.trim()
    ? ` • Grounded in: ${input.businessResource.split('(')[0].trim()}`
    : '';

  const tags = buildTopicSlugTags(subject, input.niche, domain, liveSignals);
  const cta = getGoalCallToAction(input.goal, subject, domain);
  const [c1, c2, c3] = getDistinctConcepts(subject, domain, liveSignals);

  const newsHits = (liveSignals?.articles || []).filter((a) => a.source === 'Google News');
  const hnTopic = liveSignals?.articles?.find((a) => a.source === 'Hacker News');
  const wikiTopic = liveSignals?.articles?.find((a) => a.source === 'Wikipedia');
  const wikiContext = wikiTopic?.snippet || '';

  // Prioritize live breaking Google News stories for ANY topic/industry when available
  if (newsHits.length > 0) {
    return buildLiveNewsBlueprint(
      input,
      subject,
      domain,
      newsHits,
      wikiContext,
      tags,
      cta,
      feedbackNote,
      resourceTag
    );
  }

  // 1. CINEMA & ENTERTAINMENT DOMAIN
  if (domain === 'cinema') {
    const isLeakOrRumor = /\b(leak|leaks|leaked|rumor|spoiler)\b/i.test(subject);
    const contextParagraph = wikiContext
      ? wikiContext
      : `Social feeds are flooded with unverified edits and heated fan speculation around ${subject}.`;

    const hook = isLeakOrRumor
      ? `Before you believe every viral clip of "${subject}" on your feed—here is what is actually real vs rumor.`
      : `Everyone in the ${input.niche} is talking about "${subject}" right now—here is the complete breakdown in 60 seconds.`;

    return {
      idea: `${subject}: Spoiler-Free Breakdown & Fan Pulse${feedbackNote}`,
      format:
        input.formatPreference && input.formatPreference !== 'Auto / Best Fit'
          ? input.formatPreference
          : '60s Cinema Reel / Short + Shareable Update Graphic',
      hook,
      hookVariations: [
        isLeakOrRumor
          ? `Wait before reposting that "${subject}" clip—3 quick things fans need to know first.`
          : `Why "${subject}" just took over trending cinema feeds today.`,
        wikiTopic
          ? `${wikiTopic.title} buzz explained: separating confirmed news from fan theories.`
          : `Fans are split on "${subject}"—here is the real story behind the buzz.`,
      ],
      fullScriptOrOutline: `[00:00 - 00:05] HOOK:
"${hook}"

[00:05 - 00:22] WHAT'S HAPPENING RIGHT NOW:
"${contextParagraph} In the middle of massive hype, viral clips spread faster than official confirmations."

[00:22 - 00:45] 3 KEY POINTS FOR FANS & CREATORS:
"1. Fact vs Edit: Check whether clips match official production frames or fan-made AI/remixes.
2. Copyright Warning: Never re-upload raw leaked audio/footage—studios issue instant DMCA strikes.
3. Official Watch: Expect clarity only from the official production house or star handles."

[00:45 - 01:00] CALL TO ACTION:
"${cta}."`,
      caption: `${subject} is everywhere right now—but here is the spoiler-free context worth knowing before you share.\n\n${contextParagraph}\n\nQuick takeaways:\n• Separate verified studio info from viral fan edits\n• Protect your page by avoiding raw leaked footage (DMCA risk)\n• Keep watch for the next official announcement\n\n${cta}\n\n${tags.join(' ')}`,
      hashtags: tags,
      callToAction: cta,
      formatGuidance: `Vertical 9:16 (1080x1920) editorial commentary using official promotional posters or clean blurred graphics only—do NOT use unauthorized leaked video/audio.${resourceTag}`,
      videoScenes: [
        {
          sceneNumber: 1,
          durationSeconds: 4,
          visualPrompt: `Creator on camera with stylized official-poster silhouette and bold headline card reading "${subject}".`,
          onScreenText: isLeakOrRumor ? 'Leak Buzz: Real vs Fake?' : `${subject} Explained`,
          audioMusicSuggestion: 'Tense cinematic riser fading into crisp voiceover',
          editingTips: 'Add clear "Spoiler-Free Commentary" badge in top corner.',
        },
        {
          sceneNumber: 2,
          durationSeconds: 18,
          visualPrompt: 'Timeline graphics showing trending social buzz alongside verified background context.',
          onScreenText: 'What Happened & Official Context',
          audioMusicSuggestion: 'Steady cinematic ambient beat',
          editingTips: 'Highlight verified info in green and unconfirmed rumors in amber.',
        },
        {
          sceneNumber: 3,
          durationSeconds: 23,
          visualPrompt: 'Three clean editorial overlay cards covering fact-checking, DMCA copyright safety, and release hype.',
          onScreenText: '3 Things Every Fan Should Know',
          audioMusicSuggestion: 'Clean subtle transition whooshes',
          editingTips: 'Keep text concise and legible above bottom captions.',
        },
        {
          sceneNumber: 4,
          durationSeconds: 15,
          visualPrompt: 'Engaging outro card inviting fan hype ratings and comments.',
          onScreenText: 'Hype Check: Comment Below',
          audioMusicSuggestion: 'Warm dramatic resolve',
          editingTips: 'Pin a question comment immediately on upload.',
        },
      ],
      textPostStructure: {
        headline: `${subject}: Separating Verified Updates From Viral Rumors`,
        bodyParagraphs: [
          contextParagraph,
          `Whenever a high-profile project trends, edited clips and speculation flood timelines—making verified, spoiler-free reporting stand out immediately.`,
        ],
        bulletPoints: [
          `Verify official handles before amplifying unconfirmed "${subject}" clips`,
          'Avoid reposting leaked footage or audio to protect accounts from copyright strikes',
          'Focus discussion on fan expectations, cast/crew buzz, and confirmed milestones',
        ],
        closingThought: `Respecting the creators while keeping fans accurately informed is how cinema pages build long-term trust.`,
      },
      productionChecklist: [
        'Use only official promotional stills or original commentary graphics—never upload raw leaked clips (prevents copyright strikes)',
        'Label clearly as "Spoiler-Free / Rumor Watch" so followers trust your coverage',
        'Ask a direct fan-opinion poll or question in the first comment to boost replies',
      ],
    };
  }

  // 2. FINANCE DOMAIN
  if (domain === 'finance' && !liveSignals?.articles?.length) {
    return {
      idea: `${subject}: Capital Protection & Risk Playbook${feedbackNote}`,
      format:
        input.formatPreference && input.formatPreference !== 'Auto / Best Fit'
          ? input.formatPreference
          : '60s High-Energy Reel / Short + 6-Slide Carousel',
      hook: '90% of retail traders don’t lose because their strategy is wrong—they lose because of execution discipline and position sizing.',
      hookVariations: [
        `Why approaching ${subject} without strict downside limits fails most sessions.`,
        'The exact 1% risk-per-trade rule used to protect capital during high volatility.',
      ],
      fullScriptOrOutline: `[00:00 - 00:05] HOOK:\n"Most participants obsess over entry signals while ignoring position sizing and spread impact."\n\n[00:05 - 00:30] PROBLEM:\n"During volatile macro windows, oversized positions and emotional exits break risk-reward before a setup plays out."\n\n[00:30 - 00:50] ACTIONABLE RULES:\n"1. Cap risk at 1%.\n2. Respect pre-defined invalidation.\n3. Monitor liquidity ahead of major news."\n\n[00:50 - 01:00] CTA:\n"${cta}"`,
      caption: `In volatile markets, risk control matters more than predicting every move.\n\n${cta}\n\n${tags.join(' ')}`,
      hashtags: tags,
      callToAction: cta,
      formatGuidance: `Vertical 9:16 aspect ratio (1080x1920). Keep cuts tight and include a clear risk reminder.${resourceTag}`,
      videoScenes: [
        {
          sceneNumber: 1,
          durationSeconds: 3,
          visualPrompt: 'Host at desk with clean chart overlay in background.',
          onScreenText: 'Why Risk Discipline Wins',
          audioMusicSuggestion: 'Crisp pulse with clear voiceover',
          editingTips: 'Bold kinetic subtitle on first line.',
        },
        {
          sceneNumber: 2,
          durationSeconds: 20,
          visualPrompt: 'Comparison of disciplined 1% sizing vs oversized drawdowns.',
          onScreenText: 'The 1% Risk Rule Explained',
          audioMusicSuggestion: 'Steady rhythmic underbed',
          editingTips: 'Highlight key numbers cleanly.',
        },
      ],
      textPostStructure: {
        headline: `${subject}: Risk & Execution Discipline Framework`,
        bodyParagraphs: [
          'Most participants spend hours tweaking indicators while overlooking position sizing and spread costs.',
          'Consistent longevity comes from pre-defined risk ceilings and calm execution.',
        ],
        bulletPoints: ['Strict per-position risk ceiling', 'Pre-news liquidity awareness', 'Written post-session review'],
        closingThought: 'Protect downside first so your edge has room to compound.',
      },
      productionChecklist: [
        'Keep voiceover clear (-6dB) with background track ducked (-22dB)',
        'Include legible risk note in closing frame',
        'Export 1080x1920 vertical cut for Reels/Shorts',
      ],
    };
  }

  // 3. TECH / SECURITY / SOFTWARE DOMAIN
  if (domain === 'tech') {
    const liveContextLine = hnTopic
      ? `A live Hacker News discussion ("${hnTopic.title}", ${hnTopic.points ?? 0} points) highlights how real teams handle this.`
      : wikiContext
      ? wikiContext
      : `Small overlooked blind spots around ${c1} often lead to real bugs or security issues in shipping apps.`;

    const hook = hnTopic
      ? `A live thread with ${hnTopic.points ?? 0}+ upvotes shows why ${subject} breaks when teams overlook ${c1}.`
      : `Most engineering teams treat ${subject} as an afterthought—until ${c1} breaks in production.`;

    return {
      idea: `${subject}: Practical Engineering Guide${feedbackNote}`,
      format:
        input.formatPreference && input.formatPreference !== 'Auto / Best Fit'
          ? input.formatPreference
          : '60s Explainer Video + 6-Slide Carousel',
      hook,
      hookVariations: [
        `The 5-minute ${subject} checklist every developer should run before deploying.`,
        wikiTopic
          ? `What "${wikiTopic.title}" teaches modern teams about getting ${subject} right.`
          : `3 mistakes developers still make with ${subject} in 2026.`,
      ],
      fullScriptOrOutline: `[00:00 - 00:05] HOOK:\n"${hook}"\n\n[00:05 - 00:22] LIVE CONTEXT & THE PROBLEM:\n"${liveContextLine} Relying solely on framework defaults leaves exposure around ${c2} and ${c3}."\n\n[00:22 - 00:45] THE 3-STEP CHECKLIST:\n"Step 1 — Audit ${c1} right at entry boundaries.\nStep 2 — Harden ${c2} with safe defaults.\nStep 3 — Automate ${c3} inside CI before every release."\n\n[00:45 - 01:00] CALL TO ACTION:\n"${cta}."`,
      caption: `${subject} works best when fundamentals around ${c1} and ${c2} are repeatable.\n\n${liveContextLine}\n\n3 quick wins today:\n• Audit ${c1}\n• Enforce safe defaults for ${c2}\n• Automate ${c3} in CI\n\n${cta}\n\n${tags.join(' ')}`,
      hashtags: tags,
      callToAction: cta,
      formatGuidance: `Show clean high-contrast code snippets or diagrams in the first 3 seconds with tight bullets.${resourceTag}`,
      videoScenes: [
        {
          sceneNumber: 1,
          durationSeconds: 4,
          visualPrompt: `Creator looking into camera with clean headline highlighting ${subject}.`,
          onScreenText: `Your ${subject} Blind Spot`,
          audioMusicSuggestion: 'Modern synth pulse, crisp vocal clarity',
          editingTips: 'Tight punch-in zoom at second 2 with bold subtitles.',
        },
        {
          sceneNumber: 2,
          durationSeconds: 18,
          visualPrompt: `Side-by-side comparison of risky pattern vs hardened ${subject} code.`,
          onScreenText: `Fixing ${c1}`,
          audioMusicSuggestion: 'Steady Lo-Fi tech beat',
          editingTips: 'Red highlight on risky line, green check on fix.',
        },
        {
          sceneNumber: 3,
          durationSeconds: 23,
          visualPrompt: `Animated 3-step checklist covering ${c1}, ${c2}, and ${c3}.`,
          onScreenText: `3-Step ${subject} Audit`,
          audioMusicSuggestion: 'Subtle pop cues on each checklist card',
          editingTips: 'Leave pause spacing so viewers can screenshot.',
        },
        {
          sceneNumber: 4,
          durationSeconds: 15,
          visualPrompt: 'Summary card with clear CTA above bottom margin.',
          onScreenText: `Save This ${subject} Guide`,
          audioMusicSuggestion: 'Warm clean outro fade',
          editingTips: 'Keep bottom 20% clear for platform UI overlays.',
        },
      ],
      textPostStructure: {
        headline: `${subject}: Key Engineering Lessons on ${c1}`,
        bodyParagraphs: [
          liveContextLine,
          `Adding lightweight checks around ${c1}, ${c2}, and ${c3} catches common regressions early without slowing delivery.`,
        ],
        bulletPoints: [
          `Audit ${c1} at untrusted boundaries`,
          `Standardize ${c2} with safe defaults`,
          `Automate ${c3} checks inside CI/CD`,
        ],
        closingThought: `Making ${subject} automatic beats manual heroics after an incident.`,
      },
      productionChecklist: [
        `Verify all code snippets for ${subject} are accurate and readable on mobile`,
        'Keep slide text concise (under 15 words per point)',
        'Pin a summary resource comment right after publishing',
      ],
    };
  }

  // 4. GENERAL CREATOR / ANY OTHER INDUSTRY
  const generalContext = wikiContext
    ? wikiContext
    : `People following ${input.niche} are actively looking for clear, practical perspectives on ${subject} without generic fluff.`;

  return {
    idea: `${subject}: High-Value Creator Breakdown${feedbackNote}`,
    format:
      input.formatPreference && input.formatPreference !== 'Auto / Best Fit'
        ? input.formatPreference
        : '60s Short-Form Video + 5-Slide Carousel',
    hook: `Most conversations around ${subject} miss the single biggest detail that actually matters right now.`,
    hookVariations: [
      `Everything you need to know about ${subject} in under 60 seconds.`,
      `3 quick insights about ${subject} that most people in ${input.niche} overlook.`,
    ],
    fullScriptOrOutline: `[00:00 - 00:05] HOOK:\n"Everyone is talking about ${subject}—but here is what actually stands out."\n\n[00:05 - 00:22] CONTEXT:\n"${generalContext}"\n\n[00:22 - 00:45] 3 KEY TAKEAWAYS:\n"1. Start with ${c1} so your audience immediately sees why it matters.\n2. Focus on ${c2} instead of surface noise.\n3. Watch ${c3} as this story or trend develops."\n\n[00:45 - 01:00] CALL TO ACTION:\n"${cta}."`,
    caption: `Here is a quick, no-fluff look at ${subject} in ${input.niche}.\n\n${generalContext}\n\nKey takeaways:\n• Understand ${c1}\n• Pay attention to ${c2}\n• Track ${c3}\n\n${cta}\n\n${tags.join(' ')}`,
    hashtags: tags,
    callToAction: cta,
    formatGuidance: `Open with a strong curiosity line in the first 3 seconds, pair with clean visual cards, and end on a conversation-starting question.${resourceTag}`,
    videoScenes: [
      {
        sceneNumber: 1,
        durationSeconds: 4,
        visualPrompt: `Creator looking straight to camera with clean title banner: "${subject}".`,
        onScreenText: `${subject}: Key Breakdown`,
        audioMusicSuggestion: 'Upbeat modern background pulse',
        editingTips: 'Punch-in zoom on first phrase with bold captions.',
      },
      {
        sceneNumber: 2,
        durationSeconds: 20,
        visualPrompt: 'Dynamic visual cards illustrating key context and headline points.',
        onScreenText: 'What Matters Most Here',
        audioMusicSuggestion: 'Consistent rhythmic music underbed',
        editingTips: 'Switch shots or B-roll every 3 seconds to keep attention high.',
      },
      {
        sceneNumber: 3,
        durationSeconds: 22,
        visualPrompt: 'Numbered 1-2-3 takeaway graphics animating cleanly beside presenter.',
        onScreenText: '3 Quick Takeaways',
        audioMusicSuggestion: 'Subtle crisp pop cues on each point',
        editingTips: 'Allow a 1-second pause on slide 3 for screenshot saves.',
      },
      {
        sceneNumber: 4,
        durationSeconds: 14,
        visualPrompt: 'Clean outro card inviting comments and shares.',
        onScreenText: 'What Do You Think? Comment Below',
        audioMusicSuggestion: 'Warm clean fade-out',
        editingTips: 'Keep bottom 20% clear for platform UI elements.',
      },
    ],
    textPostStructure: {
      headline: `${subject}: 3 Things Worth Knowing Today`,
      bodyParagraphs: [
        generalContext,
        `Breaking complex updates in ${input.niche} down into clear takeaways helps readers stay informed without scrolling through noise.`,
      ],
      bulletPoints: [
        `Core background on ${subject}`,
        `Why ${c2} matters more than surface headlines`,
        `What to keep an eye on next`,
      ],
      closingThought: `Clarity beats clickbait every single time—share your perspective in the comments.`,
    },
    productionChecklist: [
      `Confirm any facts or references to ${subject} are accurate and up to date`,
      'Keep captions clear and scannable on small mobile screens',
      'Engage with the first 10 comments within 15 minutes of posting',
    ],
  };
}

export function simulateTimingOptimizer(input: ContentFormData): TimingOptimizerOutput {
  const domain = detectDomain(input);
  const platforms = input.platforms.length > 0 ? input.platforms : ['LinkedIn', 'YouTube', 'Instagram'];

  const platformSchedules = platforms.map((p) => ({
    platform: p,
    weeklyPostingFrequency: domain === 'cinema' ? '4-6 timely posts weekly around trending releases' : '3-4 times per week',
    avoidHours: 'Late night local (12:00 AM - 05:30 AM)',
    slots: [
      {
        slotNumber: 1,
        dayOfWeek: 'Tuesday',
        timeLocal: domain === 'cinema' ? '06:00 PM' : '08:30 AM',
        timeAudienceRegion: domain === 'cinema' ? '06:00 PM Prime Evening Feed' : '09:00 AM Morning Focus Window',
        reasoning:
          domain === 'cinema'
            ? 'Peak evening leisure window when film fans check trailers, news updates, and Reels.'
            : 'Morning focus window when target readers check industry updates before deep work.',
        expectedPeakTraffic: 'Peak Tier A (Top 5% weekly velocity)',
      },
      {
        slotNumber: 2,
        dayOfWeek: 'Thursday',
        timeLocal: '01:15 PM',
        timeAudienceRegion: '01:15 PM Midday Break',
        reasoning: 'Midday browsing surge across mobile and social timelines.',
        expectedPeakTraffic: 'Peak Tier A',
      },
      {
        slotNumber: 3,
        dayOfWeek: domain === 'cinema' ? 'Saturday' : 'Friday',
        timeLocal: '07:30 PM',
        timeAudienceRegion: '07:30 PM Weekend Prime',
        reasoning:
          domain === 'cinema'
            ? 'Weekend entertainment surge with maximum share and comment activity around cinema releases.'
            : 'End-of-week reflection window with high save and video completion rates.',
        expectedPeakTraffic: 'High Tier B',
      },
    ],
  }));

  return {
    userTimezone: input.timezone || 'UTC+05:30',
    audienceRegion: input.region || 'Global / Worldwide',
    suggestedFrequency: domain === 'cinema' ? '4-6 Timely Updates Weekly' : '3-4 Consistent Posts Weekly',
    bestDaysOverall: domain === 'cinema' ? ['Thursday', 'Friday', 'Saturday'] : ['Tuesday', 'Wednesday', 'Thursday'],
    platformSchedules,
  };
}

export function simulateEngagementPredictor(
  input: ContentFormData,
  _contentPlan?: ContentArchitectOutput,
  liveSignals?: LiveTopicSignals | null
): EngagementPredictorOutput {
  const domain = detectDomain(input);
  const subject = input.topic?.trim() || input.niche;
  const tags = buildTopicSlugTags(subject, input.niche, domain, liveSignals);
  const hasLiveGrounding = Boolean(liveSignals && liveSignals.articles.length > 0);
  const hasSpecificTopic = Boolean(input.topic?.trim());
  const [c1] = getDistinctConcepts(subject, domain, liveSignals);

  const hookStrength = hasLiveGrounding ? 93 : domain === 'cinema' ? 91 : 89;
  const clarity = 92;
  const trendFit = hasLiveGrounding ? 94 : domain === 'cinema' ? 90 : 84;
  const platformFit = Math.min(95, 86 + (input.platforms?.length || 1) * 2);
  const ctaStrength = input.goal === 'Engagement' || input.goal === 'Leads' ? 91 : 88;
  const originality = hasSpecificTopic ? 90 : 85;
  const overallScore = Math.round(
    (hookStrength + clarity + trendFit + platformFit + ctaStrength + originality) / 6
  );

  return {
    overallScore,
    disclaimer: 'Predictions are AI estimates, not guarantees.',
    subScores: {
      hookStrength,
      clarity,
      trendFit,
      platformFit,
      ctaStrength,
      originality,
    },
    predictedEngagementRate: {
      low: hasLiveGrounding ? 4.4 : 3.6,
      expected: hasLiveGrounding ? 7.9 : 6.4,
      high: hasLiveGrounding ? 13.4 : 11.2,
    },
    estimatedReachTier: overallScore >= 90 ? 'High Impact (50k - 250k)' : 'Growing (10k - 50k)',
    confidence: hasLiveGrounding ? 'High' : 'Medium',
    strengths: [
      hasLiveGrounding
        ? `Grounded in live web signals (${liveSignals!.sourcesUsed.join(' & ')}) relevant to ${subject}.`
        : `Focused directly on ${subject} for ${input.niche} audiences.`,
      domain === 'cinema'
        ? 'Avoids DMCA-risky leaked footage while capturing high-interest audience buzz.'
        : `Actionable structure highlights ${c1} cleanly.`,
      `Tailored CTA aligned with your ${input.goal} objective across ${(input.platforms || []).length || 1} platforms.`,
    ],
    topImprovements: [
      {
        issue: `Viewers skimming ${subject} respond best when context appears immediately in frame 1.`,
        fix: `Put a crisp 4-word headline badge at the top of the opening slide or first 2 seconds.`,
        potentialScoreLift: 3,
      },
      {
        issue: 'Hashtag distribution can balance niche search terms and broader trending tags.',
        fix: `Lead with specific tags (${tags.slice(0, 2).join(', ')}) in the opening caption block.`,
        potentialScoreLift: 2,
      },
      {
        issue: 'A/B testing two opening hooks lifts early comment velocity.',
        fix: `Test a direct fan/audience question hook alongside your primary headline.`,
        potentialScoreLift: 2,
      },
    ],
  };
}

/**
 * Universal dispatcher for zero-key / simulation AI calls.
 * Accepts optional liveSignals gathered from public CORS web APIs.
 */
export function generateSimulatedResponse<T>(options: {
  system: string;
  prompt: string;
  schema: any;
  liveSignals?: LiveTopicSignals | null;
}): T {
  const sys = (options.system || '').toLowerCase();
  const promptLower = (options.prompt || '').toLowerCase();

  const nicheMatch = options.prompt.match(/Niche:?\s*([^\n\r]+)/i);
  const topicMatch = options.prompt.match(/(?:Core )?Topic(?:\s*\/\s*(?:Idea|Premise))?:?\s*([^\n\r]+)/i);
  const audienceMatch = options.prompt.match(/Target Audience:?\s*([^\n\r]+)/i);
  const platformsMatch = options.prompt.match(/(?:Selected |All )?Platforms:?\s*([^\n\r]+)/i);
  const goalMatch = options.prompt.match(/(?:Campaign |Content |User )?Goal:?\s*([^\n\r]+)/i);
  const regionMatch = options.prompt.match(/(?:Target Audience )?Region:?\s*([^\n\r]+)/i);
  const timezoneMatch = options.prompt.match(/User Timezone:?\s*([^\n\r]+)/i);
  const toneMatch = options.prompt.match(/Tone:?\s*([^\n\r]+)/i);
  const languageMatch = options.prompt.match(/Language:?\s*([^\n\r]+)/i);
  const resourceMatch = options.prompt.match(/(?:Incorporated )?Business Resource[^:]*:\s*([^\n\r]+)/i);
  const feedbackMatch = options.prompt.match(/(?:User )?(?:Feedback|Refinement)[^:]*:\s*([^\n\r]+)/i);

  const rawTopic = topicMatch ? topicMatch[1].trim() : '';
  const cleanedTopic =
    /^(?:generate the highest-performing|explore highest-potential|high-converting niche topic)/i.test(rawTopic)
      ? ''
      : rawTopic;

  const fallbackInput: ContentFormData = {
    topic: cleanedTopic,
    niche: nicheMatch ? nicheMatch[1].trim() : cleanedTopic || 'Tech & AI Tools',
    targetAudience: audienceMatch
      ? audienceMatch[1].trim()
      : 'Creators and digital professionals',
    goal: (goalMatch ? goalMatch[1].trim() : 'Awareness') as any,
    platforms: platformsMatch
      ? (platformsMatch[1]
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean) as any)
      : ['LinkedIn', 'YouTube', 'Instagram', 'Twitter'],
    region: regionMatch ? regionMatch[1].trim() : 'Global / Worldwide',
    timezone: timezoneMatch ? timezoneMatch[1].trim() : 'UTC+05:30',
    tone: (toneMatch ? toneMatch[1].trim() : 'Educational') as any,
    language: languageMatch ? languageMatch[1].trim() : 'English (US)',
    formatPreference: 'Auto / Best Fit',
    businessResource: resourceMatch ? resourceMatch[1].trim() : undefined,
    feedbackInstruction: feedbackMatch ? feedbackMatch[1].trim() : undefined,
  };

  let simulated: unknown;
  const liveSignals = options.liveSignals || null;

  if (sys.includes('trendscout')) {
    simulated = simulateTrendScout(fallbackInput, !promptLower.includes('live search mode: off'), liveSignals);
  } else if (sys.includes('platformstrategist')) {
    simulated = simulatePlatformStrategist(fallbackInput, undefined, liveSignals);
  } else if (sys.includes('timingoptimizer')) {
    simulated = simulateTimingOptimizer(fallbackInput);
  } else if (sys.includes('engagementpredictor')) {
    simulated = simulateEngagementPredictor(fallbackInput, undefined, liveSignals);
  } else if (sys.includes('contentarchitect')) {
    simulated = simulateContentArchitect(fallbackInput, undefined, undefined, liveSignals);
  } else if (promptLower.includes('rankedplatforms')) {
    simulated = simulatePlatformStrategist(fallbackInput, undefined, liveSignals);
  } else if (promptLower.includes('platformschedules') || promptLower.includes('postingslot')) {
    simulated = simulateTimingOptimizer(fallbackInput);
  } else if (promptLower.includes('overallscore') && promptLower.includes('subscores')) {
    simulated = simulateEngagementPredictor(fallbackInput, undefined, liveSignals);
  } else if (promptLower.includes('nichefocus') && promptLower.includes('isLiveSearch'.toLowerCase())) {
    simulated = simulateTrendScout(fallbackInput, true, liveSignals);
  } else {
    simulated = simulateContentArchitect(fallbackInput, undefined, undefined, liveSignals);
  }

  if (options.schema && typeof options.schema.parse === 'function') {
    return options.schema.parse(simulated) as T;
  }

  return simulated as T;
}
