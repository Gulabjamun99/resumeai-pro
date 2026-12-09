// Vercel Serverless Function: /api/entitlements/verify
// Unified ₹29 Quick Pass (2 Edits / 48h), ₹39 Pro Pass (5 Edits / 48h) & Coupon Check for Web + Android

import { applyCors, checkRateLimit } from '../_security.js';

const PLAN_CATALOG = {
  quick_29: {
    id: 'quick_29',
    name: 'Quick Pass',
    basePriceInr: 29,
    maxEdits: 2,
    maxAiCalls: 3, // 1 free preview parse/tailor + 2 AI edits
    validHours: 48,
    adFree: false,
    tagline: '2 Edits & Re-Downloads • 3 AI Calls • 48h'
  },
  pro_39: {
    id: 'pro_39',
    name: 'Pro Pass',
    basePriceInr: 39,
    maxEdits: 5,
    maxAiCalls: 6, // 1 free preview parse/tailor + 5 AI edits
    validHours: 48,
    adFree: true,
    tagline: '5 Edits & Re-Downloads • 6 AI Calls • 48h • Ad-Free'
  }
};

const COUPON_CATALOG = {
  RESUFREE: { discountPct: 100, adFree: true, label: 'Launch Offer: 100% Free Unlock' },
  FRAME50: { discountPct: 50, adFree: true, label: 'Early-Bird 50% Discount' },
  CAMPUS25: { discountPct: 25, adFree: false, label: 'Student 25% Discount' }
};

export default async function handler(req, res) {
  const cors = applyCors(req, res);
  if (cors.handled) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }
  if (!checkRateLimit(req, res, 30)) return;

  try {
    const { couponCode = '', planId = 'pro_39', platform = 'web' } = req.body || {};
    const selectedPlan = PLAN_CATALOG[planId] || PLAN_CATALOG.pro_39;
    const normalized = String(couponCode).trim().toUpperCase();

    if (!normalized) {
      return res.status(200).json({
        ok: true,
        platform,
        plan: selectedPlan,
        plans: Object.values(PLAN_CATALOG),
        basePriceInr: selectedPlan.basePriceInr,
        finalPriceInr: selectedPlan.basePriceInr,
        discountPct: 0,
        maxEdits: selectedPlan.maxEdits,
        maxAiCalls: selectedPlan.maxAiCalls,
        validHours: selectedPlan.validHours,
        adFree: selectedPlan.adFree,
        valid: false,
        message: `${selectedPlan.name} (₹${selectedPlan.basePriceInr} for ${selectedPlan.maxEdits} edits / ${selectedPlan.validHours}h)`
      });
    }

    const match = COUPON_CATALOG[normalized];
    if (!match) {
      return res.status(200).json({
        ok: false,
        platform,
        plan: selectedPlan,
        plans: Object.values(PLAN_CATALOG),
        basePriceInr: selectedPlan.basePriceInr,
        finalPriceInr: selectedPlan.basePriceInr,
        discountPct: 0,
        maxEdits: selectedPlan.maxEdits,
        maxAiCalls: selectedPlan.maxAiCalls,
        validHours: selectedPlan.validHours,
        adFree: selectedPlan.adFree,
        valid: false,
        message: `Coupon "${normalized}" is not valid.`
      });
    }

    const finalPriceInr = Math.round(selectedPlan.basePriceInr * (1 - match.discountPct / 100));
    return res.status(200).json({
      ok: true,
      platform,
      couponCode: normalized,
      plan: selectedPlan,
      plans: Object.values(PLAN_CATALOG),
      basePriceInr: selectedPlan.basePriceInr,
      finalPriceInr,
      discountPct: match.discountPct,
      maxEdits: selectedPlan.maxEdits,
      maxAiCalls: selectedPlan.maxAiCalls,
      validHours: selectedPlan.validHours,
      adFree: selectedPlan.adFree || match.adFree,
      valid: true,
      message: match.label
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Entitlement check failed.' });
  }
}
