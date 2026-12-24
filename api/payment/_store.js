// Shared Upstash Redis helper for live pricing & one-time coupon management.
// Safe fallback: if UPSTASH_REDIS_REST_URL / TOKEN are not set yet, defaults apply cleanly.

import crypto from 'crypto';

export const DEFAULT_PRICING = {
  std: { mrp: 99, offer: 59, name: 'Standard Pass (STD)' },
  pro: { mrp: 129, offer: 89, name: 'Pro Pass (PRO)' },
  platformFeeInr: 9,
  docxAddonInr: 10,
};

export const DEFAULT_COUPONS = {
  LAUNCH29: { code: 'LAUNCH29', discount: 29, tier: 'std', label: 'Launch Offer (Standard)', active: true, maxUses: 0, usedCount: 0, expiresAt: '', waivePlatformFee: false, free100: false },
  LAUNCH49: { code: 'LAUNCH49', discount: 49, tier: 'pro', label: 'Launch Offer (Pro)', active: true, maxUses: 0, usedCount: 0, expiresAt: '', waivePlatformFee: false, free100: false },
  LAUNCH50: { code: 'LAUNCH50', discount: 49, tier: 'pro', label: 'Launch Offer (Pro)', active: true, maxUses: 0, usedCount: 0, expiresAt: '', waivePlatformFee: false, free100: false },
  RESU30: { code: 'RESU30', discount: 29, tier: 'std', label: 'Student Special', active: true, maxUses: 0, usedCount: 0, expiresAt: '', waivePlatformFee: false, free100: false },
  RESU50: { code: 'RESU50', discount: 49, tier: 'pro', label: 'Pro Launch Special', active: true, maxUses: 0, usedCount: 0, expiresAt: '', waivePlatformFee: false, free100: false },
};

const PRICING_KEY = 'resuframe:pricing_config_v1';
const COUPONS_KEY = 'resuframe:coupons_map_v1';

export function getRedisConfig() {
  const url = String(process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = String(process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  return { url, token, configured: Boolean(url && token) };
}

async function redisCommand(args) {
  const { url, token, configured } = getRedisConfig();
  if (!configured) return null;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(5000),
  });
  if (!resp.ok) {
    throw new Error(`Upstash Redis error (${resp.status})`);
  }
  const data = await resp.json();
  return data?.result ?? null;
}

export async function loadPricingConfig() {
  try {
    const raw = await redisCommand(['GET', PRICING_KEY]);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        std: { ...DEFAULT_PRICING.std, ...(parsed.std || {}) },
        pro: { ...DEFAULT_PRICING.pro, ...(parsed.pro || {}) },
        platformFeeInr: Number.isFinite(Number(parsed.platformFeeInr)) ? Math.max(0, Math.round(Number(parsed.platformFeeInr))) : DEFAULT_PRICING.platformFeeInr,
        docxAddonInr: Number.isFinite(Number(parsed.docxAddonInr)) ? Math.max(0, Math.round(Number(parsed.docxAddonInr))) : DEFAULT_PRICING.docxAddonInr,
      };
    }
  } catch {
    // Fallback to env/defaults cleanly
  }

  let std = { ...DEFAULT_PRICING.std };
  let pro = { ...DEFAULT_PRICING.pro };
  if (process.env.PLAN_PRICES_JSON) {
    try {
      const parsed = JSON.parse(process.env.PLAN_PRICES_JSON);
      if (parsed?.std) std = { ...std, ...parsed.std };
      if (parsed?.pro) pro = { ...pro, ...parsed.pro };
    } catch {
      // ignore malformed env
    }
  }
  const envFee = process.env.PLATFORM_FEE_INR;
  const platformFeeInr = envFee !== undefined && envFee !== '' && Number.isFinite(Number(envFee))
    ? Math.max(0, Math.round(Number(envFee)))
    : DEFAULT_PRICING.platformFeeInr;

  return { std, pro, platformFeeInr, docxAddonInr: DEFAULT_PRICING.docxAddonInr };
}

export async function savePricingConfig(nextPricing) {
  const { configured } = getRedisConfig();
  if (!configured) {
    throw new Error('Upstash Redis is not connected yet. Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel Environment Variables.');
  }
  const clean = {
    std: {
      mrp: Math.max(0, Math.round(Number(nextPricing?.std?.mrp) || 99)),
      offer: Math.max(0, Math.round(Number(nextPricing?.std?.offer) || 59)),
      name: 'Standard Pass (STD)',
    },
    pro: {
      mrp: Math.max(0, Math.round(Number(nextPricing?.pro?.mrp) || 129)),
      offer: Math.max(0, Math.round(Number(nextPricing?.pro?.offer) || 89)),
      name: 'Pro Pass (PRO)',
    },
    platformFeeInr: Math.max(0, Math.round(Number(nextPricing?.platformFeeInr ?? 9))),
    docxAddonInr: Math.max(0, Math.round(Number(nextPricing?.docxAddonInr ?? 10))),
    updatedAt: new Date().toISOString(),
  };
  await redisCommand(['SET', PRICING_KEY, JSON.stringify(clean)]);
  return clean;
}

export async function loadCouponsMap() {
  try {
    const raw = await redisCommand(['GET', COUPONS_KEY]);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_COUPONS, ...parsed };
      }
    }
  } catch {
    // Fallback to env/defaults cleanly
  }

  let envCoupons = {};
  if (process.env.COUPON_CODES_JSON) {
    try {
      const parsed = JSON.parse(process.env.COUPON_CODES_JSON);
      if (parsed && typeof parsed === 'object') {
        envCoupons = parsed;
      }
    } catch {
      // ignore malformed env
    }
  }
  return { ...DEFAULT_COUPONS, ...envCoupons };
}

export async function saveCouponsMap(couponsMap) {
  const { configured } = getRedisConfig();
  if (!configured) {
    throw new Error('Upstash Redis is not connected yet. Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel Environment Variables.');
  }
  await redisCommand(['SET', COUPONS_KEY, JSON.stringify(couponsMap)]);
  return couponsMap;
}

export function verifyAdminPassword(req) {
  const expected = String(process.env.ADMIN_PASSWORD || '').trim();
  if (!expected) {
    return { ok: false, error: 'ADMIN_PASSWORD is not configured in Vercel Environment Variables.' };
  }
  const provided = String(req.headers?.['x-admin-password'] || '').trim();
  if (!provided) {
    return { ok: false, error: 'Admin password required.' };
  }
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, error: 'Incorrect admin password.' };
  }
  return { ok: true };
}
