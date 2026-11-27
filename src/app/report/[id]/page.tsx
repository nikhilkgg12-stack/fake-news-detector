import Link from 'next/link';
import { getAnalysisById } from '@/lib/db/analysis';
import { VerdictBanner } from '@/components/report/VerdictBanner';
import { ScoreBreakdown } from '@/components/report/ScoreBreakdown';
import { LinguisticInspector } from '@/components/report/LinguisticInspector';
import { ClaimsList } from '@/components/report/ClaimsList';
import { FactCheckSection } from '@/components/report/FactCheckSection';
import { RelatedCoverageSection } from '@/components/report/RelatedCoverageSection';
import { SourceProfileSection } from '@/components/report/SourceProfileSection';
import { AISynthesisSection } from '@/components/report/AISynthesisSection';
import { ExportActions } from '@/components/report/ExportActions';
import { Calendar, Clock, Globe, Hash, LinkIcon, AlertCircle, Search, History, Sparkles, CheckCircle2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReportPageProps {
  params: {
    id: string;
  };
}

export default async function ReportPage({ params }: ReportPageProps) {
  const analysis = await getAnalysisById(params.id);

  if (!analysis) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6 text-center animate-fade-in">
        <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <AlertCircle className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
              Dossier #{params.id}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-sans">
              Analysis Record Not Found
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              This forensic record could not be retrieved from the local database. It may have been cleared, or the ID was entered incorrectly.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
            <Link
              href="/analyze"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-sm"
            >
              <Search className="h-4 w-4" />
              <span>Launch Evidence Analyzer</span>
            </Link>
            <Link
              href="/history"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <History className="h-4 w-4" />
              <span>Browse Saved Reports</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(analysis.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const stage1 = analysis.stage1Analysis;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 animate-fade-in">
      {/* Header Metadata Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-xs font-mono text-slate-500">
            <Hash className="h-3.5 w-3.5 text-slate-400" />
            <span>DOSSIER #{analysis.id}</span>
            <span>•</span>
            <span className="uppercase font-semibold text-slate-700 dark:text-slate-300">
              {analysis.inputType} INPUT
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
            {analysis.title || `Forensic Evidence Assessment`}
          </h1>

          {analysis.domain && (
            <div className="flex items-center space-x-1.5 text-xs text-slate-500">
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span>Target Domain: <strong>{analysis.domain}</strong></span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-3 text-xs text-slate-500">
          <div className="flex items-center space-x-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>

      {/* Primary Verdict & Mandatory Epistemic Banner */}
      <VerdictBanner
        verdict={analysis.verdict}
        confidence={analysis.confidence}
        overallScore={analysis.overallScore}
      />

      {/* Stage 1 Stylometric & Linguistic Signals Card */}
      {stage1 && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <div className="p-1 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white font-sans">
                Stage 1 Local Linguistic & Stylometric Heuristic
              </h2>
            </div>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              Zero-API Deterministic Layer
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Stage 1 Verdict
              </span>
              <div
                className={cn(
                  'text-base font-bold',
                  stage1.verdict === 'Likely Credible' && 'text-emerald-600 dark:text-emerald-400',
                  stage1.verdict === 'Needs Verification' && 'text-amber-600 dark:text-amber-400',
                  stage1.verdict === 'High Sensationalism / Risk' && 'text-rose-600 dark:text-rose-400'
                )}
              >
                {stage1.verdict}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Stylometric Risk Score
              </span>
              <div className="text-base font-bold font-mono text-slate-900 dark:text-white">
                {stage1.riskScore} / 100
                <span className="text-xs font-normal text-slate-500 ml-1.5">
                  ({stage1.credibilityScore}% credibility)
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Confidence Estimate
              </span>
              <div className="text-base font-bold text-slate-900 dark:text-white">
                {stage1.confidence} Confidence
              </div>
            </div>
          </div>

          {/* Triggered Signals List */}
          {stage1.signals && stage1.signals.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Triggered Stylometric Signals ({stage1.signals.length})
              </h3>
              <div className="space-y-2">
                {stage1.signals.map((sig) => (
                  <div
                    key={sig.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 dark:text-white flex items-center space-x-1.5">
                        {sig.severity === 'positive' ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        ) : sig.severity === 'critical' ? (
                          <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                        )}
                        <span>{sig.name}</span>
                      </span>
                      <span
                        className={cn(
                          'font-mono text-[10px] font-bold px-2 py-0.5 rounded',
                          sig.impact < 0
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        )}
                      >
                        {sig.impact > 0 ? `+${sig.impact} Risk` : `${sig.impact} Risk`}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {sig.description}
                    </p>
                    {sig.matches && sig.matches.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {sig.matches.map((m, idx) => (
                          <span
                            key={idx}
                            className="font-mono text-[10px] bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300"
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

          {/* Epistemic disclaimer */}
          <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <strong>Heuristic Disclaimer:</strong> {stage1.disclaimer}
          </div>
        </div>
      )}

      {/* 5-Dimension Scorecard Breakdown */}
      <ScoreBreakdown
        dimensionScores={analysis.dimensionScores}
        calculationDetails={analysis.calculationDetails}
      />

      {/* AI Forensic Synthesis */}
      <AISynthesisSection synthesis={analysis.aiSynthesis} />

      {/* Interactive Highlightable Linguistic Inspector */}
      <LinguisticInspector
        rawText={analysis.inputContent}
        linguisticSignals={analysis.linguisticSignals}
      />

      {/* Extracted Core Claims */}
      <ClaimsList
        claims={analysis.extractedClaims}
        factChecks={analysis.factChecks}
        relatedCoverage={analysis.relatedCoverage}
      />

      {/* Fact-Check Evidence & Cross-Source Coverage Grid */}
      <div className="grid grid-cols-1 gap-8">
        <FactCheckSection factChecks={analysis.factChecks} />
        <RelatedCoverageSection relatedCoverage={analysis.relatedCoverage} />
      </div>

      {/* Source Technical Profile & Transparency */}
      <SourceProfileSection sourceProfile={analysis.sourceProfile} />

      {/* Export, Print, Share Actions */}
      <ExportActions analysis={analysis} />
    </div>
  );
}
