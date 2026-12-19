import { useEffect, useRef, useState } from 'react';
import { Copy, Check, FileText, Download, Share2 } from 'lucide-react';
import { trackAnalyticsEvent } from '../lib/analytics/clarity';
import { CANONICAL_ORIGIN } from './SeoHead';

interface ReportBoxProps {
  apaString: string;
  contextNote?: string;
  title?: string;
  onDownloadCsv?: () => void;
  csvLabel?: string;
}

export function ReportBox({
  apaString,
  contextNote = 'Formatted according to APA 7th Edition reporting guidelines for scientific manuscripts and lab reports.',
  title = 'Report-Ready Result (APA 7th)',
  onDownloadCsv,
  csvLabel = 'Export CSV',
}: ReportBoxProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const hasTrackedCompletionRef = useRef(false);

  useEffect(() => {
    if (!hasTrackedCompletionRef.current && apaString) {
      hasTrackedCompletionRef.current = true;
      trackAnalyticsEvent('calculation_completed');
    }
  }, [apaString]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(apaString);
      trackAnalyticsEvent('result_copied');
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleShareUrl = async () => {
    // Strictly copies the canonical calculator URL with zero query params / zero user inputs
    const cleanPath = typeof window !== 'undefined' ? window.location.pathname : '/';
    const safeUrl = `${CANONICAL_ORIGIN}${cleanPath}`;
    try {
      await navigator.clipboard.writeText(safeUrl);
      trackAnalyticsEvent('calculator_link_shared');
      setShared(true);
      setTimeout(() => setShared(false), 2200);
    } catch {
      setShared(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!onDownloadCsv) return;
    trackAnalyticsEvent('report_downloaded');
    onDownloadCsv();
  };

  return (
    <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 shadow-sm no-print">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 tracking-wide">
          <FileText className="w-3.5 h-3.5" />
          <span>{title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onDownloadCsv && (
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>{csvLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleShareUrl}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            aria-label="Copy clean shareable URL to this calculator without your input values"
          >
            {shared ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Link copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Share tool</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            aria-label="Copy report-ready result"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy text</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div
        data-clarity-mask="true"
        className="bg-slate-950/70 rounded-lg p-3.5 border border-slate-800 font-mono text-sm sm:text-base text-slate-100 select-all"
      >
        {apaString}
      </div>

      <p className="text-xs text-slate-400 mt-2.5 leading-relaxed">
        {contextNote} Sharing copies only the clean calculator link — never your entered data.
      </p>
      <div role="status" aria-live="polite" className="sr-only">
        {copied ? 'Report text copied to clipboard.' : shared ? 'Calculator link copied to clipboard.' : ''}
      </div>
    </div>
  );
}
