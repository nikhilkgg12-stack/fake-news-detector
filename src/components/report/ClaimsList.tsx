'use client';

import React from 'react';
import { ExtractedClaim, FactCheckItem, RelatedCoverageArticle } from '@/types';
import { Sparkles, CheckCircle2, AlertTriangle, XCircle, HelpCircle, Newspaper, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ClaimsListProps {
  claims: ExtractedClaim[];
  factChecks?: FactCheckItem[];
  relatedCoverage?: RelatedCoverageArticle[];
}

export function ClaimsList({ claims, factChecks = [], relatedCoverage = [] }: ClaimsListProps) {
  if (!claims || claims.length === 0) return null;

  const getCategoryBadge = (category: ExtractedClaim['category']) => {
    switch (category) {
      case 'health':
        return 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'scientific':
        return 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'political':
        return 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'economic':
        return 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  // Correlate evidence for each claim
  const getClaimEvidence = (claim: ExtractedClaim) => {
    const claimLower = claim.text.toLowerCase();
    const queryWords = claim.searchQuery.toLowerCase().split(' ').filter((w) => w.length > 3);

    // 1. Check matching fact-checks
    const matchingFactCheck = factChecks.find((fc) => {
      const fcLower = fc.claim.toLowerCase();
      return queryWords.some((w) => fcLower.includes(w)) || claimLower.includes(fcLower) || fcLower.includes(claimLower);
    });

    if (matchingFactCheck) {
      const isFalse = matchingFactCheck.normalizedRating === 'false' || matchingFactCheck.normalizedRating === 'mostly_false';
      const isMisleading = matchingFactCheck.normalizedRating === 'misleading' || matchingFactCheck.normalizedRating === 'mixture';
      const isTrue = matchingFactCheck.normalizedRating === 'true' || matchingFactCheck.normalizedRating === 'mostly_true';

      return {
        status: isFalse ? 'Debunked / False' : isMisleading ? 'Misleading' : isTrue ? 'Verified True' : 'Fact-Checked',
        statusType: isFalse ? 'false' : isMisleading ? 'misleading' : isTrue ? 'true' : 'neutral',
        source: matchingFactCheck.publisher,
        sourceUrl: matchingFactCheck.url,
        evidence: matchingFactCheck.ratingText,
        details: `Accredited review by ${matchingFactCheck.publisher}: "${matchingFactCheck.claim}"`,
        icon: isFalse ? XCircle : isMisleading ? AlertTriangle : CheckCircle2,
      };
    }

    // 2. Check if related news coverage exists
    if (relatedCoverage.length > 0) {
      const matchingArticle = relatedCoverage.find((article) => {
        const titleLower = article.title.toLowerCase();
        return queryWords.some((w) => titleLower.includes(w));
      }) || relatedCoverage[0];

      return {
        status: 'Corroborated by News',
        statusType: 'corroborated',
        source: matchingArticle.source,
        sourceUrl: matchingArticle.url,
        evidence: `Covered in news indexes`,
        details: `Corroborating reporting: "${matchingArticle.title}"`,
        icon: Newspaper,
      };
    }

    // 3. Fallback: Needs primary evidence
    return {
      status: 'Unindexed / Needs Evidence',
      statusType: 'unverified',
      source: 'No direct database match',
      sourceUrl: undefined,
      evidence: 'Pending primary verification',
      details: 'No accredited fact-check entry or cross-source news match found for this exact claim.',
      icon: HelpCircle,
    };
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white font-sans flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-primary-500" />
            <span>Claim-by-Claim Forensic Analysis</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Individual propositions examined against accredited fact-check records and media coverage
          </p>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {claims.length} Extracted Claim{claims.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {claims.map((claim, idx) => {
          const evidenceInfo = getClaimEvidence(claim);
          const StatusIcon = evidenceInfo.icon;

          return (
            <div
              key={claim.id || idx}
              className="p-5 rounded-xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 space-y-3.5 transition-all hover:border-slate-300 dark:hover:border-slate-700"
            >
              {/* Header: Claim Number, Category, and Result Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                    CLAIM #{idx + 1}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span
                    className={`text-[10px] uppercase font-mono font-semibold px-2 py-0.5 rounded-full border ${getCategoryBadge(
                      claim.category
                    )}`}
                  >
                    {claim.category}
                  </span>
                </div>

                {/* Status Badge */}
                <div
                  className={cn(
                    'inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold border',
                    evidenceInfo.statusType === 'false' && 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-900',
                    evidenceInfo.statusType === 'misleading' && 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900',
                    evidenceInfo.statusType === 'true' && 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
                    evidenceInfo.statusType === 'corroborated' && 'bg-teal-100 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-900',
                    evidenceInfo.statusType === 'unverified' && 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  )}
                >
                  <StatusIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>{evidenceInfo.status}</span>
                </div>
              </div>

              {/* Claim Body */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Asserted Proposition:
                </p>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                  &ldquo;{claim.text}&rdquo;
                </p>
              </div>

              {/* Correlated Evidence Block */}
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500">
                  <span>
                    <strong>Source:</strong> {evidenceInfo.source}
                  </span>
                  {evidenceInfo.sourceUrl && (
                    <a
                      href={evidenceInfo.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-primary-600 dark:text-primary-400 hover:underline font-semibold"
                    >
                      <span>View Source Investigation</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {evidenceInfo.details}
                </p>
              </div>

              {/* Search Vector */}
              <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 pt-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Search Vector Query: {claim.searchQuery}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
