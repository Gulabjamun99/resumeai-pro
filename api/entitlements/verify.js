// Vercel Serverless Function: /api/entitlements/verify
// Unified Coupon, ₹50 Early-Access Pass & Ad-Free Entitlement Check for Web + Android App

const BASE_PRICE_INR = 50;

const COUPON_CATALOG = {
  RESUFREE: { discountPct: 100, adFree: true, label: 'Launch Offer: 100% Free Unlock' },
  FRAME50: { discountPct: 50, adFree: true, label: 'Early-Bird 50% Discount' },
  CAMPUS25: { discountPct: 25, adFree: false, label: 'Student 25% Discount' }
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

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
