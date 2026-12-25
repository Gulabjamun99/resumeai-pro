// Password-protected Admin API for live Pricing, Platform Fee & One-Time Coupon Codes.
import {
  getRedisConfig,
  loadPricingConfig,
  savePricingConfig,
  loadCouponsMap,
  saveCouponsMap,
  verifyAdminPassword,
} from '../payment/_store.js';

import { applyCors, checkRateLimit } from '../_security.js';

export default async function handler(req, res) {
  const cors = applyCors(req, res);
  if (cors.handled) return;

  // Strict brute-force protection on password-locked admin endpoint
  if (!checkRateLimit(req, res, 8)) return;

  const auth = verifyAdminPassword(req);
  if (!auth.ok) {
    return res.status(401).json({ ok: false, error: auth.error });
  }

  const redis = getRedisConfig();

  if (req.method === 'GET') {
    try {
      const [pricing, couponsMap] = await Promise.all([
        loadPricingConfig(),
        loadCouponsMap(),
      ]);
      const coupons = Object.entries(couponsMap)
        .map(([key, val]) => ({
          code: String(val?.code || key).toUpperCase(),
          discount: Number(val?.discount) || 0,
          tier: val?.tier || 'all',
          label: val?.label || '',
          active: val?.active !== false,
          maxUses: Math.max(0, Number(val?.maxUses) || 0),
          usedCount: Math.max(0, Number(val?.usedCount) || 0),
          expiresAt: val?.expiresAt || '',
          waivePlatformFee: Boolean(val?.waivePlatformFee),
          free100: Boolean(val?.free100),
          createdAt: val?.createdAt || '',
        }))
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

      return res.status(200).json({
        ok: true,
        redisConfigured: redis.configured,
        pricing,
        coupons,
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message || 'Failed to load admin config.' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { action } = req.body || {};

      if (action === 'save_pricing') {
        const pricing = await savePricingConfig(req.body.pricing || {});
        return res.status(200).json({ ok: true, pricing, message: 'Pricing updated live!' });
      }

      const couponsMap = await loadCouponsMap();

      if (action === 'upsert_coupon') {
        const raw = req.body.coupon || {};
        const code = String(raw.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
        if (!code || code.length < 3) {
          return res.status(400).json({ ok: false, error: 'Code must be at least 3 letters/numbers.' });
        }
        const existing = couponsMap[code] || {};
        const free100 = Boolean(raw.free100);
        couponsMap[code] = {
          code,
          discount: free100 ? 9999 : Math.max(0, Math.round(Number(raw.discount) || 0)),
          tier: ['std', 'pro', 'all'].includes(raw.tier) ? raw.tier : 'all',
          label: String(raw.label || (free100 ? '100% Free Pass' : 'Promo Offer')).trim().slice(0, 80),
          active: raw.active !== false,
          maxUses: Math.max(0, Math.round(Number(raw.maxUses) || 0)),
          usedCount: Math.max(0, Number(existing.usedCount) || 0),
          expiresAt: String(raw.expiresAt || '').trim(),
          waivePlatformFee: free100 ? true : Boolean(raw.waivePlatformFee),
          free100,
          createdAt: existing.createdAt || new Date().toISOString(),
        };
        await saveCouponsMap(couponsMap);
        return res.status(200).json({ ok: true, coupon: couponsMap[code], message: `Coupon ${code} saved!` });
      }

      if (action === 'toggle_coupon') {
        const code = String(req.body.code || '').trim().toUpperCase();
        if (!couponsMap[code]) {
          return res.status(404).json({ ok: false, error: 'Coupon not found.' });
        }
        couponsMap[code] = {
          ...couponsMap[code],
          active: req.body.active !== undefined ? Boolean(req.body.active) : !(couponsMap[code].active !== false),
        };
        await saveCouponsMap(couponsMap);
        return res.status(200).json({ ok: true, message: `Coupon ${code} updated.` });
      }

      if (action === 'reset_coupon_uses') {
        const code = String(req.body.code || '').trim().toUpperCase();
        if (!couponsMap[code]) {
          return res.status(404).json({ ok: false, error: 'Coupon not found.' });
        }
        couponsMap[code] = { ...couponsMap[code], usedCount: 0 };
        await saveCouponsMap(couponsMap);
        return res.status(200).json({ ok: true, message: `Coupon ${code} uses reset to 0.` });
      }

      if (action === 'delete_coupon') {
        const code = String(req.body.code || '').trim().toUpperCase();
        if (couponsMap[code]) {
          delete couponsMap[code];
          await saveCouponsMap(couponsMap);
        }
        return res.status(200).json({ ok: true, message: `Coupon ${code} deleted.` });
      }

      return res.status(400).json({ ok: false, error: 'Unknown admin action.' });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message || 'Admin update failed.' });
    }
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
