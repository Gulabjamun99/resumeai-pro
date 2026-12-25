// Vercel Serverless Function: /api/entitlements/verify
// Unified ₹29 Quick Pass (2 Edits / 48h), ₹39 Pro Pass (5 Edits / 48h),
// Upstash Redis 48h TTL Pass Store & Cross-Device Restore for Web + Android

import crypto from 'crypto';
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
  // Hardcoded free bypasses removed for security. Manage all coupons in ?admin=1 (Upstash Redis).
  FRAME50: { discountPct: 50, adFree: true, label: 'Early-Bird 50% Discount' },
  CAMPUS25: { discountPct: 25, adFree: false, label: 'Student 25% Discount' }
};

function generatePassCode() {
  const raw = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `RF-${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

function getRedisConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return null;
  return { url, token };
}

async function redisGetPass(passCode) {
  const cfg = getRedisConfig();
  if (!cfg) return { configured: false, data: null };
  const key = `resuframe:pass:${passCode}`;
  const resp = await fetch(`${cfg.url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${cfg.token}` }
  });
  if (!resp.ok) throw new Error(`Redis GET failed (${resp.status})`);
  const json = await resp.json();
  if (!json?.result) return { configured: true, data: null };
  return { configured: true, data: JSON.parse(json.result) };
}

async function redisSetPass(passCode, record, ttlSeconds) {
  const cfg = getRedisConfig();
  if (!cfg) return { configured: false };
  const key = `resuframe:pass:${passCode}`;
  const ex = Math.max(60, Math.floor(ttlSeconds));
  const resp = await fetch(`${cfg.url}/set/${encodeURIComponent(key)}/${encodeURIComponent(JSON.stringify(record))}?EX=${ex}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}` }
  });
  if (!resp.ok) throw new Error(`Redis SET failed (${resp.status})`);
  return { configured: true };
}

export default async function handler(req, res) {
  const cors = applyCors(req, res);
  if (cors.handled) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }
  if (!checkRateLimit(req, res, 30)) return;

  try {
    const {
      action = 'verify',
      couponCode = '',
      planId = 'pro_39',
      passCode = '',
      platform = 'web'
    } = req.body || {};

    const cleanPassCode = String(passCode || '').trim().toUpperCase();

    // 1. Restore Pass across devices
    if (action === 'restore') {
      if (!cleanPassCode || !cleanPassCode.startsWith('RF-')) {
        return res.status(200).json({ ok: false, message: 'Enter a valid Pass Code (e.g. RF-XXXX-XXXX).' });
      }
      const { configured, data } = await redisGetPass(cleanPassCode);
      if (!configured) {
        return res.status(200).json({
          ok: false,
          dbConfigured: false,
          message: 'Cross-device Pass DB (Upstash Redis) is not configured yet on server.'
        });
      }
      if (!data || Date.now() > (data.expiresAt || 0)) {
        return res.status(200).json({
          ok: false,
          dbConfigured: true,
          message: 'Pass Code not found or 48-hour window has expired.'
        });
      }
      return res.status(200).json({
        ok: true,
        dbConfigured: true,
        restored: true,
        pass: data
      });
    }

    // 2. Consume 1 Download / Edit Slot OR 1 AI Call on server
    if (action === 'consume_download' || action === 'consume_ai') {
      if (!cleanPassCode) {
        return res.status(200).json({ ok: false, message: 'Missing passCode.' });
      }
      const { configured, data } = await redisGetPass(cleanPassCode);
      if (!configured) {
        return res.status(200).json({ ok: true, dbConfigured: false, localOnly: true });
      }
      if (!data || Date.now() > (data.expiresAt || 0)) {
        return res.status(200).json({ ok: false, expired: true, message: 'Pass expired or invalid.' });
      }
      if (action === 'consume_download') {
        if ((data.editsUsed || 0) >= (data.maxEdits || 0)) {
          return res.status(200).json({ ok: false, exhausted: true, pass: data, message: 'Download/edit limit reached.' });
        }
        data.editsUsed = (data.editsUsed || 0) + 1;
      } else {
        if ((data.aiCallsUsed || 0) >= (data.maxAiCalls || 0)) {
          return res.status(200).json({ ok: false, exhausted: true, pass: data, message: 'AI call limit reached.' });
        }
        data.aiCallsUsed = (data.aiCallsUsed || 0) + 1;
      }
      const remainingSec = Math.max(60, Math.floor((data.expiresAt - Date.now()) / 1000));
      await redisSetPass(cleanPassCode, data, remainingSec);
      return res.status(200).json({ ok: true, dbConfigured: true, pass: data });
    }

    // 3. Verify & Issue 48-Hour Pass
    const selectedPlan = PLAN_CATALOG[planId] || PLAN_CATALOG.pro_39;
    const normalizedCoupon = String(couponCode).trim().toUpperCase();

    let discountPct = 0;
    let couponAdFree = false;
    let validCoupon = false;
    let message = `${selectedPlan.name} (₹${selectedPlan.basePriceInr} for ${selectedPlan.maxEdits} edits / ${selectedPlan.validHours}h)`;

    if (normalizedCoupon) {
      const match = COUPON_CATALOG[normalizedCoupon];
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
          message: `Coupon "${normalizedCoupon}" is not valid.`
        });
      }
      discountPct = match.discountPct;
      couponAdFree = match.adFree;
      validCoupon = true;
      message = match.label;
    }

    const finalPriceInr = Math.round(selectedPlan.basePriceInr * (1 - discountPct / 100));
    const issuedCode = generatePassCode();
    const now = Date.now();
    const ttlSec = selectedPlan.validHours * 3600;
    const passRecord = {
      passCode: issuedCode,
      planId: selectedPlan.id,
      name: selectedPlan.name,
      priceInr: finalPriceInr,
      maxEdits: selectedPlan.maxEdits,
      editsUsed: 0,
      maxAiCalls: selectedPlan.maxAiCalls,
      aiCallsUsed: 0,
      validHours: selectedPlan.validHours,
      adFree: selectedPlan.adFree || couponAdFree,
      couponCode: validCoupon ? normalizedCoupon : null,
      platform,
      unlockedAt: now,
      expiresAt: now + ttlSec * 1000
    };

    let dbStored = false;
    try {
      const saved = await redisSetPass(issuedCode, passRecord, ttlSec);
      dbStored = saved.configured;
    } catch (redisErr) {
      console.error('Upstash Redis store skipped:', redisErr.message);
    }

    return res.status(200).json({
      ok: true,
      platform,
      couponCode: validCoupon ? normalizedCoupon : null,
      plan: selectedPlan,
      plans: Object.values(PLAN_CATALOG),
      basePriceInr: selectedPlan.basePriceInr,
      finalPriceInr,
      discountPct,
      maxEdits: selectedPlan.maxEdits,
      maxAiCalls: selectedPlan.maxAiCalls,
      validHours: selectedPlan.validHours,
      adFree: passRecord.adFree,
      valid: normalizedCoupon ? validCoupon : true,
      passCode: issuedCode,
      dbStored,
      pass: passRecord,
      message
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Entitlement check failed.' });
  }
}
