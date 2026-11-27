import Link from 'next/link';
import { Search, History, FileText, ArrowRight, ShieldCheck } from 'lucide-react';
import { SAMPLE_PRESETS } from '@/lib/mock/samples';

export default function ReportIndexPage() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8 animate-fade-in">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold uppercase tracking-wider">
          <ShieldCheck className="h-3.5 w-3.5 text-primary-500" />
          <span>Forensic Evidence Dossiers</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-sans">
          Forensic Report Explorer
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          View an existing forensic dossier by submitting news text for analysis, reviewing historical audit records, or testing preset scenarios.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/analyze"
          className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition-all shadow-sm flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 flex items-center justify-center">
              <Search className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors">
              Submit Content for Analysis
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Paste news text, a web article URL, or a viral quote to generate a comprehensive 5-pillar verification dossier.
            </p>
          </div>
          <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400">
            <span>Launch Evidence Analyzer</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/history"
          className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition-all shadow-sm flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center">
              <History className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-primary-600 transition-colors">
              Browse Audit History
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Explore previously generated analysis records, verdict distribution charts, and timeline metrics stored locally.
            </p>
          </div>
          <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400">
            <span>View Stored Dossiers</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>

      {/* Preset scenarios quick links */}
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Or Open Preset Forensic Reports:
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SAMPLE_PRESETS.map((preset) => (
            <Link
              key={preset.id}
              href={`/report/${preset.id}`}
              className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-slate-400 text-xs flex items-center justify-between group transition-colors"
            >
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200" />
                <span className="font-medium text-slate-800 dark:text-slate-200">{preset.name}</span>
              </div>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                {preset.category}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
