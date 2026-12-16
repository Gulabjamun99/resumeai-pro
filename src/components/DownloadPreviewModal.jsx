import React from 'react';
import { X, Download, FileDown, Minus, Plus, RotateCcw, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

export default function DownloadPreviewModal({
  isOpen,
  onClose,
  previewPages = [],
  isGeneratingPreview = false,
  fontScale = 1.0,
  lineHeight = 1.35,
  pagePaddingPx = 20,
  sidebarWidthPct = 31,
  isTwoColumn = false,
  pageMode = 2,
  onAdjustScale,
  onSmartAutoFit,
  onResetScale,
  onConfirmPdfDownload,
  onConfirmDocxDownload,
  isExportingPdf = false,
  isExportingDocx = false
}) {
  if (!isOpen) return null;

  const totalPages = previewPages.length || 1;
  const fitsTarget = totalPages <= pageMode;
  const scalePercent = Math.round(fontScale * 100);

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Modal Header + Live Font/Spacing Controls */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Exact Download Preview (A4)</h3>
              <p className="text-[11px] text-slate-500">
                Inspect your exact page layout before downloading — fine-tune font size or spacing to fit cleanly
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${
                fitsTarget
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
            >
              {fitsTarget ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
              <span>
                {totalPages} {totalPages === 1 ? 'Page' : 'Pages'}
                {!fitsTarget ? ` (Target: ${pageMode} Page — use '-' to fit)` : ' (Fits Cleanly)'}
              </span>
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer"
            title="Close Preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Font Size & Line Spacing Adjustment Toolbar */}
        <div className="px-4 sm:px-6 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Font Size - / + */}
            <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-700 mr-1">Font Size:</span>
              <button
                type="button"
                onClick={() => onAdjustScale(Math.max(0.74, +(fontScale - 0.01).toFixed(2)), lineHeight, pagePaddingPx, sidebarWidthPct)}
                disabled={isGeneratingPreview || fontScale <= 0.74}
                className="w-7 h-7 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                title="Decrease font size (1%)"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono font-bold text-blue-700 w-11 text-center">{scalePercent}%</span>
              <button
                type="button"
                onClick={() => onAdjustScale(Math.min(1.16, +(fontScale + 0.01).toFixed(2)), lineHeight, pagePaddingPx, sidebarWidthPct)}
                disabled={isGeneratingPreview || fontScale >= 1.16}
                className="w-7 h-7 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                title="Increase font size (1%)"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Line Spacing - / + */}
            <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-700 mr-1">Line Gap:</span>
              <button
                type="button"
                onClick={() => onAdjustScale(fontScale, Math.max(1.08, +(lineHeight - 0.02).toFixed(2)), pagePaddingPx, sidebarWidthPct)}
                disabled={isGeneratingPreview || lineHeight <= 1.08}
                className="w-7 h-7 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                title="Decrease line spacing"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono font-bold text-slate-800 w-10 text-center">{lineHeight.toFixed(2)}</span>
              <button
                type="button"
                onClick={() => onAdjustScale(fontScale, Math.min(1.50, +(lineHeight + 0.02).toFixed(2)), pagePaddingPx, sidebarWidthPct)}
                disabled={isGeneratingPreview || lineHeight >= 1.50}
                className="w-7 h-7 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                title="Increase line spacing"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Left / Right Side Margin Control */}
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-700 mr-1">Side Margin:</span>
              {[
                { label: 'Tight', px: 12 },
                { label: 'Normal', px: 20 },
                { label: 'Wide', px: 28 }
              ].map((m) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => onAdjustScale(fontScale, lineHeight, m.px, sidebarWidthPct)}
                  disabled={isGeneratingPreview}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                    pagePaddingPx === m.px
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* 2-Column Divider Split Control (1% increments) */}
            {isTwoColumn && (
              <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                <span className="text-[11px] font-bold text-slate-700 mr-1">Column Split:</span>
                <button
                  type="button"
                  onClick={() => onAdjustScale(fontScale, lineHeight, pagePaddingPx, Math.max(24, sidebarWidthPct - 1))}
                  disabled={isGeneratingPreview || sidebarWidthPct <= 24}
                  className="w-7 h-7 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                  title="Shift vertical divider left (1%)"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-mono font-bold text-indigo-700 w-10 text-center">{sidebarWidthPct}%</span>
                <button
                  type="button"
                  onClick={() => onAdjustScale(fontScale, lineHeight, pagePaddingPx, Math.min(38, sidebarWidthPct + 1))}
                  disabled={isGeneratingPreview || sidebarWidthPct >= 38}
                  className="w-7 h-7 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                  title="Shift vertical divider right (1%)"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {onSmartAutoFit && (
              <div className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-xl border border-blue-200">
                <span className="text-[11px] font-bold text-blue-900 mr-0.5">Auto-Fit:</span>
                <button
                  type="button"
                  onClick={() => onSmartAutoFit(1)}
                  disabled={isGeneratingPreview}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                    pageMode === 1
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-blue-700 hover:bg-blue-100'
                  }`}
                  title="Automatically fit resume cleanly onto 1 A4 page"
                >
                  1 Page
                </button>
                <button
                  type="button"
                  onClick={() => onSmartAutoFit(2)}
                  disabled={isGeneratingPreview}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                    pageMode === 2
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-blue-700 hover:bg-blue-100'
                  }`}
                  title="Automatically fit resume cleanly onto 2 balanced A4 pages"
                >
                  2 Pages
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onResetScale}
              disabled={isGeneratingPreview}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {isGeneratingPreview && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Updating Preview...</span>
            </div>
          )}
        </div>

        {/* Pre-Download Verification Notice */}
        <div className="px-4 sm:px-6 py-2 bg-amber-50 border-b border-amber-200 flex items-center gap-2 text-[11px] text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Verify carefully before downloading:</strong> Check every page, alignment, spelling, and spacing below. Once payment &amp; download is completed, further edits or re-downloads will require a new pass.
          </span>
        </div>

        {/* Scrollable Exact A4 Pages Area */}
        <div className="flex-1 overflow-y-auto bg-slate-200/80 p-5 sm:p-8 flex flex-col items-center gap-6">
          {isGeneratingPreview && previewPages.length === 0 ? (
            <div className="py-20 flex flex-col items-center gap-3 text-slate-600">
              <RefreshCw className="w-7 h-7 animate-spin text-blue-600" />
              <span className="text-xs font-semibold">Generating exact A4 download preview...</span>
            </div>
          ) : (
            previewPages.map((dataUrl, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 w-full max-w-[680px]">
                <span className="text-[11px] font-mono font-bold text-slate-600 bg-white/90 px-3 py-0.5 rounded-full border border-slate-300 shadow-2xs">
                  Page {idx + 1} of {totalPages} (A4)
                </span>
                <img
                  src={dataUrl}
                  alt={`Resume Page ${idx + 1}`}
                  className="w-full rounded-sm shadow-xl border border-slate-300 bg-white"
                />
              </div>
            ))
          )}
        </div>

        {/* Modal Footer Action Buttons */}
        <div className="px-4 sm:px-6 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            Back to Editor
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onConfirmDocxDownload}
              disabled={isExportingDocx || isGeneratingPreview}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-1.5 shadow-2xs transition cursor-pointer disabled:opacity-50"
            >
              {isExportingDocx ? (
                <div className="w-3.5 h-3.5 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <FileDown className="w-4 h-4 text-blue-600" />
              )}
              <span>Download Word (.docx)</span>
            </button>

            <button
              type="button"
              onClick={onConfirmPdfDownload}
              disabled={isExportingPdf || isGeneratingPreview}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white flex items-center gap-1.5 shadow-md transition cursor-pointer disabled:opacity-50"
            >
              {isExportingPdf ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>Confirm & Download PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
