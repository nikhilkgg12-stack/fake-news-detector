/**
 * VeriLens Stage 1 Local Linguistic & Stylometric Analyzer
 *
 * Zero-API, deterministic, rule-based media forensics module.
 * Evaluates raw text based on stylometric markers:
 * - Sensational & clickbait phrasing
 * - Punctuation density (repeated exclamation/question marks)
 * - Uppercase word ratio (excluding short standard acronyms)
 * - Vague attribution phrases
 * - Verifiable reporting cues (dates, percentages, accredited named bodies)
 * - Short or limited context detection
 */

export type Stage1Verdict =
  | 'Likely Credible'
  | 'Needs Verification'
  | 'High Sensationalism / Risk';

export type Stage1Confidence = 'Low' | 'Medium' | 'High';

export interface TriggeredSignal {
  id: string;
  name: string;
  category:
    | 'sensationalism_clickbait'
    | 'punctuation_density'
    | 'excessive_caps'
    | 'vague_attribution'
    | 'verifiable_reporting_cue'
    | 'short_context';
  description: string;
  severity: 'positive' | 'info' | 'warning' | 'critical';
  impact: number; // positive increases risk, negative decreases risk (enhances credibility)
  matches: string[];
}

export interface Stage1Metrics {
  wordCount: number;
  charCount: number;
  uppercaseWordCount: number;
  uppercaseRatio: number; // percentage of non-acronym words in ALL CAPS
  exclamationCount: number;
  questionCount: number;
  punctuationDensity: number;
  vagueAttributionCount: number;
  verifiableCuesCount: number;
  sensationalPhrasesCount: number;
  isShortContext: boolean;
}

export interface Stage1AnalysisResult {
  riskScore: number; // 0 (lowest risk, high stylometric credibility) to 100 (extreme risk/sensationalism)
  credibilityScore: number; // 100 - riskScore
  verdict: Stage1Verdict;
  confidence: Stage1Confidence;
  signals: TriggeredSignal[];
  metrics: Stage1Metrics;
  disclaimer: string;
  timestamp: string;
}

// Common legitimate acronyms and initialisms that should not be flagged as "shouting"
const LEGITIMATE_ACRONYMS = new Set([
  'NASA',
  'WHO',
  'UN',
  'EU',
  'US',
  'USA',
  'UK',
  'FBI',
  'CIA',
  'NATO',
  'CDC',
  'FDA',
  'IMF',
  'WTO',
  'BBC',
  'AFP',
  'AP',
  'Reuters',
  'JWST',
  'COVID',
  'SARS',
  'DNA',
  'RNA',
  'AI',
  'NLP',
  'GDP',
  'GOP',
  'CEO',
  'CFO',
  'CTO',
  'MD',
  'PHD',
  'ID',
  'IP',
  'URL',
  'HTTP',
  'HTTPS',
  'API',
  'SSRF',
  'IFCN',
  'GDELT',
  'ESA',
]);

// 1. Sensationalist & Clickbait Phrasing Patterns
const SENSATIONAL_PATTERNS: Array<{ regex: RegExp; name: string; reason: string; severity: 'warning' | 'critical'; impact: number }> = [
  {
    regex: /\b(shocking\s+discovery|bombshell|unbelievable|mind-blowing|jaw-dropping|you won'?t believe|explosive revelation|total fraud)\b/gi,
    name: 'Sensationalist Shock-Value Language',
    reason: 'Sensational framing provokes emotional alarm rather than measured analytical reading.',
    severity: 'warning',
    impact: 18,
  },
  {
    regex: /\b(share before it'?s deleted|share before they ban|wake up people|spread the word fast|act now before it'?s too late|urgent warning|warning to all citizens|delete this immediately)\b/gi,
    name: 'Artificial Panic & Viral Urgency',
    reason: 'Pressures the reader into viral resharing before fact-checking or reflection.',
    severity: 'critical',
    impact: 22,
  },
  {
    regex: /\b(secret cure|miracle treatment|instant cure|destroys big pharma|doctors are baffled|magical remedy|cures all diseases|undisputed cure)\b/gi,
    name: 'Unsubstantiated Miracle Cure Claims',
    reason: 'Hyperbolic claims typical of health/medical pseudoscience and hoaxes.',
    severity: 'critical',
    impact: 25,
  },
  {
    regex: /\b(what they don'?t want you to know|the truth revealed|they are lying to you|this changes everything|watch until the end|what happened next will leave you speechless|hidden truth|censored by media)\b/gi,
    name: 'Clickbait Curiosity Gap',
    reason: 'Exploits curiosity gaps and conspiracy tropes to manipulate user engagement.',
    severity: 'warning',
    impact: 15,
  },
  {
    regex: /\b(catastrophic conspiracy|evil agenda|corrupt elites|poisoning us|destroying our children|horrific reality|blood on their hands)\b/gi,
    name: 'Moralized Outrage / Demonization',
    reason: 'High moral outrage and visceral hostility indicators.',
    severity: 'warning',
    impact: 16,
  },
  {
    regex: /\b(100% guaranteed|undeniably proven|undisputed fact|nobody can deny|without a shadow of a doubt|100% certain|guaranteed proof)\b/gi,
    name: 'Absolutist Certainty Assertions',
    reason: 'Overstated certainty language often disguises unverified speculation.',
    severity: 'warning',
    impact: 12,
  },
];

// 2. Vague Attribution Phrases (Anonymous or unverified collective authority)
const VAGUE_ATTRIBUTION_PATTERNS: Array<{ regex: RegExp; name: string; reason: string }> = [
  {
    regex: /\b(leading (?:holistic |alternative |unnamed )?doctors (?:have )?revealed|experts (?:say|claim|warn|believe)|sources (?:say|claim|report)|insiders (?:say|claim|report))\b/gi,
    name: 'Vague Professional Attribution',
    reason: 'Cites unnamed "experts" or "doctors" without identifiable institutional credentials.',
  },
  {
    regex: /\b(scientists (?:say|claim|have found)|researchers (?:say|claim|found)|studies (?:have )?(?:shown|proved)|a recent study (?:shows|proves))\b/gi,
    name: 'Unspecified Scientific Attribution',
    reason: 'Mentions "scientists" or "studies" without naming the journal, institution, or lead authors.',
  },
  {
    regex: /\b(many people (?:are saying|believe)|everyone knows|it is widely believed|it has been revealed|reliable sources (?:say|report)|officials (?:say|claim))\b/gi,
    name: 'Anonymous Collective Authority',
    reason: 'Uses vague popularity or anonymous officialdom as a substitute for verifiable sourcing.',
  },
];

// 3. Verifiable Reporting Cues (Explicit dates, numbers/percentages, accredited institutions)
const VERIFIABLE_REPORTING_PATTERNS: Array<{ regex: RegExp; category: string; description: string; impact: number }> = [
  {
    regex: /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:,\s*\d{4})?\b|\b\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b|\b(?:on\s+)?(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi,
    category: 'Explicit Timestamp or Date',
    description: 'Contains precise temporal cues standard in timely journalistic reporting.',
    impact: -10,
  },
  {
    regex: /\b\d+(?:\.\d+)?%\b|\b\d+(?:\.\d+)?\s*(?:percent|percentage|million|billion|trillion)\b/gi,
    category: 'Quantifiable Metric / Statistic',
    description: 'Cites measurable percentages or quantitative data points.',
    impact: -8,
  },
  {
    regex: /\b(NASA|World Health Organization|WHO|CDC|FDA|United Nations|UN|Reuters|Associated Press|AP News|AFP|BBC|Nature|Science|The Astrophysical Journal|Lancet|European Space Agency|ESA|University of [A-Z][a-z]+|Ministry of [A-Z][a-z]+|Department of [A-Z][a-z]+|published in [A-Z][a-zA-Z\s]+)\b/g,
    category: 'Accredited Institutional Body / Journal',
    description: 'References verifiable scientific institutions, government bodies, or accredited wire agencies.',
    impact: -14,
  },
  {
    regex: /\b(?:according to|led by (?:an international team of|astronomers at|researchers at)|reported in|citing (?:official|records|the report))\b/gi,
    category: 'Structured Journalistic Attribution',
    description: 'Uses professional attribution syntax connecting assertions to explicit origins.',
    impact: -8,
  },
];

/**
 * Stage 1 local linguistic & stylometric analysis
 * Runs 100% locally with zero external API calls or network dependencies.
 */
export function analyzeStage1Linguistics(rawText: string): Stage1AnalysisResult {
  const timestamp = new Date().toISOString();
  const text = (rawText || '').trim();

  const disclaimer =
    'Stage 1 Stylometric Analysis is a local, rule-based linguistic pattern heuristic that measures sensationalism, attribution rigor, and formatting patterns. It is NOT a verified fact-check or proof of truth. Claims should always be cross-referenced against authoritative sources.';

  if (!text) {
    return {
      riskScore: 50,
      credibilityScore: 50,
      verdict: 'Needs Verification',
      confidence: 'Low',
      signals: [
        {
          id: 'sig-empty-input',
          name: 'Empty Input',
          category: 'short_context',
          description: 'No text was provided for linguistic evaluation.',
          severity: 'info',
          impact: 0,
          matches: [],
        },
      ],
      metrics: {
        wordCount: 0,
        charCount: 0,
        uppercaseWordCount: 0,
        uppercaseRatio: 0,
        exclamationCount: 0,
        questionCount: 0,
        punctuationDensity: 0,
        vagueAttributionCount: 0,
        verifiableCuesCount: 0,
        sensationalPhrasesCount: 0,
        isShortContext: true,
      },
      disclaimer,
      timestamp,
    };
  }

  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const charCount = text.length;

  const signals: TriggeredSignal[] = [];
  let signalCounter = 0;

  // 1. Sensational & Clickbait Phrasing Check
  let sensationalImpact = 0;
  let sensationalMatchesCount = 0;

  for (const pattern of SENSATIONAL_PATTERNS) {
    pattern.regex.lastIndex = 0;
    const matches: string[] = [];
    let match: RegExpExecArray | null;

    while ((match = pattern.regex.exec(text)) !== null) {
      if (!matches.some((m) => m.toLowerCase() === match![0].toLowerCase())) {
        matches.push(match[0]);
      }
    }

    if (matches.length > 0) {
      sensationalMatchesCount += matches.length;
      sensationalImpact += pattern.impact * Math.min(2, matches.length);
      signalCounter++;
      signals.push({
        id: `sig-sens-${signalCounter}`,
        name: pattern.name,
        category: 'sensationalism_clickbait',
        description: pattern.reason,
        severity: pattern.severity,
        impact: pattern.impact,
        matches,
      });
    }
  }

  // 2. Punctuation Density (Exclamation and Question Marks)
  const exclamationMatches = text.match(/!+/g) || [];
  const questionMatches = text.match(/\?+/g) || [];
  const repeatedPunctuation = text.match(/!{2,}|\?{2,}|!\?|\?!/g) || [];

  const totalExclamations = exclamationMatches.reduce((acc, m) => acc + m.length, 0);
  const totalQuestions = questionMatches.reduce((acc, m) => acc + m.length, 0);
  const punctuationDensity = wordCount > 0 ? (totalExclamations + totalQuestions) / wordCount : 0;

  let punctuationImpact = 0;
  if (repeatedPunctuation.length > 0) {
    punctuationImpact += Math.min(25, repeatedPunctuation.length * 10);
    signalCounter++;
    signals.push({
      id: `sig-punct-${signalCounter}`,
      name: 'Repeated / Emphatic Punctuation (!!, ??, !?)',
      category: 'punctuation_density',
      description: 'Multiple exclamation or question marks signal emotional emphasis rather than neutral reporting.',
      severity: 'warning',
      impact: Math.min(25, repeatedPunctuation.length * 10),
      matches: repeatedPunctuation.slice(0, 5),
    });
  } else if (totalExclamations > 2 && totalExclamations > wordCount * 0.04) {
    punctuationImpact += 12;
    signalCounter++;
    signals.push({
      id: `sig-punct-${signalCounter}`,
      name: 'High Exclamation Mark Frequency',
      category: 'punctuation_density',
      description: 'Frequent exclamation marks are uncharacteristic of standard journalistic reporting.',
      severity: 'warning',
      impact: 12,
      matches: [`${totalExclamations} exclamation marks detected`],
    });
  }

  // 3. Uppercase Word Ratio (Excluding standard short acronyms)
  const nonAcronymCapsWords: string[] = [];

  for (const rawWord of words) {
    // Strip trailing/leading punctuation
    const clean = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
    if (clean.length >= 4 && clean === clean.toUpperCase()) {
      if (!LEGITIMATE_ACRONYMS.has(clean)) {
        nonAcronymCapsWords.push(clean);
      }
    }
  }

  const uppercaseWordCount = nonAcronymCapsWords.length;
  const uppercaseRatio = wordCount > 0 ? Math.round((uppercaseWordCount / wordCount) * 100) : 0;

  let capsImpact = 0;
  if (uppercaseWordCount >= 2 && uppercaseRatio >= 5) {
    capsImpact = uppercaseRatio >= 15 ? 25 : 15;
    signalCounter++;
    signals.push({
      id: `sig-caps-${signalCounter}`,
      name: `Excessive Uppercase Words (${uppercaseRatio}% of text)`,
      category: 'excessive_caps',
      description: 'Full capitalized words (excluding accredited acronyms) suggest shouting and urgency manipulation.',
      severity: uppercaseRatio >= 15 ? 'critical' : 'warning',
      impact: capsImpact,
      matches: Array.from(new Set(nonAcronymCapsWords)).slice(0, 6),
    });
  }

  // 4. Vague Attribution Phrases
  let vagueAttributionCount = 0;
  let vagueAttributionImpact = 0;

  for (const pattern of VAGUE_ATTRIBUTION_PATTERNS) {
    pattern.regex.lastIndex = 0;
    const matches: string[] = [];
    let match: RegExpExecArray | null;

    while ((match = pattern.regex.exec(text)) !== null) {
      if (!matches.some((m) => m.toLowerCase() === match![0].toLowerCase())) {
        matches.push(match[0]);
      }
    }

    if (matches.length > 0) {
      vagueAttributionCount += matches.length;
      const impact = 12 * matches.length;
      vagueAttributionImpact += impact;
      signalCounter++;
      signals.push({
        id: `sig-vague-${signalCounter}`,
        name: pattern.name,
        category: 'vague_attribution',
        description: pattern.reason,
        severity: 'warning',
        impact,
        matches,
      });
    }
  }

  // 5. Verifiable Reporting Cues (Reduces Risk Score)
  let verifiableCuesCount = 0;
  let verifiableCredit = 0;

  for (const pattern of VERIFIABLE_REPORTING_PATTERNS) {
    pattern.regex.lastIndex = 0;
    const matches: string[] = [];
    let match: RegExpExecArray | null;

    while ((match = pattern.regex.exec(text)) !== null) {
      if (!matches.some((m) => m.toLowerCase() === match![0].toLowerCase())) {
        matches.push(match[0]);
      }
    }

    if (matches.length > 0) {
      verifiableCuesCount += matches.length;
      verifiableCredit += Math.abs(pattern.impact) * Math.min(2, matches.length);
      signalCounter++;
      signals.push({
        id: `sig-verif-${signalCounter}`,
        name: pattern.category,
        category: 'verifiable_reporting_cue',
        description: pattern.description,
        severity: 'positive',
        impact: pattern.impact,
        matches: matches.slice(0, 5),
      });
    }
  }

  // 6. Short / Limited Context Check
  const isShortContext = wordCount < 35 || charCount < 180;
  let shortContextImpact = 0;

  if (isShortContext) {
    shortContextImpact = 12;
    signalCounter++;
    signals.push({
      id: `sig-short-${signalCounter}`,
      name: 'Limited Length / Context Penalty',
      category: 'short_context',
      description:
        'Submitted snippet is under 35 words. Short viral quotes lack context for conclusive stylometric validation.',
      severity: 'info',
      impact: 12,
      matches: [`${wordCount} words (${charCount} characters)`],
    });
  }

  // Baseline calibration
  // Neutral text starts around 25 risk points
  const baselineRisk = 25;
  const rawRisk =
    baselineRisk +
    sensationalImpact +
    punctuationImpact +
    capsImpact +
    vagueAttributionImpact +
    shortContextImpact -
    verifiableCredit;

  // Bounded risk score strictly between 0 and 100
  const riskScore = Math.max(0, Math.min(100, Math.round(rawRisk)));
  const credibilityScore = 100 - riskScore;

  // Verdict Determination based on bounded thresholds
  let verdict: Stage1Verdict;
  if (riskScore < 35) {
    verdict = 'Likely Credible';
  } else if (riskScore <= 65) {
    verdict = 'Needs Verification';
  } else {
    verdict = 'High Sensationalism / Risk';
  }

  // Confidence Estimate
  let confidence: Stage1Confidence;
  if (isShortContext || wordCount < 25) {
    confidence = 'Low';
  } else if (
    (sensationalMatchesCount >= 2 || uppercaseWordCount >= 3 || repeatedPunctuation.length >= 2) &&
    wordCount >= 40
  ) {
    confidence = 'High';
  } else if (verifiableCuesCount >= 3 && sensationalMatchesCount === 0 && wordCount >= 40) {
    confidence = 'High';
  } else {
    confidence = 'Medium';
  }

  const metrics: Stage1Metrics = {
    wordCount,
    charCount,
    uppercaseWordCount,
    uppercaseRatio,
    exclamationCount: totalExclamations,
    questionCount: totalQuestions,
    punctuationDensity: Number(punctuationDensity.toFixed(3)),
    vagueAttributionCount,
    verifiableCuesCount,
    sensationalPhrasesCount: sensationalMatchesCount,
    isShortContext,
  };

  return {
    riskScore,
    credibilityScore,
    verdict,
    confidence,
    signals,
    metrics,
    disclaimer,
    timestamp,
  };
}
