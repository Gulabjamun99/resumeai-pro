// Local 48-Hour Pass & AI Call Ledger (Zero-cost manual edits, capped AI calls for >80% margin)

export const PASS_STORAGE_KEY = 'resuframe_pass_v1';

export const PASS_PLANS = {
  quick_29: {
    id: 'quick_29',
    name: 'Quick Pass',
    priceInr: 29,
    maxEdits: 2,
    maxAiCalls: 3, // 1 free preview + 2 AI tweaks
    validHours: 48,
    adFree: false,
    badge: '2 Edits • 48h',
    tagline: '2 Edits & Re-Downloads • 3 AI Calls • 48h'
  },
  pro_39: {
    id: 'pro_39',
    name: 'Pro Pass',
    priceInr: 39,
    maxEdits: 5,
    maxAiCalls: 6, // 1 free preview + 5 AI tweaks
    validHours: 48,
    adFree: true,
    badge: 'Most Popular',
    tagline: '5 Edits & Re-Downloads • 6 AI Calls • 48h • Ad-Free'
  }
};

const OFFLINE_COUPONS = {
  RESUFREE: { discountPct: 100, adFree: true, label: 'Launch Offer: 100% Free Unlock' },
  FRAME50: { discountPct: 50, adFree: true, label: 'Early-Bird 50% Discount' },
  CAMPUS25: { discountPct: 25, adFree: false, label: 'Student 25% Discount' }
};

function readRawPass() {
  if (typeof window === 'undefined' || !window.localStorage) return { freeAiUsed: 0, activePass: null };
  try {
    const raw = window.localStorage.getItem(PASS_STORAGE_KEY);
    if (!raw) return { freeAiUsed: 0, activePass: null };
    const parsed = JSON.parse(raw);
    if (parsed?.activePass?.expiresAt && Date.now() > parsed.activePass.expiresAt) {
      const next = { freeAiUsed: parsed.freeAiUsed || 0, activePass: null };
      window.localStorage.setItem(PASS_STORAGE_KEY, JSON.stringify(next));
      return next;
    }
    return { freeAiUsed: parsed.freeAiUsed || 0, activePass: parsed.activePass || null };
  } catch {
    return { freeAiUsed: 0, activePass: null };
  }
}

function writeRawPass(state) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PASS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function getPassState() {
  return readRawPass();
}

export function getRemainingFreeAiCalls() {
  const { freeAiUsed, activePass } = readRawPass();
  if (activePass) {
    return Math.max(0, (activePass.maxAiCalls || 0) - (activePass.aiCallsUsed || 0));
  }
  return Math.max(0, 1 - freeAiUsed);
}

export function canUseAiCall() {
  const { freeAiUsed, activePass } = readRawPass();
  if (activePass) {
    const left = (activePass.maxAiCalls || 0) - (activePass.aiCallsUsed || 0);
    if (left > 0) return { allowed: true, remaining: left, mode: 'pass' };
    return {
      allowed: false,
      remaining: 0,
      mode: 'pass_exhausted',
      message: `Your ${activePass.name} AI call limit (${activePass.maxAiCalls}) is used up. Manual editing & font resizing remain 100% free, or renew a pass to run more AI rewrites.`
    };
  }
  if (freeAiUsed < 1) {
    return { allowed: true, remaining: 1 - freeAiUsed, mode: 'free_preview' };
  }
  return {
    allowed: false,
    remaining: 0,
    mode: 'need_pass',
    message: 'Your 1 free AI preview edit is used. Manual editing & font/margin resizing are 100% free! Unlock ₹29 Quick Pass (3 AI calls) or ₹39 Pro Pass (6 AI calls) inside Download Preview.'
  };
}

function syncPassUsageToServer(action, passCode) {
  if (!passCode || typeof fetch === 'undefined') return;
  fetch('/api/entitlements/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, passCode, platform: 'web' })
  }).catch(() => {});
}

export function consumeAiCall() {
  const state = readRawPass();
  if (state.activePass) {
    state.activePass.aiCallsUsed = (state.activePass.aiCallsUsed || 0) + 1;
    syncPassUsageToServer('consume_ai', state.activePass.passCode);
  } else {
    state.freeAiUsed = (state.freeAiUsed || 0) + 1;
  }
  writeRawPass(state);
  return state;
}

export function canDownloadResume() {
  const { activePass } = readRawPass();
  if (!activePass) return { allowed: false, remaining: 0, activePass: null };
  const remaining = Math.max(0, (activePass.maxEdits || 0) - (activePass.editsUsed || 0));
  return { allowed: remaining > 0, remaining, activePass };
}

export function consumeDownloadSlot() {
  const state = readRawPass();
  if (!state.activePass) return state;
  state.activePass.editsUsed = (state.activePass.editsUsed || 0) + 1;
  syncPassUsageToServer('consume_download', state.activePass.passCode);
  writeRawPass(state);
  return state;
}

export async function restorePassByCode(passCode) {
  const clean = String(passCode || '').trim().toUpperCase();
  if (!clean) return { ok: false, message: 'Please enter your Pass Code (e.g. RF-XXXX-XXXX).' };
  try {
    const resp = await fetch('/api/entitlements/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'restore', passCode: clean, platform: 'web' })
    });
    const data = await resp.json();
    if (!data?.ok || !data?.pass) {
      return { ok: false, message: data?.message || 'Pass Code not found or expired.' };
    }
    const state = readRawPass();
    state.activePass = data.pass;
    writeRawPass(state);
    return { ok: true, passState: state, pass: data.pass };
  } catch {
    return { ok: false, message: 'Could not reach server to restore Pass Code.' };
  }
}

export async function verifyAndActivatePass(planId = 'pro_39', couponCode = '', platform = 'web', receiptEmail = '') {
  const plan = PASS_PLANS[planId] || PASS_PLANS.pro_39;
  const cleanCode = String(couponCode || '').trim().toUpperCase();
  let result = null;

  try {
    const resp = await fetch('/api/entitlements/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId: plan.id, couponCode: cleanCode, platform })
    });
    if (resp.ok) {
      result = await resp.json();
    }
  } catch {
    // Offline/Vite preview fallback below
  }

  if (!result) {
    const coupon = cleanCode ? OFFLINE_COUPONS[cleanCode] : null;
    if (cleanCode && !coupon) {
      return { ok: false, valid: false, message: `Coupon "${cleanCode}" is not valid.` };
    }
    const discountPct = coupon?.discountPct || 0;
    result = {
      ok: true,
      valid: Boolean(coupon),
      plan,
      basePriceInr: plan.priceInr,
      finalPriceInr: Math.round(plan.priceInr * (1 - discountPct / 100)),
      discountPct,
      maxEdits: plan.maxEdits,
      maxAiCalls: plan.maxAiCalls,
      validHours: plan.validHours,
      adFree: plan.adFree || Boolean(coupon?.adFree),
      couponCode: cleanCode || null,
      message: coupon ? coupon.label : `${plan.name} selected`
    };
  }

  if (cleanCode && !result.valid) {
    return result;
  }

  const state = readRawPass();
  const now = Date.now();
  const validMs = (result.validHours || plan.validHours || 48) * 60 * 60 * 1000;
  const fallbackCode = `RF-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const passCode = result.passCode || result.pass?.passCode || fallbackCode;
  const finalPriceInr = result.finalPriceInr ?? plan.priceInr;
  const maxEdits = result.maxEdits ?? plan.maxEdits;
  const validHours = result.validHours ?? plan.validHours;

  let invoiceNo = `RF-INV-${new Date().toISOString().slice(0, 7).replace('-', '')}-${passCode.slice(-4)}`;
  let emailSent = false;
  try {
    const invResp = await fetch('/api/receipts/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: String(receiptEmail || '').trim(),
        passCode,
        planId: plan.id,
        planName: plan.name,
        basePriceInr: plan.priceInr,
        discountInr: Math.max(0, plan.priceInr - finalPriceInr),
        amountInr: finalPriceInr,
        maxEdits,
        validHours,
        couponCode: result.couponCode || null,
        platform
      })
    });
    if (invResp.ok) {
      const invData = await invResp.json();
      if (invData?.invoiceNo) invoiceNo = invData.invoiceNo;
      emailSent = Boolean(invData?.emailSent);
    }
  } catch {
    // Offline fallback invoiceNo already generated
  }

  state.activePass = {
    passCode,
    invoiceNo,
    emailSent,
    planId: plan.id,
    name: plan.name,
    priceInr: finalPriceInr,
    maxEdits,
    editsUsed: 0,
    maxAiCalls: result.maxAiCalls ?? plan.maxAiCalls,
    aiCallsUsed: Math.min(state.freeAiUsed || 0, 1), // 1st free call counts toward total quota
    validHours,
    adFree: Boolean(result.adFree),
    couponCode: result.couponCode || null,
    unlockedAt: now,
    expiresAt: now + validMs
  };
  writeRawPass(state);
  return { ...result, activated: true, invoiceNo, emailSent, passState: state };
}
