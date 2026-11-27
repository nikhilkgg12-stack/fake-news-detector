'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Link2,
  Sparkles,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Zap,
  Info,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Tag,
  Gauge,
} from 'lucide-react';
import { InputType, SamplePreset, AnalysisResult } from '@/types';
import { SAMPLE_PRESETS } from '@/lib/mock/samples';
import { analyzeStage1Linguistics, Stage1AnalysisResult } from '@/lib/verilensAnalyzer';
import { ProgressSteps } from './ProgressSteps';
import { cn } from '@/lib/utils';

interface InputTabsProps {
  onAnalysisComplete?: (result: AnalysisResult) => void;
  initialPresetId?: string;
}

export function InputTabs({ onAnalysisComplete, initialPresetId }: InputTabsProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<InputType>('text');

  // Input states
  const [textContent, setTextContent] = useState('');
  const [urlContent, setUrlContent] = useState('');
  const [claimContent, setClaimContent] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<string | null>(initialPresetId || null);

  // Status & error states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showAllSignals, setShowAllSignals] = useState(false);

  // Pre-load preset if provided
  React.useEffect(() => {
    if (initialPresetId) {
      const preset = SAMPLE_PRESETS.find((p) => p.id === initialPresetId);
      if (preset) {
        applyPreset(preset);
      }
    }
  }, [initialPresetId]);

  const applyPreset = (preset: SamplePreset) => {
    setSelectedPreset(preset.id);
    setActiveTab(preset.inputType);
    setErrorMessage(null);

    if (preset.inputType === 'text') {
      setTextContent(preset.content);
    } else if (preset.inputType === 'url') {
      setUrlContent(preset.content);
    } else {
      setClaimContent(preset.content);
    }
  };

  const getCurrentContent = () => {
    if (activeTab === 'text') return textContent;
    if (activeTab === 'url') return urlContent;
    return claimContent;
  };

  const getCharCount = () => getCurrentContent().length;
  const getWordCount = () => {
    const text = getCurrentContent().trim();
    return text ? text.split(/\s+/).length : 0;
  };

  // Stage 1 Local Stylometric Analysis (runs completely locally with zero API calls)
  const stage1Result: Stage1AnalysisResult | null = useMemo(() => {
    const content = getCurrentContent().trim();
    if (!content || (activeTab === 'url' && !content.includes(' ')) || content.length < 15) {
      return null;
    }
    return analyzeStage1Linguistics(content);
  }, [activeTab, textContent, urlContent, claimContent]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const content = getCurrentContent().trim();
    if (!content) {
      setErrorMessage('Please enter some text, a valid URL, or a claim to analyze.');
      return;
    }

    if (activeTab === 'text' && content.length < 20) {
      setErrorMessage('Article text must be at least 20 characters for meaningful analysis.');
      return;
    }

    if (activeTab === 'url') {
      try {
        const u = content.startsWith('http') ? content : 'https://' + content;
        new URL(u);
      } catch {
        setErrorMessage('Please enter a valid web URL format (e.g. https://example.com/article).');
        return;
      }
    }

    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputType: activeTab,
          content,
          presetId: selectedPreset || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Analysis service temporarily encountered an error.');
      }

      // Small delay to allow the 5-step animation to conclude nicely
      setTimeout(() => {
        setIsAnalyzing(false);
        if (onAnalysisComplete) {
          onAnalysisComplete(data);
        } else if (data && data.id) {
          router.push(`/report/${data.id}`);
        } else {
          router.push('/history');
        }
      }, 1000);
    } catch (err: unknown) {
      setIsAnalyzing(false);
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred during verification.';
      setErrorMessage(
        `${msg} Notice: Stage 1 local linguistic findings remain active and available below.`
      );
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Sample Presets Quick Bar */}
      <div className="bg-slate-100/80 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center space-x-2">
            <Zap className="h-4 w-4 text-amber-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Try Sample Scenarios (One-Click Test)
            </span>
          </div>
          <span className="text-xs text-slate-500">Includes realistic data signals</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {SAMPLE_PRESETS.map((preset) => {
            const isSelected = selectedPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={cn(
                  'text-left p-2.5 rounded-lg text-xs transition-all border',
                  isSelected
                    ? 'bg-white dark:bg-slate-800 border-slate-900 dark:border-white shadow-sm ring-1 ring-slate-900 dark:ring-white font-medium'
                    : 'bg-white/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                )}
              >
                <div className="font-semibold text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{preset.name}</span>
                  {isSelected && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                  {preset.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Verification Engine System Indicator */}
      <div className="bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center space-x-2">
          <Cpu className="h-4 w-4 text-primary-500" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Multi-Signal Forensic Engine:
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800">
            Stage 1 Zero-API Active
          </span>
        </div>
        <div className="flex items-center space-x-3 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>Local Stylometrics</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
            <span>Fact Check API</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            <span>GDELT 2.0</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            <span>Safe Browsing</span>
          </span>
        </div>
      </div>

      {/* Main Analyzer Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={() => {
              setActiveTab('text');
              setSelectedPreset(null);
              setErrorMessage(null);
            }}
            className={cn(
              'flex-1 py-3.5 px-4 text-sm font-medium text-center flex items-center justify-center space-x-2 border-b-2 transition-colors',
              activeTab === 'text'
                ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white bg-white dark:bg-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            )}
          >
            <FileText className="h-4 w-4" />
            <span>Paste Article / Text</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('url');
              setSelectedPreset(null);
              setErrorMessage(null);
            }}
            className={cn(
              'flex-1 py-3.5 px-4 text-sm font-medium text-center flex items-center justify-center space-x-2 border-b-2 transition-colors',
              activeTab === 'url'
                ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white bg-white dark:bg-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            )}
          >
            <Link2 className="h-4 w-4" />
            <span>Enter Web URL</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('claim');
              setSelectedPreset(null);
              setErrorMessage(null);
            }}
            className={cn(
              'flex-1 py-3.5 px-4 text-sm font-medium text-center flex items-center justify-center space-x-2 border-b-2 transition-colors',
              activeTab === 'claim'
                ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white bg-white dark:bg-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            )}
          >
            <Sparkles className="h-4 w-4" />
            <span>Short Claim / Quote</span>
          </button>
        </div>

        {/* Input Form Area with explicit action and preventDefault handler */}
        <form
          action="/api/analyze"
          method="POST"
          onSubmit={handleAnalyze}
          className="p-6 space-y-4"
        >
          <input type="hidden" name="inputType" value={activeTab} />
          <input type="hidden" name="content" value={getCurrentContent()} />
          {selectedPreset && <input type="hidden" name="presetId" value={selectedPreset} />}

          {activeTab === 'text' && (
            <div className="space-y-2">
              <label htmlFor="text-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Pasted Article Content or Social Media Post
              </label>
              <textarea
                id="text-input"
                name="textContent"
                rows={8}
                value={textContent}
                onChange={(e) => {
                  setTextContent(e.target.value);
                  setSelectedPreset(null);
                  setErrorMessage(null);
                }}
                disabled={isAnalyzing}
                placeholder="Paste the full text of a news article, viral forward, or blog post here to examine claims, language signals, and verified fact-checks..."
                className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-400 text-sm leading-relaxed transition-all font-sans resize-y"
              />
            </div>
          )}

          {activeTab === 'url' && (
            <div className="space-y-3">
              <label htmlFor="url-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                News Article or Story URL
              </label>
              <div className="relative">
                <input
                  id="url-input"
                  name="urlContent"
                  type="url"
                  value={urlContent}
                  onChange={(e) => {
                    setUrlContent(e.target.value);
                    setSelectedPreset(null);
                    setErrorMessage(null);
                  }}
                  disabled={isAnalyzing}
                  placeholder="https://www.example.com/news/article-title"
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-400 text-sm transition-all"
                />
              </div>
              <div className="flex items-center space-x-1.5 text-xs text-slate-500">
                <Info className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  Server-side SSRF protected: internal IPs, localhost, and non-http(s) protocols are blocked.
                </span>
              </div>
            </div>
          )}

          {activeTab === 'claim' && (
            <div className="space-y-2">
              <label htmlFor="claim-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Specific Claim, Viral Quote, or Headline
              </label>
              <textarea
                id="claim-input"
                name="claimContent"
                rows={4}
                value={claimContent}
                onChange={(e) => {
                  setClaimContent(e.target.value);
                  setSelectedPreset(null);
                  setErrorMessage(null);
                }}
                disabled={isAnalyzing}
                placeholder="e.g. 'Government announces 50% tax increase on all foreign remittances starting Monday'..."
                className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-400 text-sm leading-relaxed transition-all font-sans"
              />
            </div>
          )}

          {/* Character / Word count & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400">
              <span>
                <strong>{getCharCount()}</strong> characters
              </span>
              <span>•</span>
              <span>
                <strong>{getWordCount()}</strong> words
              </span>
              {getWordCount() > 0 && (
                <>
                  <span>•</span>
                  <span>~{Math.max(1, Math.ceil(getWordCount() / 200))} min read</span>
                </>
              )}
            </div>

            <div className="flex items-center space-x-3">
              {(textContent || urlContent || claimContent) && (
                <button
                  type="button"
                  onClick={() => {
                    setTextContent('');
                    setUrlContent('');
                    setClaimContent('');
                    setSelectedPreset(null);
                    setErrorMessage(null);
                  }}
                  disabled={isAnalyzing}
                  className="px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Clear
                </button>
              )}

              <button
                type="submit"
                disabled={isAnalyzing || getCharCount() === 0}
                className={cn(
                  'inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-sm',
                  isAnalyzing || getCharCount() === 0
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 hover:shadow'
                )}
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Synthesizing Evidence...</span>
                  </>
                ) : (
                  <>
                    <span>Run Forensic Verification</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Stage 1 Zero-API Local Linguistic & Stylometric Heuristic Section */}
        {stage1Result && (
          <div className="m-6 p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-4 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950">
                  <Sparkles className="h-4 w-4 text-amber-400 dark:text-amber-600" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-sans flex items-center space-x-2">
                    <span>Stage 1 Local Stylometric Assessment</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800">
                      Zero-API Instant
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Deterministic linguistic pattern signals evaluated in-browser without external network calls
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-bold border',
                    stage1Result.verdict === 'Likely Credible' &&
                      'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
                    stage1Result.verdict === 'Needs Verification' &&
                      'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
                    stage1Result.verdict === 'High Sensationalism / Risk' &&
                      'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                  )}
                >
                  {stage1Result.verdict}
                </span>
              </div>
            </div>

            {/* Score & Key Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] uppercase font-mono text-slate-400 block">Stylometric Risk</span>
                <span className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">
                  {stage1Result.riskScore}
                  <span className="text-xs font-normal text-slate-500"> / 100</span>
                </span>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-1 overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      stage1Result.riskScore < 35
                        ? 'bg-emerald-500'
                        : stage1Result.riskScore <= 65
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    )}
                    style={{ width: `${stage1Result.riskScore}%` }}
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] uppercase font-mono text-slate-400 block">Confidence</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 block">
                  {stage1Result.confidence}
                </span>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  {stage1Result.metrics.wordCount} words evaluated
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] uppercase font-mono text-slate-400 block">Uppercase Ratio</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 block">
                  {stage1Result.metrics.uppercaseRatio}%
                </span>
                <span className="text-[10px] text-slate-500 mt-1 block truncate">
                  Excl. acronyms (NASA/WHO)
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] uppercase font-mono text-slate-400 block">Reporting Cues</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 block">
                  {stage1Result.metrics.verifiableCuesCount} found
                </span>
                <span className="text-[10px] text-slate-500 mt-1 block truncate">
                  Dates, numbers, bodies
                </span>
              </div>
            </div>

            {/* Triggered Signals List */}
            {stage1Result.signals.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Triggered Linguistic Signals ({stage1Result.signals.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAllSignals(!showAllSignals)}
                    className="text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center space-x-1"
                  >
                    <span>{showAllSignals ? 'Show Less' : 'View All Signals'}</span>
                    {showAllSignals ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(showAllSignals ? stage1Result.signals : stage1Result.signals.slice(0, 4)).map((sig) => (
                    <div
                      key={sig.id}
                      className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 flex items-center space-x-1">
                          {sig.severity === 'positive' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          ) : sig.severity === 'critical' ? (
                            <AlertCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          )}
                          <span className="truncate">{sig.name}</span>
                        </span>
                        <span
                          className={cn(
                            'font-mono text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0',
                            sig.impact < 0
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          )}
                        >
                          {sig.impact > 0 ? `+${sig.impact} Risk` : `${sig.impact} Risk`}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                        {sig.description}
                      </p>
                      {sig.matches && sig.matches.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {sig.matches.slice(0, 3).map((m, idx) => (
                            <span
                              key={idx}
                              className="font-mono text-[9px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-600 dark:text-slate-300"
                            >
                              &ldquo;{m}&rdquo;
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mandatory Epistemic Disclaimer */}
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 flex items-start space-x-2">
              <Info className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Heuristic Disclaimer:</strong> {stage1Result.disclaimer}
              </p>
            </div>
          </div>
        )}

        {/* Error Alert Box */}
        {errorMessage && (
          <div className="mx-6 mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs sm:text-sm flex items-start space-x-2.5 animate-fade-in">
            <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Verification Notice</p>
              <p className="mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}
      </div>

      {/* Animated 5-Step Pipeline Indicator */}
      <ProgressSteps isAnalyzing={isAnalyzing} />
    </div>
  );
}
