/**
 * Standalone Coupon Validation Endpoint (Zero touch to existing /api/cv/* backend)
 *
 * Configure custom college/campaign coupons & pricing anytime in Vercel Dashboard -> Environment Variables:
 *   PLAN_PRICES_JSON='{"std":{"mrp":99,"offer":59},"pro":{"mrp":129,"offer":89}}'
 *   PLATFORM_FEE_INR='9'
 *   COUPON_CODES_JSON='{"NIT50":{"discount":50,"tier":"all","active":true},"LPU40":{"discount":40,"tier":"all","active":true}}'
 *   ADMIN_FREE_CODES='YOUR_SECRET_CODE_1,YOUR_SECRET_CODE_2'  (100% free + waives platform fee; never exposed in client!)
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

const DEFAULT_PLATFORM_FEE_INR = 9;
const PLAY_SLAB_PRICES = [19, 29, 30, 39, 40, 49, 50, 59, 68, 78, 79, 89, 98, 99, 108];

function loadPlatformFeeInr() {
  const raw = process.env.PLATFORM_FEE_INR;
  if (raw === undefined || raw === null || raw === '') return DEFAULT_PLATFORM_FEE_INR;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_PLATFORM_FEE_INR;
  return Math.round(parsed);
}

function loadAdminFreeCodes() {
  const raw = String(process.env.ADMIN_FREE_CODES || '').trim();
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
  );
}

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
    const platformFeeInr = loadPlatformFeeInr();
    const cleanCode = String(code || '').trim().toUpperCase();

    if (!cleanCode) {
      return res.status(400).json({ valid: false, error: 'Please enter a coupon code.' });
    }

    // Secret server-side owner/test bypass codes (100% free + waives platform fee)
    const adminFreeCodes = loadAdminFreeCodes();
    if (adminFreeCodes.has(cleanCode)) {
      return res.status(200).json({
        valid: true,
        code: cleanCode,
        label: 'Owner Test Access (100% Free)',
        offerPrice: plan.offer,
        discount: plan.offer,
        waivePlatformFee: true,
        platformFeeInr: 0,
        finalPrice: 0,
        isAdminBypass: true,
        playProductId: null
      });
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
        platformFeeInr,
        finalPrice: plan.offer + platformFeeInr,
        playProductId: playProductIdForPrice(plan.offer + platformFeeInr)
      });
    }

    if (coupon.tier && coupon.tier !== 'all' && coupon.tier !== normalizedTier) {
      return res.status(200).json({
        valid: false,
        code: cleanCode,
        error: `Code ${cleanCode} applies to ${coupon.tier.toUpperCase()} plan only.`,
        offerPrice: plan.offer,
        discount: 0,
        platformFeeInr,
        finalPrice: plan.offer + platformFeeInr,
        playProductId: playProductIdForPrice(plan.offer + platformFeeInr)
      });
    }

    const rawDiscount = Math.max(0, Number(coupon.discount) || 0);
    const appliedDiscount = Math.min(rawDiscount, plan.offer);
    const waivePlatformFee = Boolean(coupon.waivePlatformFee);
    const effectiveFee = waivePlatformFee ? 0 : platformFeeInr;
    const finalPrice = Math.max(0, plan.offer - appliedDiscount + effectiveFee);

    return res.status(200).json({
      valid: true,
      code: cleanCode,
      label: coupon.label || 'Promo Applied',
      offerPrice: plan.offer,
      discount: appliedDiscount,
      waivePlatformFee,
      platformFeeInr: effectiveFee,
      finalPrice,
      playProductId: playProductIdForPrice(finalPrice)
    });
  } catch (err) {
    return res.status(500).json({ valid: false, error: 'Unable to validate coupon right now.' });
  }
}
