import React, { useState, useEffect } from 'react';
import {
  X, Download, FileDown, Minus, Plus, RotateCcw,
  CheckCircle2, AlertTriangle, RefreshCw, Sparkles, Lock, Unlock, ShieldCheck, Edit3
} from 'lucide-react';
import { PASS_PLANS, verifyAndActivatePass, restorePassByCode } from '../utils/passManager.js';

export default function DownloadPreviewModal({
  isOpen,
  onClose,
  onGoToManualEdit,
  previewPages = [],
  isGeneratingPreview = false,
  fontScale = 1.0,
  lineHeight = 1.35,
  sectionSpacingPx = 14,
  pageMode = 2,
  onAdjustScale,
  onChangePageMode,
  onResetScale,
  onConfirmPdfDownload,
  onConfirmDocxDownload,
  isExportingPdf = false,
  isExportingDocx = false,
  passState = null,
  onPassActivated
}) {
  const [selectedPlanId, setSelectedPlanId] = useState('pro_39');
  const [couponInput, setCouponInput] = useState('');
  const [receiptEmail, setReceiptEmail] = useState('');
  const [restoreCodeInput, setRestoreCodeInput] = useState('');
  const [showRestoreBox, setShowRestoreBox] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState(null);
  const [isUnlocking, setIsUnlocking] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCouponFeedback(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalPages = previewPages.length || 1;
  const fitsTarget = totalPages <= pageMode;
  const scalePercent = Math.round(fontScale * 100);

  const activePass = passState?.activePass || null;
  const downloadsLeft = activePass ? Math.max(0, (activePass.maxEdits || 0) - (activePass.editsUsed || 0)) : 0;
  const aiCallsLeft = activePass ? Math.max(0, (activePass.maxAiCalls || 0) - (activePass.aiCallsUsed || 0)) : 0;
  const isPassActive = Boolean(activePass && downloadsLeft > 0);

  const densityLabel = sectionSpacingPx <= 10 ? 'Compact' : sectionSpacingPx >= 18 ? 'Spacious' : 'Normal';

  const handleDensityPreset = (preset) => {
    if (!onAdjustScale) return;
    if (preset === 'compact') {
      onAdjustScale(Math.max(0.82, Math.min(fontScale, 0.94)), 1.22, 9, 5);
    } else if (preset === 'spacious') {
      onAdjustScale(Math.min(1.08, Math.max(fontScale, 1.02)), 1.44, 19, 10);
    } else {
      onAdjustScale(1.0, 1.35, 14, 8);
    }
  };

  const handleUnlockPlan = async () => {
    setIsUnlocking(true);
    setCouponFeedback(null);
    try {
      const res = await verifyAndActivatePass(selectedPlanId, couponInput, 'web', receiptEmail);
      if (couponInput.trim() && !res.valid) {
        setCouponFeedback({ ok: false, text: res.message || 'Invalid coupon code.' });
      } else {
        const emailNote = res.emailSent ? ` Receipt emailed!` : '';
        setCouponFeedback({
          ok: true,
          text:
            res.finalPriceInr === 0
              ? `${res.plan?.name} unlocked FREE (${res.couponCode})! Invoice: ${res.invoiceNo}.${emailNote}`
              : `${res.plan?.name} activated (₹${res.finalPriceInr}) • Invoice: ${res.invoiceNo}.${emailNote}`
        });
        if (onPassActivated) onPassActivated(res.passState);
      }
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleRestoreCode = async () => {
    if (!restoreCodeInput.trim()) return;
    setIsUnlocking(true);
    setCouponFeedback(null);
    try {
      const res = await restorePassByCode(restoreCodeInput);
      if (res.ok) {
        setCouponFeedback({ ok: true, text: `Pass ${res.pass.passCode} restored (${res.pass.name})!` });
        setShowRestoreBox(false);
        if (onPassActivated) onPassActivated(res.passState);
      } else {
        setCouponFeedback({ ok: false, text: res.message });
      }
    } finally {
      setIsUnlocking(false);
    }
  };

  const selectedPlan = PASS_PLANS[selectedPlanId] || PASS_PLANS.pro_39;

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Exact Download Preview (A4)</h3>
              <p className="text-[11px] text-slate-500">
                Inspect &amp; resize everything cleanly BEFORE paying — 100% same output in PDF &amp; Word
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
                {!fitsTarget ? ` (Target: ${pageMode}P — tap '-' or Compact)` : ' (Fits Cleanly)'}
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

        {/* Before You Pay — Interactive Guide Strip */}
        <div className="px-4 sm:px-6 py-2 bg-blue-50/80 border-b border-blue-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-950">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>
              <strong>Before You Download Checklist:</strong> Use <strong>Font Size (-/+)</strong>,{' '}
              <strong>Line Gap</strong> &amp; <strong>Margins</strong> below to fit 1–2 pages cleanly. Want to change wording?{' '}
              <strong>Manual text editing uses 0 AI calls!</strong>
            </span>
          </div>
          {onGoToManualEdit && (
            <button
              type="button"
              onClick={onGoToManualEdit}
              className="px-2.5 py-1 rounded-lg bg-white hover:bg-blue-100 border border-blue-200 text-blue-800 font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit Text (Free)</span>
            </button>
          )}
        </div>

        {/* Interactive Font Size, Line Gap, Margin Density & Page Target Toolbar */}
        <div className="px-4 sm:px-6 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Font Size - / + */}
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-700 mr-1">Font:</span>
              <button
                type="button"
                onClick={() => onAdjustScale(Math.max(0.74, +(fontScale - 0.01).toFixed(2)), lineHeight)}
                disabled={isGeneratingPreview || fontScale <= 0.74}
                className="w-6 h-6 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                title="Decrease font size (1%)"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-xs font-mono font-bold text-blue-700 w-10 text-center">{scalePercent}%</span>
              <button
                type="button"
                onClick={() => onAdjustScale(Math.min(1.16, +(fontScale + 0.01).toFixed(2)), lineHeight)}
                disabled={isGeneratingPreview || fontScale >= 1.16}
                className="w-6 h-6 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                title="Increase font size (1%)"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            {/* Line Spacing - / + */}
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-700 mr-1">Line Gap:</span>
              <button
                type="button"
                onClick={() => onAdjustScale(fontScale, Math.max(1.08, +(lineHeight - 0.02).toFixed(2)))}
                disabled={isGeneratingPreview || lineHeight <= 1.08}
                className="w-6 h-6 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                title="Decrease line spacing"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-xs font-mono font-bold text-slate-800 w-9 text-center">{lineHeight.toFixed(2)}</span>
              <button
                type="button"
                onClick={() => onAdjustScale(fontScale, Math.min(1.50, +(lineHeight + 0.02).toFixed(2)))}
                disabled={isGeneratingPreview || lineHeight >= 1.50}
                className="w-6 h-6 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 text-slate-800 flex items-center justify-center transition cursor-pointer disabled:opacity-40"
                title="Increase line spacing"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            {/* Margins / Density Presets */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-700 px-1.5">Margins:</span>
              {['Compact', 'Normal', 'Spacious'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleDensityPreset(mode.toLowerCase())}
                  disabled={isGeneratingPreview}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    densityLabel === mode
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* 1P / 2P Target Toggle */}
            {onChangePageMode && (
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                {[1, 2].map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => onChangePageMode(pm)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      pageMode === pm
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    {pm}P Target
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={onResetScale}
              disabled={isGeneratingPreview}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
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

        {/* Scrollable Exact A4 Pages Area */}
        <div className="flex-1 overflow-y-auto bg-slate-200/80 p-4 sm:p-6 flex flex-col items-center gap-5">
          {isGeneratingPreview && previewPages.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-slate-600">
              <RefreshCw className="w-7 h-7 animate-spin text-blue-600" />
              <span className="text-xs font-semibold">Generating exact A4 download preview...</span>
            </div>
          ) : (
            previewPages.map((dataUrl, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1.5 w-full max-w-[660px]">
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

        {/* Modal Footer: 48-Hour Pass Gate OR Active Download Actions */}
        <div className="px-4 sm:px-6 py-3 bg-white border-t border-slate-200 space-y-2.5">
          {!isPassActive ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Choose a 48-Hour Download &amp; Fix Pass (Manual Edit stays 100% Free!)</span>
                </div>
                {couponFeedback && (
                  <span className={`text-[11px] font-bold ${couponFeedback.ok ? 'text-emerald-700' : 'text-red-600'}`}>
                    {couponFeedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.values(PASS_PLANS).map((plan) => {
                  const selected = selectedPlanId === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`text-left p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        selected
                          ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-200'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-slate-900">{plan.name}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-900 text-white">
                            {plan.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">{plan.tagline}</p>
                      </div>
                      <span className="text-base font-black text-blue-700 shrink-0 ml-2">₹{plan.priceInr}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="email"
                    value={receiptEmail}
                    onChange={(e) => setReceiptEmail(e.target.value)}
                    placeholder="Email for receipt (optional)"
                    className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-xs w-48 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (e.g. RESUFREE)"
                    className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-xs font-semibold w-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleUnlockPlan}
                    disabled={isUnlocking}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>
                      {couponInput.trim().toUpperCase() === 'RESUFREE'
                        ? 'Unlock Free (RESUFREE)'
                        : `Activate ${selectedPlan.name} (₹${selectedPlan.priceInr})`}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRestoreBox((v) => !v)}
                    className="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer"
                  >
                    Already Paid? Restore Pass
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Back to Editor
                  </button>
                </div>
              </div>

              {showRestoreBox && (
                <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={restoreCodeInput}
                    onChange={(e) => setRestoreCodeInput(e.target.value)}
                    placeholder="Enter Pass Code (e.g. RF-XXXX-XXXX)"
                    className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-xs font-mono font-semibold w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleRestoreCode}
                    disabled={isUnlocking}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
                  >
                    Restore 48h Pass
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  Back to Editor
                </button>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    {activePass.name}: {downloadsLeft}/{activePass.maxEdits} downloads • {aiCallsLeft} AI left (48h)
                    {activePass.passCode ? ` • Code: ${activePass.passCode}` : ''}
                    {activePass.invoiceNo ? ` • Inv: ${activePass.invoiceNo}` : ''}
                  </span>
                </span>
              </div>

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
                  <span>Confirm &amp; Download PDF</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
