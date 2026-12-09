// Vercel Serverless Function: /api/entitlements/verify
// Unified Coupon, ₹50 Early-Access Pass & Ad-Free Entitlement Check for Web + Android App

import { applyCors, checkRateLimit } from '../_security.js';

const BASE_PRICE_INR = 50;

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
    const { couponCode = '', platform = 'web' } = req.body || {};
    const normalized = String(couponCode).trim().toUpperCase();

    if (!normalized) {
      return res.status(200).json({
        ok: true,
        platform,
        basePriceInr: BASE_PRICE_INR,
        finalPriceInr: BASE_PRICE_INR,
        discountPct: 0,
        adFree: false,
        valid: false,
        message: 'Standard Early-Access Pass'
      });
    }

    const match = COUPON_CATALOG[normalized];
    if (!match) {
      return res.status(200).json({
        ok: false,
        platform,
        basePriceInr: BASE_PRICE_INR,
        finalPriceInr: BASE_PRICE_INR,
        discountPct: 0,
        adFree: false,
        valid: false,
        message: `Coupon "${normalized}" is not valid.`
      });
    }

    const finalPriceInr = Math.round(BASE_PRICE_INR * (1 - match.discountPct / 100));
    return res.status(200).json({
      ok: true,
      platform,
      couponCode: normalized,
      basePriceInr: BASE_PRICE_INR,
      finalPriceInr,
      discountPct: match.discountPct,
      adFree: match.adFree,
      valid: true,
      message: match.label
    });
  } catch (err) {
    console.error('Entitlement verify error:', err);
    return res.status(500).json({ error: 'Failed to verify entitlement.' });
  }
}
