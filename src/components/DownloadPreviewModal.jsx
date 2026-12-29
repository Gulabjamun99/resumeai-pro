import React, { useState, useEffect, useRef } from 'react';
import { X, Download, FileDown, Minus, Plus, RotateCcw, CheckCircle2, AlertTriangle, RefreshCw, Tag, ShieldCheck, Lock, SlidersHorizontal, ArrowLeft, ArrowRight, ZoomIn, ZoomOut } from 'lucide-react';

const PLAN_CONFIG = {
  std: { id: 'std', name: 'Standard Pass', badge: 'STD', mrp: 99, offer: 59, defaultCoupon: 'LAUNCH29', desc: 'Standard ATS Templates + PDF & Word (.docx)' },
  pro: { id: 'pro', name: 'Pro Pass', badge: 'PRO', mrp: 129, offer: 89, defaultCoupon: 'LAUNCH49', desc: 'All 230+ Templates (Photo, 2-Col, Creative) + PDF & Word' }
};

const LOCAL_FALLBACK_COUPONS = {
  LAUNCH29: { discount: 29, tier: 'std', label: 'Launch Offer (Standard)' },
  LAUNCH49: { discount: 49, tier: 'pro', label: 'Launch Offer (Pro)' },
  LAUNCH50: { discount: 49, tier: 'pro', label: 'Launch Offer (Pro)' },
  RESU30: { discount: 29, tier: 'std', label: 'Student Special' },
  RESU50: { discount: 49, tier: 'pro', label: 'Pro Launch Special' }
};

const DEFAULT_PLATFORM_FEE_INR = 9;
const PLAY_SLAB_PRICES = [19, 29, 30, 39, 40, 49, 50, 59, 68, 78, 79, 89, 98, 99, 108];

function getPlayProductIdForPrice(inr) {
  const target = Math.max(0, Math.round(Number(inr) || 0));
  if (target <= 0) return null;
  let best = PLAY_SLAB_PRICES[0];
  let bestDiff = Math.abs(target - best);
  for (const s of PLAY_SLAB_PRICES) {
    const diff = Math.abs(target - s);
    if (diff < bestDiff) {
      best = s;
      bestDiff = diff;
    }
  }
  return `rf_pass_${best}`;
}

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
  templateTier = 'pro',
  pageMode = 2,
  onAdjustScale,
  onSmartAutoFit,
  onResetScale,
  onConfirmPdfDownload,
  onConfirmDocxDownload,
  onSwitchToTemplates = null,
  isExportingPdf = false,
  isExportingDocx = false
}) {
  const isStdTemplate = templateTier === 'std' || templateTier === 'standard';
  const [selectedPlan, setSelectedPlan] = useState(isStdTemplate ? 'std' : 'pro');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [isCheckingCoupon, setIsCheckingCoupon] = useState(false);
  const [billingBusy, setBillingBusy] = useState(false);
  const [billingError, setBillingError] = useState('');
  const [mobileStep, setMobileStep] = useState('preview'); // 'preview' | 'checkout'
  const [mobileAdjustOpen, setMobileAdjustOpen] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(100);
  const [includeDocxBundle, setIncludeDocxBundle] = useState(false);
  const [livePricing, setLivePricing] = useState(null);
  const couponInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedPlan(isStdTemplate ? 'std' : 'pro');
      setAppliedCoupon(null);
      setCouponError('');
      setCouponInput('');
      setBillingBusy(false);
      setBillingError('');
      setMobileStep('preview');
      setMobileAdjustOpen(false);
      setPreviewZoom(100);
      setIncludeDocxBundle(false);

      // Fetch live pricing/fees configured in ?admin=1 (silent fallback to defaults)
      fetch('/api/payment/config')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.ok && d?.pricing) setLivePricing(d.pricing);
        })
        .catch(() => {});
    }
  }, [isOpen, isStdTemplate]);

  if (!isOpen) return null;

  const isAndroidBilling =
    typeof window !== 'undefined' &&
    Boolean(window.ResuFrameBilling && typeof window.ResuFrameBilling.postMessage === 'function');

  const totalPages = previewPages.length || 1;
  const fitsTarget = totalPages <= pageMode;
  const scalePercent = Math.round(fontScale * 100);
  const isStdLockedForPro = templateTier === 'pro';
  const effectivePlanId = isStdLockedForPro ? 'pro' : selectedPlan;
  const isPlanBlocked = isStdLockedForPro && selectedPlan === 'std';
  const basePlan = PLAN_CONFIG[effectivePlanId] || PLAN_CONFIG.pro;
  const liveTier = livePricing?.[effectivePlanId];
  const activePlan = liveTier
    ? { ...basePlan, mrp: liveTier.mrp ?? basePlan.mrp, offer: liveTier.offer ?? basePlan.offer }
    : basePlan;
  const configuredPlatformFee = livePricing?.platformFeeInr ?? DEFAULT_PLATFORM_FEE_INR;
  const configuredDocxAddon = livePricing?.docxAddonInr ?? 10;
  const discountAmount = appliedCoupon ? Math.min(appliedCoupon.discount, activePlan.offer) : 0;
  const basePayable = Math.max(0, activePlan.offer - discountAmount);
  const docxAddonInr = includeDocxBundle ? configuredDocxAddon : 0;
  const waivePlatformFee = Boolean(appliedCoupon?.waivePlatformFee || appliedCoupon?.free100);
  const effectivePlatformFee = waivePlatformFee
    ? 0
    : typeof appliedCoupon?.platformFeeInr === 'number'
    ? appliedCoupon.platformFeeInr
    : configuredPlatformFee;
  const finalPayable = waivePlatformFee ? 0 : basePayable + docxAddonInr + effectivePlatformFee;

  const handleSelectPlan = (tierId) => {
    if (isStdLockedForPro && tierId === 'std') {
      return;
    }
    setSelectedPlan(tierId);
    setAppliedCoupon(null);
    setCouponError('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
    setTimeout(() => couponInputRef.current?.focus(), 40);
  };

  const handleApplyCoupon = async (overrideCode) => {
    const code = String(overrideCode !== undefined ? overrideCode : couponInput).trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    setCouponInput(code);
    setCouponError('');
    setIsCheckingCoupon(true);
    try {
      const resp = await fetch('/api/payment/validate-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, tier: effectivePlanId })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.valid) {
          setAppliedCoupon({
            code: data.code,
            discount: data.discount,
            label: data.label || 'Promo Applied',
            waivePlatformFee: Boolean(data.waivePlatformFee),
            platformFeeInr: typeof data.platformFeeInr === 'number' ? data.platformFeeInr : DEFAULT_PLATFORM_FEE_INR
          });
          setCouponError('');
        } else {
          setAppliedCoupon(null);
          setCouponError(data.error || 'Invalid coupon code.');
        }
        return;
      }
      throw new Error('API unavailable');
    } catch {
      const fallback = LOCAL_FALLBACK_COUPONS[code];
      if (!fallback) {
        setAppliedCoupon(null);
        setCouponError('Invalid or expired coupon code.');
      } else if (fallback.tier !== 'all' && fallback.tier !== effectivePlanId) {
        setAppliedCoupon(null);
        setCouponError(`Code ${code} applies to ${fallback.tier.toUpperCase()} plan only.`);
      } else {
        setAppliedCoupon({ code, discount: fallback.discount, label: fallback.label });
        setCouponError('');
      }
    } finally {
      setIsCheckingCoupon(false);
    }
  };

  const handleDownloadAction = () => {
    if (isStdLockedForPro && selectedPlan === 'std') {
      setBillingError('This template is PRO. Please use Pro Pass or switch to a Standard template.');
      return;
    }
    const format = includeDocxBundle ? 'pdf_docx_bundle' : 'pdf';
    const proceedFn = async () => {
      // Redeem coupon server-side (increments usedCount so maxUses:1 locks immediately)
      if (appliedCoupon?.code) {
        try {
          await fetch('/api/payment/validate-coupon', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: appliedCoupon.code, tier: effectivePlanId, action: 'redeem' }),
          });
        } catch {
          // Non-blocking fallback
        }
      }
      await onConfirmPdfDownload();
      if (includeDocxBundle) {
        await new Promise((r) => setTimeout(r, 700));
        await onConfirmDocxDownload();
      }
    };
    setBillingError('');
    if (!isAndroidBilling || finalPayable === 0) {
      proceedFn();
      return;
    }
    const playProductId = getPlayProductIdForPrice(finalPayable);
    setBillingBusy(true);
    window.__resuframeOnPaymentResult = (res) => {
      setBillingBusy(false);
      if (res && res.ok) {
        setBillingError('');
        proceedFn();
      } else if (!res?.canceled) {
        setBillingError(res?.message || 'Google Play payment could not complete.');
      }
    };
    window.ResuFrameBilling.postMessage(
      JSON.stringify({
        action: 'purchase',
        tier: effectivePlanId,
        finalPrice: finalPayable,
        couponCode: appliedCoupon?.code || '',
        format,
        includeDocx: includeDocxBundle,
        playProductId
      })
    );
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-none sm:rounded-2xl shadow-2xl w-full max-w-6xl h-[100dvh] sm:h-auto sm:max-h-[95vh] flex flex-col overflow-hidden border-0 sm:border border-slate-200">
        {/* MOBILE HEADER: Step 1 (Preview) vs Step 2 (Checkout) */}
        <div className="lg:hidden px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
          {mobileStep === 'checkout' ? (
            <button
              type="button"
              onClick={() => setMobileStep('preview')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="text-xs font-black text-slate-900 truncate">Exact A4 Preview</h3>
              <span
                className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                  fitsTarget
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-300'
                }`}
              >
                {fitsTarget ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                <span>{totalPages} {totalPages === 1 ? 'Page' : 'Pages'}</span>
              </span>
              {isGeneratingPreview && <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600 shrink-0" />}
            </div>
          )}

          {mobileStep === 'checkout' && (
            <span className="text-xs font-black text-slate-900 truncate">
              Choose Pass &amp; Pay (2/2)
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer shrink-0"
            title="Close Preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* DESKTOP HEADER + Page Fit Badge (unchanged split layout) */}
        <div className="hidden lg:flex px-6 py-3.5 bg-slate-50 border-b border-slate-200 items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Exact A4 Preview</h3>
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
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer shrink-0"
            title="Close Preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* DESKTOP Toolbar (on mobile all controls live cleanly inside Adjust Layout sheet — zero hidden sideways scroll!) */}
        <div className="hidden lg:flex px-6 py-2.5 bg-white border-b border-slate-200 items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2 shrink-0">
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
        <div className={`${mobileStep === 'checkout' ? 'hidden lg:flex' : 'flex'} px-3 lg:px-6 py-1 lg:py-2 bg-amber-50 border-b border-amber-200 items-center gap-1.5 text-[10px] lg:text-[11px] text-amber-900 shrink-0`}>
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span className="lg:hidden truncate">Verify pages below — tap Zoom (+) to read small text.</span>
          <span className="hidden lg:inline">
            <strong>Verify carefully before downloading:</strong> Check every page, alignment, spelling, and spacing below. Once payment &amp; download is completed, further edits or re-downloads will require a new pass.
          </span>
        </div>

        {/* Body: Desktop Split (62/38) | Mobile 2-Step Full-Screen (Step 1 Preview -> Step 2 Checkout) */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden relative">
          {/* STEP 1 (Mobile) / LEFT COLUMN (Desktop): Exact A4 Preview + Floating Zoom Controls */}
          <div className={`${mobileStep === 'preview' ? 'flex' : 'hidden lg:flex'} flex-1 lg:w-[62%] min-h-0 flex-col relative lg:border-r border-slate-200`}>
            <div className={`flex-1 overflow-auto bg-slate-200/90 p-2 sm:p-5 flex flex-col gap-3 ${previewZoom > 100 ? 'items-start' : 'items-center'}`}>
              {isGeneratingPreview && previewPages.length === 0 ? (
                <div className="w-full py-16 flex flex-col items-center gap-3 text-slate-600">
                  <RefreshCw className="w-7 h-7 animate-spin text-blue-600" />
                  <span className="text-xs font-semibold">Generating exact A4 download preview...</span>
                </div>
              ) : (
                previewPages.map((dataUrl, idx) => (
                  <div
                    key={idx}
                    style={previewZoom > 100 ? { width: `${previewZoom}%`, minWidth: `${previewZoom}%` } : undefined}
                    className={`flex flex-col items-center gap-1 ${previewZoom > 100 ? '' : 'w-full max-w-[620px]'}`}
                  >
                    <span className="text-[10px] sm:text-[10.5px] font-mono font-bold text-slate-600 bg-white/95 px-2.5 py-0.5 rounded-full border border-slate-300 shadow-2xs">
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

            {/* Floating Mobile Zoom Pill (pinch-free reading of small text & dates) */}
            <div className="lg:hidden absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1 bg-slate-900/90 backdrop-blur text-white px-2 py-1 rounded-full shadow-lg border border-white/15">
              <button
                type="button"
                aria-label="Zoom out preview"
                onClick={() => setPreviewZoom((z) => Math.max(100, z - 25))}
                disabled={previewZoom <= 100}
                className="p-1 rounded-full hover:bg-white/15 disabled:opacity-35 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10.5px] font-mono font-bold w-10 text-center">{previewZoom}%</span>
              <button
                type="button"
                aria-label="Zoom in preview"
                onClick={() => setPreviewZoom((z) => Math.min(225, z + 25))}
                disabled={previewZoom >= 225}
                className="p-1 rounded-full hover:bg-white/15 disabled:opacity-35 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {previewZoom > 100 && (
                <button
                  type="button"
                  onClick={() => setPreviewZoom(100)}
                  className="text-[10px] font-bold bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded-full ml-0.5 cursor-pointer"
                >
                  Fit
                </button>
              )}
            </div>
          </div>

          {/* MOBILE STEP 1 BOTTOM: Expandable Adjust Layout Sheet + Quick Auto-Fit Strip + Primary Next CTA */}
          {mobileStep === 'preview' && (
            <div className="lg:hidden shrink-0 bg-white border-t border-slate-200 shadow-[0_-8px_24px_rgba(15,23,42,0.12)] z-20">
              {/* Stacked Adjust Layout Sheet (ALL controls clearly visible — ZERO sideways scrolling!) */}
              {mobileAdjustOpen && (
                <div className="px-3 pt-2.5 pb-3 bg-slate-50 border-b border-slate-200 space-y-2.5 max-h-[46vh] overflow-y-auto">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-900">Adjust Layout</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          fitsTarget
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-300'
                        }`}
                      >
                        {totalPages} {totalPages === 1 ? 'Page' : 'Pages'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={onResetScale}
                        disabled={isGeneratingPreview}
                        className="px-2 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMobileAdjustOpen(false)}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  </div>

                  {/* Row 1: Font Size & Line Gap side by side */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white border border-slate-200 rounded-xl p-2">
                      <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Font Size</span>
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => onAdjustScale(Math.max(0.74, +(fontScale - 0.01).toFixed(2)), lineHeight, pagePaddingPx, sidebarWidthPct)}
                          disabled={isGeneratingPreview || fontScale <= 0.74}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-50 border border-slate-200 text-slate-900 flex items-center justify-center cursor-pointer disabled:opacity-40"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-mono font-black text-blue-700">{scalePercent}%</span>
                        <button
                          type="button"
                          onClick={() => onAdjustScale(Math.min(1.16, +(fontScale + 0.01).toFixed(2)), lineHeight, pagePaddingPx, sidebarWidthPct)}
                          disabled={isGeneratingPreview || fontScale >= 1.16}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-50 border border-slate-200 text-slate-900 flex items-center justify-center cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-2">
                      <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Line Gap</span>
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => onAdjustScale(fontScale, Math.max(1.08, +(lineHeight - 0.02).toFixed(2)), pagePaddingPx, sidebarWidthPct)}
                          disabled={isGeneratingPreview || lineHeight <= 1.08}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-50 border border-slate-200 text-slate-900 flex items-center justify-center cursor-pointer disabled:opacity-40"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-mono font-black text-slate-800">{lineHeight.toFixed(2)}</span>
                        <button
                          type="button"
                          onClick={() => onAdjustScale(fontScale, Math.min(1.50, +(lineHeight + 0.02).toFixed(2)), pagePaddingPx, sidebarWidthPct)}
                          disabled={isGeneratingPreview || lineHeight >= 1.50}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-50 border border-slate-200 text-slate-900 flex items-center justify-center cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Side Margin */}
                  <div className="bg-white border border-slate-200 rounded-xl p-2 flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-bold text-slate-600 uppercase tracking-wide shrink-0">Side Margin</span>
                    <div className="flex items-center gap-1 flex-1 justify-end">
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
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            pagePaddingPx === m.px
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Row 3: 2-Column Divider Split (when active template is 2-column) */}
                  {isTwoColumn && (
                    <div className="bg-white border border-slate-200 rounded-xl p-2 flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-bold text-slate-600 uppercase tracking-wide shrink-0">Column Split</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAdjustScale(fontScale, lineHeight, pagePaddingPx, Math.max(24, sidebarWidthPct - 1))}
                          disabled={isGeneratingPreview || sidebarWidthPct <= 24}
                          className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-slate-900 flex items-center justify-center cursor-pointer disabled:opacity-40"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-mono font-black text-indigo-700 w-10 text-center">{sidebarWidthPct}%</span>
                        <button
                          type="button"
                          onClick={() => onAdjustScale(fontScale, lineHeight, pagePaddingPx, Math.min(38, sidebarWidthPct + 1))}
                          disabled={isGeneratingPreview || sidebarWidthPct >= 38}
                          className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-slate-900 flex items-center justify-center cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Row 4: Auto-Fit 1 Page / 2 Pages */}
                  {onSmartAutoFit && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-2 flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-bold text-blue-900 uppercase tracking-wide shrink-0">Auto-Fit</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSmartAutoFit(1)}
                          disabled={isGeneratingPreview}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            pageMode === 1 ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 border border-blue-200'
                          }`}
                        >
                          1 Page
                        </button>
                        <button
                          type="button"
                          onClick={() => onSmartAutoFit(2)}
                          disabled={isGeneratingPreview}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            pageMode === 2 ? 'bg-blue-600 text-white' : 'bg-white text-blue-700 border border-blue-200'
                          }`}
                        >
                          2 Pages
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Slim Quick Control Strip (Always Visible on Step 1) */}
              <div className="px-2.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                {onSmartAutoFit ? (
                  <div className="flex items-center gap-1 bg-blue-50 border border-blue-200 rounded-lg p-0.5">
                    <span className="text-[10px] font-bold text-blue-900 px-1.5">Auto-Fit:</span>
                    <button
                      type="button"
                      onClick={() => onSmartAutoFit(1)}
                      disabled={isGeneratingPreview}
                      className={`px-2 py-1 rounded-md text-[10.5px] font-bold cursor-pointer ${
                        pageMode === 1 ? 'bg-blue-600 text-white' : 'text-blue-700'
                      }`}
                    >
                      1 Page
                    </button>
                    <button
                      type="button"
                      onClick={() => onSmartAutoFit(2)}
                      disabled={isGeneratingPreview}
                      className={`px-2 py-1 rounded-md text-[10.5px] font-bold cursor-pointer ${
                        pageMode === 2 ? 'bg-blue-600 text-white' : 'text-blue-700'
                      }`}
                    >
                      2 Pages
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-600">Font {scalePercent}%</span>
                )}

                <button
                  type="button"
                  onClick={() => setMobileAdjustOpen((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 border transition cursor-pointer shrink-0 ${
                    mobileAdjustOpen
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-800 border-slate-300 hover:border-blue-400'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Adjust Layout</span>
                </button>
              </div>

              {/* Primary Sticky Step 1 CTA -> Step 2 Full Checkout */}
              <div className="px-3 py-2.5 bg-white">
                <button
                  type="button"
                  onClick={() => {
                    setMobileAdjustOpen(false);
                    setMobileStep('checkout');
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <span className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-full ${
                    !isStdTemplate ? 'bg-amber-300 text-slate-900' : 'bg-emerald-300 text-slate-900'
                  }`}>
                    {!isStdTemplate ? 'PRO' : 'STD'}
                  </span>
                  <span>
                    ₹{finalPayable} • Next: Choose Pass &amp; Pay
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 (Mobile Full-Screen) / RIGHT COLUMN (Desktop Split): Pass, Coupon, Breakdown & Sticky Pay/Download Buttons */}
          <div className={`${
            mobileStep === 'checkout' ? 'flex flex-1 min-h-0' : 'hidden lg:flex'
          } lg:flex-none lg:w-[38%] bg-slate-50/95 flex-col overflow-hidden shrink-0`}>
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3.5">
              {/* Mobile Compact Resume Summary Card */}
              <div className="lg:hidden bg-white p-2.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {previewPages[0] && (
                    <img
                      src={previewPages[0]}
                      alt="Mini CV thumbnail"
                      className="w-9 h-12 object-cover object-top rounded border border-slate-300 shrink-0 bg-white"
                    />
                  )}
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-900 block truncate">Exact A4 Resume</span>
                    <span className="text-[10.5px] text-slate-500 block">
                      {totalPages} {totalPages === 1 ? 'Page' : 'Pages'} • {isStdTemplate ? 'STD' : 'PRO'} Template
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileStep('preview')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-blue-700 shrink-0 cursor-pointer"
                >
                  View
                </button>
              </div>
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                  Choose Download Pass
                </h4>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  templateTier === 'pro'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}>
                  Template: {templateTier === 'pro' ? 'PRO' : 'STD'}
                </span>
              </div>

              {/* Plan Cards: Standard vs Pro */}
              <div className="space-y-2">
                {['std', 'pro'].map((tierId) => {
                  const baseCard = PLAN_CONFIG[tierId];
                  const liveCard = livePricing?.[tierId];
                  const p = liveCard
                    ? { ...baseCard, mrp: liveCard.mrp ?? baseCard.mrp, offer: liveCard.offer ?? baseCard.offer }
                    : baseCard;
                  const isLocked = isStdLockedForPro && tierId === 'std';
                  const isSelected = effectivePlanId === tierId && !isLocked;
                  return (
                    <button
                      key={tierId}
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleSelectPlan(tierId)}
                      className={`w-full text-left p-3 rounded-xl border transition ${
                        isLocked
                          ? 'bg-slate-100/80 border-slate-200 opacity-65 cursor-not-allowed'
                          : isSelected
                          ? 'bg-white border-blue-600 ring-2 ring-blue-500/20 shadow-xs cursor-pointer'
                          : 'bg-white/80 border-slate-200 hover:border-blue-300 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full flex items-center gap-0.5 ${
                            isLocked
                              ? 'bg-slate-200 text-slate-600 border border-slate-300'
                              : tierId === 'pro'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}>
                            {isLocked && <Lock className="w-2.5 h-2.5" />}
                            {p.badge}
                          </span>
                          <span className="text-xs font-bold text-slate-900">{p.name}</span>
                        </div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-[11px] text-slate-400 line-through">₹{p.mrp}</span>
                          <span className="text-sm font-black text-slate-900">₹{p.offer}</span>
                        </div>
                      </div>
                      <p className="text-[10.5px] text-slate-500 mt-1">
                        {isLocked ? 'Locked — active template is PRO. Choose a Standard template for ₹59.' : p.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {isStdLockedForPro && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  <span>Active template is <strong>PRO</strong> (requires Pro Pass).</span>
                  {onSwitchToTemplates && (
                    <button
                      type="button"
                      onClick={onSwitchToTemplates}
                      className="font-bold text-blue-700 hover:text-blue-900 underline cursor-pointer"
                    >
                      Switch to STD template (₹59)
                    </button>
                  )}
                </div>
              )}

              {/* Coupon Code Box */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-blue-600" />
                    Have a Coupon / College Code?
                  </span>
                  {!appliedCoupon && (
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon(activePlan.defaultCoupon)}
                      disabled={isCheckingCoupon}
                      className="text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-full transition cursor-pointer"
                    >
                      Tap: {activePlan.defaultCoupon}
                    </button>
                  )}
                </div>

                <div className="flex gap-1.5">
                  <div className="relative flex-1 min-w-0">
                    <input
                      ref={couponInputRef}
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value);
                        if (couponError) setCouponError('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyCoupon();
                        }
                      }}
                      placeholder={`Enter code (e.g. ${activePlan.defaultCoupon})`}
                      autoComplete="off"
                      spellCheck={false}
                      className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-xs font-mono uppercase pl-2.5 pr-7 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    />
                    {(couponInput || appliedCoupon) && (
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        aria-label="Clear coupon code"
                        title="Clear / Remove coupon"
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyCoupon()}
                    disabled={isCheckingCoupon || !couponInput.trim()}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer disabled:opacity-40 shrink-0"
                  >
                    {isCheckingCoupon ? '...' : 'Apply'}
                  </button>
                </div>

                {appliedCoupon && (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                    <span className="font-bold">✓ {appliedCoupon.code} applied (-₹{discountAmount})</span>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="px-2 py-0.5 rounded-md bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-[10.5px] font-bold flex items-center gap-0.5 cursor-pointer shrink-0"
                    >
                      <X className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
                {couponError && (
                  <p className="text-[10.5px] text-rose-600 font-medium">{couponError}</p>
                )}
              </div>

              {/* File Format Choice: PDF Only (Default) vs PDF + Word (.docx) Bundle (+₹10) */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                <span className="text-[11px] font-bold text-slate-800 block">
                  Download Format
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIncludeDocxBundle(false)}
                    className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                      !includeDocxBundle
                        ? 'bg-blue-50/70 border-blue-600 ring-1 ring-blue-500/30'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-black text-slate-900">PDF Only</span>
                      <span className="text-[11px] font-black text-blue-700">₹{basePayable}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 block mt-0.5">Crisp A4 ATS PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIncludeDocxBundle(true)}
                    className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                      includeDocxBundle
                        ? 'bg-blue-50/70 border-blue-600 ring-1 ring-blue-500/30'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-black text-slate-900">PDF + Word</span>
                      <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">+₹10</span>
                    </div>
                    <span className="text-[10px] text-slate-500 block mt-0.5">Both PDF &amp; .docx</span>
                  </button>
                </div>
              </div>

              {/* Price Breakdown Summary */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Regular Price</span>
                  <span className="line-through">₹{activePlan.mrp}</span>
                </div>
                <div className="flex justify-between text-slate-700 font-medium">
                  <span>Introductory Launch Offer</span>
                  <span>₹{activePlan.offer}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>- ₹{discountAmount}</span>
                  </div>
                )}
                {includeDocxBundle && (
                  <div className="flex justify-between text-blue-700 font-semibold">
                    <span>Word (.docx) Bundle Add-on</span>
                    <span>{waivePlatformFee ? 'Waived (₹0)' : '+ ₹10'}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-700 font-medium">
                  <span>Platform Fee</span>
                  <span className={waivePlatformFee ? 'text-emerald-700 font-bold' : ''}>
                    {waivePlatformFee ? '₹0 (Waived)' : `₹${effectivePlatformFee}`}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-slate-200 flex justify-between items-baseline font-black text-slate-950">
                  <span>Final Payable</span>
                  <span className="text-base text-blue-700">₹{finalPayable}</span>
                </div>
              </div>
            </div>

            {/* ALWAYS-VISIBLE Sticky Download & Pay Footer (NEVER scrolls away on Mobile!) */}
            <div className="shrink-0 space-y-2 p-3.5 sm:p-5 pt-2.5 border-t border-slate-200 bg-white shadow-[0_-6px_20px_rgba(15,23,42,0.08)]">
              {billingError && (
                <div className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-2">
                  {billingError}
                </div>
              )}
              <button
                type="button"
                onClick={handleDownloadAction}
                disabled={isExportingPdf || isExportingDocx || isGeneratingPreview || billingBusy || isPlanBlocked}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-black text-white flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer disabled:opacity-50"
              >
                {isExportingPdf || isExportingDocx || billingBusy ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : includeDocxBundle ? (
                  <FileDown className="w-4 h-4" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {includeDocxBundle
                    ? isAndroidBilling
                      ? `Pay ₹${finalPayable} via Google Play (PDF + Word)`
                      : `Confirm & Download PDF + Word (₹${finalPayable})`
                    : finalPayable === 0
                    ? 'Unlock Free & Download PDF'
                    : isAndroidBilling
                    ? `Pay ₹${finalPayable} via Google Play (PDF)`
                    : `Confirm & Download PDF (₹${finalPayable})`}
                </span>
              </button>

              <p className="text-[10px] text-slate-500 text-center">
                One-time digital pass (no auto-renewal). Official Payment Receipt provided.
              </p>

              <div className="flex items-center justify-between pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined' && window.innerWidth < 1024 && mobileStep === 'checkout') {
                      setMobileStep('preview');
                    } else {
                      onClose();
                    }
                  }}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline cursor-pointer"
                >
                  <span className="lg:hidden">← Back to Preview</span>
                  <span className="hidden lg:inline">← Back to Editor</span>
                </button>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Instant A4 Export
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
