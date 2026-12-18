/**
 * Standalone Coupon Validation Endpoint (Zero touch to existing /api/cv/* backend)
 *
 * Configure custom college/campaign coupons anytime in Vercel Dashboard -> Environment Variables:
 * COUPON_CODES_JSON='{"NIT50":{"discount":50,"tier":"all","active":true},"LPU40":{"discount":40,"tier":"all","active":true}}'
 */

const DEFAULT_COUPONS = {
  LAUNCH29: { discount: 29, tier: 'std', label: 'Launch Offer (Standard)', active: true },
  LAUNCH49: { discount: 49, tier: 'pro', label: 'Launch Offer (Pro)', active: true },
  LAUNCH50: { discount: 49, tier: 'pro', label: 'Launch Offer (Pro)', active: true },
  RESU30: { discount: 29, tier: 'std', label: 'Student Special', active: true },
  RESU50: { discount: 49, tier: 'pro', label: 'Pro Launch Special', active: true }
};

const DEFAULT_PLAN_PRICES = {
  std: { mrp: 99, offer: 59, name: 'Standard Pass (STD)' },
  pro: { mrp: 129, offer: 89, name: 'Pro Pass (PRO)' }
};

const PLAY_SLAB_PRICES = [19, 29, 30, 39, 40, 49, 59, 79, 89, 99];

function playProductIdForPrice(inr) {
  const n = Math.max(0, Math.round(Number(inr) || 0));
  if (n <= 0) return null;
  let best = PLAY_SLAB_PRICES[0];
  let bestDiff = Math.abs(n - best);
  for (const s of PLAY_SLAB_PRICES) {
    const diff = Math.abs(n - s);
    if (diff < bestDiff) {
      best = s;
      bestDiff = diff;
    }
  }
  return `rf_pass_${best}`;
}

function loadPlanPrices() {
  const raw = process.env.PLAN_PRICES_JSON;
  if (!raw) return DEFAULT_PLAN_PRICES;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        std: { ...DEFAULT_PLAN_PRICES.std, ...(parsed.std || {}) },
        pro: { ...DEFAULT_PLAN_PRICES.pro, ...(parsed.pro || {}) }
      };
    }
  } catch {
    // Fallback to defaults if env JSON is malformed
  }
  return DEFAULT_PLAN_PRICES;
}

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
    const planPrices = loadPlanPrices();
    const plan = planPrices[normalizedTier];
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
        finalPrice: plan.offer,
        playProductId: playProductIdForPrice(plan.offer)
      });
    }

    if (coupon.tier && coupon.tier !== 'all' && coupon.tier !== normalizedTier) {
      return res.status(200).json({
        valid: false,
        code: cleanCode,
        error: `Code ${cleanCode} applies to ${coupon.tier.toUpperCase()} plan only.`,
        offerPrice: plan.offer,
        discount: 0,
        finalPrice: plan.offer,
        playProductId: playProductIdForPrice(plan.offer)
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
      finalPrice,
      playProductId: playProductIdForPrice(finalPrice)
    });
  } catch (err) {
    return res.status(500).json({ valid: false, error: 'Unable to validate coupon right now.' });
  }
}
