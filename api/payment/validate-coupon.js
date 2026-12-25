/**
 * Coupon Validation & One-Time Redemption Endpoint (backed by Upstash Redis when configured).
 */

import { applyCors, checkRateLimit } from '../_security.js';
import {
  getRedisConfig,
  loadPricingConfig,
  loadCouponsMap,
  saveCouponsMap,
} from './_store.js';

const PLAY_SLAB_PRICES = [19, 29, 30, 39, 40, 49, 50, 59, 68, 78, 79, 89, 98, 99, 108];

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

function isExpired(expiresAt) {
  if (!expiresAt) return false;
  const end = new Date(`${expiresAt}T23:59:59.999Z`);
  if (Number.isNaN(end.getTime())) return false;
  return Date.now() > end.getTime();
}

export default async function handler(req, res) {
  const cors = applyCors(req, res);
  if (cors.handled) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!checkRateLimit(req, res, 15)) return;

  try {
    const { code, tier, action } = req.body || {};
    const normalizedTier = tier === 'std' ? 'std' : 'pro';
    const [pricing, couponsMap] = await Promise.all([
      loadPricingConfig(),
      loadCouponsMap(),
    ]);
    const plan = pricing[normalizedTier];
    const platformFeeInr = pricing.platformFeeInr;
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
        free100: true,
        platformFeeInr: 0,
        finalPrice: 0,
        isAdminBypass: true,
        playProductId: null,
      });
    }

    const coupon = couponsMap[cleanCode];

    if (!coupon || coupon.active === false) {
      return res.status(200).json({
        valid: false,
        code: cleanCode,
        error: 'Invalid or disabled coupon code.',
        offerPrice: plan.offer,
        discount: 0,
        platformFeeInr,
        finalPrice: plan.offer + platformFeeInr,
        playProductId: playProductIdForPrice(plan.offer + platformFeeInr),
      });
    }

    if (isExpired(coupon.expiresAt)) {
      return res.status(200).json({
        valid: false,
        code: cleanCode,
        error: `Code ${cleanCode} expired on ${coupon.expiresAt}.`,
        offerPrice: plan.offer,
        discount: 0,
        platformFeeInr,
        finalPrice: plan.offer + platformFeeInr,
        playProductId: playProductIdForPrice(plan.offer + platformFeeInr),
      });
    }

    const maxUses = Math.max(0, Number(coupon.maxUses) || 0);
    const usedCount = Math.max(0, Number(coupon.usedCount) || 0);
    if (maxUses > 0 && usedCount >= maxUses) {
      return res.status(200).json({
        valid: false,
        code: cleanCode,
        error: `Code ${cleanCode} has already been used (${usedCount}/${maxUses}).`,
        offerPrice: plan.offer,
        discount: 0,
        platformFeeInr,
        finalPrice: plan.offer + platformFeeInr,
        playProductId: playProductIdForPrice(plan.offer + platformFeeInr),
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
        playProductId: playProductIdForPrice(plan.offer + platformFeeInr),
      });
    }

    // Atomic-style redemption: increment usedCount when user actually downloads/pays
    if (action === 'redeem' && getRedisConfig().configured) {
      couponsMap[cleanCode] = { ...coupon, usedCount: usedCount + 1 };
      await saveCouponsMap(couponsMap);
    }

    const free100 = Boolean(coupon.free100);
    const rawDiscount = free100 ? plan.offer : Math.max(0, Number(coupon.discount) || 0);
    const appliedDiscount = Math.min(rawDiscount, plan.offer);
    const waivePlatformFee = free100 || Boolean(coupon.waivePlatformFee);
    const effectiveFee = waivePlatformFee ? 0 : platformFeeInr;
    const finalPrice = free100 ? 0 : Math.max(0, plan.offer - appliedDiscount + effectiveFee);

    return res.status(200).json({
      valid: true,
      code: cleanCode,
      label: coupon.label || (free100 ? '100% Free Pass' : 'Promo Applied'),
      offerPrice: plan.offer,
      discount: appliedDiscount,
      waivePlatformFee,
      free100,
      platformFeeInr: effectiveFee,
      finalPrice,
      maxUses,
      usedCount: action === 'redeem' ? usedCount + 1 : usedCount,
      playProductId: playProductIdForPrice(finalPrice),
    });
  } catch {
    return res.status(500).json({ valid: false, error: 'Unable to validate coupon right now.' });
  }
}
