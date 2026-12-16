/**
 * Standalone Coupon Validation Endpoint (Zero touch to existing /api/cv/* backend)
 *
 * Configure custom college/campaign coupons anytime in Vercel Dashboard -> Environment Variables:
 * COUPON_CODES_JSON='{"NIT50":{"discount":50,"tier":"all","active":true},"LPU40":{"discount":40,"tier":"all","active":true}}'
 */

const DEFAULT_COUPONS = {
  LAUNCH29: { discount: 29, tier: 'std', label: 'Launch Offer (Standard)', active: true },
  LAUNCH50: { discount: 50, tier: 'pro', label: 'Launch Offer (Pro)', active: true },
  RESU30: { discount: 29, tier: 'std', label: 'Student Special', active: true },
  RESU50: { discount: 50, tier: 'pro', label: 'Pro Launch Special', active: true }
};

const PLAN_PRICES = {
  std: { mrp: 99, offer: 59, name: 'Standard Pass (STD)' },
  pro: { mrp: 129, offer: 89, name: 'Pro Pass (PRO)' }
};

function loadCoupons() {
  const raw = process.env.COUPON_CODES_JSON;
  if (!raw) return DEFAULT_COUPONS;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return { ...DEFAULT_COUPONS, ...parsed };
    }
  } catch {
    // Fallback to defaults if env JSON is malformed
  }
  return DEFAULT_COUPONS;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { code, tier } = req.body || {};
    const normalizedTier = tier === 'std' ? 'std' : 'pro';
    const plan = PLAN_PRICES[normalizedTier];
    const cleanCode = String(code || '').trim().toUpperCase();

    if (!cleanCode) {
      return res.status(400).json({ valid: false, error: 'Please enter a coupon code.' });
    }

    const coupons = loadCoupons();
    const coupon = coupons[cleanCode];

    if (!coupon || coupon.active === false) {
      return res.status(200).json({
        valid: false,
        code: cleanCode,
        error: 'Invalid or expired coupon code.',
        offerPrice: plan.offer,
        discount: 0,
        finalPrice: plan.offer
      });
    }

    if (coupon.tier && coupon.tier !== 'all' && coupon.tier !== normalizedTier) {
      return res.status(200).json({
        valid: false,
        code: cleanCode,
        error: `Code ${cleanCode} applies to ${coupon.tier.toUpperCase()} plan only.`,
        offerPrice: plan.offer,
        discount: 0,
        finalPrice: plan.offer
      });
    }

    const rawDiscount = Math.max(0, Number(coupon.discount) || 0);
    const appliedDiscount = Math.min(rawDiscount, plan.offer);
    const finalPrice = Math.max(0, plan.offer - appliedDiscount);

    return res.status(200).json({
      valid: true,
      code: cleanCode,
      label: coupon.label || 'Promo Applied',
      offerPrice: plan.offer,
      discount: appliedDiscount,
      finalPrice
    });
  } catch (err) {
    return res.status(500).json({ valid: false, error: 'Unable to validate coupon right now.' });
  }
}
