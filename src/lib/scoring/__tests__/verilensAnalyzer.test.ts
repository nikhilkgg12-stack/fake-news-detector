import { describe, it, expect } from 'vitest';
import { analyzeStage1Linguistics } from '../../verilensAnalyzer';

describe('Stage 1 Local Linguistic & Stylometric Analyzer (verilensAnalyzer)', () => {
  it('should analyze a high-sensationalism viral hoax without external APIs', () => {
    const text =
      "SHOCKING DISCOVERY! Share before it's deleted! Leading holistic doctors have revealed that drinking 8 cups of freshly boiled garlic water cures pneumonia and all severe respiratory viral infections in just 24 hours. Big Pharma and corrupt medical elites are hiding this miracle treatment because they want to sell expensive vaccines! Spread the word fast to save your family before they ban this undisputed cure!";

    const result = analyzeStage1Linguistics(text);

    expect(result.riskScore).toBeGreaterThanOrEqual(65);
    expect(result.riskScore).toBeLessThanOrEqual(100);
    expect(result.verdict).toBe('High Sensationalism / Risk');
    expect(result.confidence).toBe('High');
    expect(result.disclaimer).toContain('linguistic pattern heuristic');
    expect(result.disclaimer).toContain('NOT a verified fact-check or proof of truth');

    // Triggered signals verification
    const categories = result.signals.map((s) => s.category);
    expect(categories).toContain('sensationalism_clickbait');
    expect(categories).toContain('punctuation_density');
    expect(categories).toContain('vague_attribution');

    // Acronyms check: SHOCKING should be flagged as uppercase, but legitimate acronyms should not be wrongly treated
    expect(result.metrics.uppercaseWordCount).toBeGreaterThan(0);
    expect(result.metrics.exclamationCount).toBeGreaterThan(0);
  });

  it('should evaluate credible, sober scientific news with low risk and high credibility', () => {
    const text =
      "NASA’s James Webb Space Telescope has discovered carbon-bearing molecules, including methane and carbon dioxide, in the atmosphere of habitable-zone exoplanet K2-18 b. The investigation, led by an international team of astronomers at the University of Cambridge and published in The Astrophysical Journal Letters, provides new insight into planets that are intermediate in size between Earth and Neptune. The team noted that further spectral observations with JWST are required to confirm the presence of trace dimethyl sulfide.";

    const result = analyzeStage1Linguistics(text);

    expect(result.riskScore).toBeLessThan(35);
    expect(result.verdict).toBe('Likely Credible');
    expect(result.credibilityScore).toBeGreaterThan(65);

    // Should detect verifiable reporting cues
    const verifiableSignals = result.signals.filter((s) => s.category === 'verifiable_reporting_cue');
    expect(verifiableSignals.length).toBeGreaterThan(0);

    // NASA and JWST should be treated as legitimate acronyms, not shouting
    expect(result.metrics.uppercaseRatio).toBeLessThan(5);
    expect(result.metrics.exclamationCount).toBe(0);
  });

  it('should flag short / limited context and vague attribution with Needs Verification verdict', () => {
    const text =
      'Independent laboratory in Eastern Europe claims synthesis of room-temperature superconductor at ambient atmospheric pressure using modified lead apatite crystals.';

    const result = analyzeStage1Linguistics(text);

    expect(result.riskScore).toBeGreaterThanOrEqual(30);
    expect(result.riskScore).toBeLessThanOrEqual(65);
    expect(result.verdict).toBe('Needs Verification');
    expect(result.metrics.isShortContext).toBe(true);

    const categories = result.signals.map((s) => s.category);
    expect(categories).toContain('short_context');
  });

  it('should correctly exclude short legitimate acronyms from excessive caps ratio', () => {
    const text =
      'The WHO, CDC, FDA, and UN released a joint statement regarding international health guidelines on Monday. Over 50% of clinics participated.';

    const result = analyzeStage1Linguistics(text);

    // Acronyms like WHO, CDC, FDA, UN must not count as excessive shouting
    expect(result.metrics.uppercaseWordCount).toBe(0);
    expect(result.metrics.uppercaseRatio).toBe(0);
    expect(result.signals.some((s) => s.category === 'excessive_caps')).toBe(false);
  });

  it('should flag excessive shouting when non-acronym words are capitalized', () => {
    const text =
      'THIS IS URGENT AND TOTALLY SHOCKING NEWS THAT EVERYONE MUST READ NOW TODAY IMMEDIATELY!';

    const result = analyzeStage1Linguistics(text);

    expect(result.metrics.uppercaseWordCount).toBeGreaterThanOrEqual(4);
    expect(result.signals.some((s) => s.category === 'excessive_caps')).toBe(true);
  });

  it('should handle empty input gracefully without throwing errors', () => {
    const result = analyzeStage1Linguistics('');

    expect(result.riskScore).toBe(50);
    expect(result.verdict).toBe('Needs Verification');
    expect(result.metrics.wordCount).toBe(0);
    expect(result.signals.length).toBeGreaterThan(0);
  });
});
