import React, { useState, useEffect, useCallback } from 'react';
import {
  Lock, ShieldCheck, Tag, Plus, Trash2, RefreshCw, RotateCcw,
  AlertTriangle, CheckCircle2, LogOut, Shuffle, Save
} from 'lucide-react';

function generateRandomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `RF-${pick(4)}-${pick(2)}`;
}

export default function AdminPanel() {
  const [passwordInput, setPasswordInput] = useState('');
  const [adminPassword, setAdminPassword] = useState(() => {
    try { return sessionStorage.getItem('rf_admin_pw') || ''; } catch { return ''; }
  });
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [redisConfigured, setRedisConfigured] = useState(true);

  const [pricing, setPricing] = useState({
    std: { mrp: 99, offer: 59 },
    pro: { mrp: 129, offer: 89 },
    platformFeeInr: 9,
    docxAddonInr: 10,
  });
  const [coupons, setCoupons] = useState([]);

  const [form, setForm] = useState({
    code: '',
    discount: 49,
    tier: 'all',
    label: '',
    maxUses: 1,
    expiresAt: '',
    free100: false,
    waivePlatformFee: false,
    active: true,
  });

  const apiCall = useCallback(async (method, body = null, pwOverride = null) => {
    const pw = pwOverride ?? adminPassword;
    const resp = await fetch('/api/admin/config', {
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': pw,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || data.ok === false) {
      throw new Error(data.error || `Request failed (${resp.status})`);
    }
    return data;
  }, [adminPassword]);

  const loadAll = useCallback(async (pwOverride = null) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await apiCall('GET', null, pwOverride);
      setRedisConfigured(Boolean(data.redisConfigured));
      if (data.pricing) {
        setPricing({
          std: { mrp: data.pricing.std?.mrp ?? 99, offer: data.pricing.std?.offer ?? 59 },
          pro: { mrp: data.pricing.pro?.mrp ?? 129, offer: data.pricing.pro?.offer ?? 89 },
          platformFeeInr: data.pricing.platformFeeInr ?? 9,
          docxAddonInr: data.pricing.docxAddonInr ?? 10,
        });
      }
      setCoupons(Array.isArray(data.coupons) ? data.coupons : []);
      setAuthError('');
      return true;
    } catch (err) {
      setAuthError(err.message || 'Login failed.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [apiCall]);

  useEffect(() => {
    if (adminPassword) {
      loadAll(adminPassword);
    }
  }, [adminPassword, loadAll]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const pw = passwordInput.trim();
    if (!pw) return;
    const ok = await loadAll(pw);
    if (ok) {
      setAdminPassword(pw);
      try { sessionStorage.setItem('rf_admin_pw', pw); } catch { /* ignore */ }
      setPasswordInput('');
    }
  };

  const handleLogout = () => {
    setAdminPassword('');
    setCoupons([]);
    try { sessionStorage.removeItem('rf_admin_pw'); } catch { /* ignore */ }
  };

  const handleSavePricing = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await apiCall('POST', { action: 'save_pricing', pricing });
      setStatusMsg('Pricing & fees saved live for Web and Android App!');
      await loadAll();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const data = await apiCall('POST', { action: 'upsert_coupon', coupon: form });
      setStatusMsg(data.message || 'Coupon saved!');
      setForm({
        code: '',
        discount: 49,
        tier: 'all',
        label: '',
        maxUses: 1,
        expiresAt: '',
        free100: false,
        waivePlatformFee: false,
        active: true,
      });
      await loadAll();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const runCouponAction = async (action, payload) => {
    setStatusMsg('');
    setErrorMsg('');
    try {
      const data = await apiCall('POST', { action, ...payload });
      setStatusMsg(data.message || 'Updated.');
      await loadAll();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  if (!adminPassword || authError === 'Incorrect admin password.' || authError === 'ADMIN_PASSWORD is not configured in Vercel Environment Variables.') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 font-sans">
        <form onSubmit={handleLogin} className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-black">ResuFrame Admin</h1>
              <p className="text-[11px] text-slate-400">Private Pricing &amp; One-Time Coupon Control</p>
            </div>
          </div>

          {authError && (
            <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-800 rounded-xl p-2.5">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Admin Password</label>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter ADMIN_PASSWORD"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white outline-none focus:border-blue-500"
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={loading || !passwordInput.trim()}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-bold cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Unlock Admin Panel'}
          </button>

          <p className="text-[10.5px] text-slate-500 text-center">
            First time setup: add <code className="text-slate-300">ADMIN_PASSWORD</code>, <code className="text-slate-300">UPSTASH_REDIS_REST_URL</code> &amp; <code className="text-slate-300">UPSTASH_REDIS_REST_TOKEN</code> in Vercel.
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
          <div>
            <h1 className="text-sm font-black leading-tight">ResuFrame Admin Panel</h1>
            <span className="text-[10.5px] text-slate-500">Live for Web &amp; Android App</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadAll()}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 space-y-5">
        {/* Redis Setup Warning */}
        {!redisConfigured && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Upstash Redis not connected yet:</strong> Abhi default prices dikh rahe hain. Permanent save &amp; one-time <code className="font-mono">1/1</code> tracking ke liye Vercel → Settings → Environment Variables mein <strong>UPSTASH_REDIS_REST_URL</strong> aur <strong>UPSTASH_REDIS_REST_TOKEN</strong> add karke Redeploy karein.
            </div>
          </div>
        )}

        {statusMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* 1. Pricing & Platform Fee Control */}
        <form onSubmit={handleSavePricing} className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black">1. Live Pricing &amp; Fees (₹)</h2>
            <button
              type="submit"
              disabled={saving}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Pricing</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {[
              { label: 'STD MRP (₹)', val: pricing.std.mrp, set: (v) => setPricing((p) => ({ ...p, std: { ...p.std, mrp: v } })) },
              { label: 'STD Offer (₹)', val: pricing.std.offer, set: (v) => setPricing((p) => ({ ...p, std: { ...p.std, offer: v } })) },
              { label: 'PRO MRP (₹)', val: pricing.pro.mrp, set: (v) => setPricing((p) => ({ ...p, pro: { ...p.pro, mrp: v } })) },
              { label: 'PRO Offer (₹)', val: pricing.pro.offer, set: (v) => setPricing((p) => ({ ...p, pro: { ...p.pro, offer: v } })) },
              { label: 'Platform Fee (₹)', val: pricing.platformFeeInr, set: (v) => setPricing((p) => ({ ...p, platformFeeInr: v })) },
              { label: 'Word Add-on (₹)', val: pricing.docxAddonInr, set: (v) => setPricing((p) => ({ ...p, docxAddonInr: v })) },
            ].map((f) => (
              <label key={f.label} className="block">
                <span className="font-bold text-slate-600 block mb-1">{f.label}</span>
                <input
                  type="number"
                  min={0}
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold text-slate-900 outline-none focus:border-blue-500"
                />
              </label>
            ))}
          </div>
        </form>

        {/* 2. Create New / One-Time Coupon */}
        <form onSubmit={handleSaveCoupon} className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-2xs">
          <h2 className="text-sm font-black flex items-center gap-1.5">
            <Tag className="w-4 h-4 text-blue-600" />
            <span>2. Create Coupon / One-Time Free Code</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="font-bold text-slate-600 block mb-1">Coupon Code *</span>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. RF-8K2M-9X"
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono font-bold uppercase outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, code: generateRandomCode() }))}
                  className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  title="Generate unguessable random code"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Random</span>
                </button>
              </div>
            </div>

            <div>
              <span className="font-bold text-slate-600 block mb-1">Applies To</span>
              <select
                value={form.tier}
                onChange={(e) => setForm((p) => ({ ...p, tier: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold outline-none focus:border-blue-500"
              >
                <option value="all">All Plans (STD &amp; PRO)</option>
                <option value="std">Standard Only (STD)</option>
                <option value="pro">Pro Only (PRO)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <label className="block">
              <span className="font-bold text-slate-600 block mb-1">Discount (₹)</span>
              <input
                type="number"
                min={0}
                disabled={form.free100}
                value={form.free100 ? 0 : form.discount}
                onChange={(e) => setForm((p) => ({ ...p, discount: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold outline-none focus:border-blue-500 disabled:opacity-40"
              />
            </label>

            <label className="block">
              <span className="font-bold text-slate-600 block mb-1">Max Uses (1 = One-Time)</span>
              <input
                type="number"
                min={0}
                value={form.maxUses}
                onChange={(e) => setForm((p) => ({ ...p, maxUses: e.target.value }))}
                placeholder="0 = Unlimited"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold outline-none focus:border-blue-500"
              />
            </label>

            <label className="block col-span-2 sm:col-span-1">
              <span className="font-bold text-slate-600 block mb-1">Expiry Date (Optional)</span>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm((p) => ({ ...p, expiresAt: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 font-bold outline-none focus:border-blue-500"
              />
            </label>
          </div>

          <label className="block text-xs">
            <span className="font-bold text-slate-600 block mb-1">Note / Label (Optional)</span>
            <input
              type="text"
              value={form.label}
              onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
              placeholder="e.g. Friend free test / BIT Mesra offer"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 outline-none focus:border-blue-500"
            />
          </label>

          <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
            <label className="inline-flex items-center gap-2 font-bold text-emerald-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.free100}
                onChange={(e) => setForm((p) => ({ ...p, free100: e.target.checked, waivePlatformFee: e.target.checked }))}
                className="w-4 h-4 accent-emerald-600"
              />
              <span>100% Free (₹0 + Platform Fee Maaf)</span>
            </label>
            <label className="inline-flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.waivePlatformFee}
                disabled={form.free100}
                onChange={(e) => setForm((p) => ({ ...p, waivePlatformFee: e.target.checked }))}
                className="w-4 h-4 accent-blue-600"
              />
              <span>Waive ₹{pricing.platformFeeInr} Platform Fee</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving || !form.code.trim()}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>Save Coupon Code</span>
          </button>
        </form>

        {/* 3. Live Coupons List */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xs">
          <h2 className="text-sm font-black">3. All Coupons ({coupons.length})</h2>

          {coupons.length === 0 ? (
            <p className="text-xs text-slate-500">No coupons yet.</p>
          ) : (
            <div className="space-y-2.5">
              {coupons.map((c) => {
                const isUsedUp = c.maxUses > 0 && c.usedCount >= c.maxUses;
                const isExp = c.expiresAt && Date.now() > new Date(`${c.expiresAt}T23:59:59.999Z`).getTime();
                return (
                  <div key={c.code} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-black text-xs text-slate-900">{c.code}</span>
                        <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-full ${
                          c.free100 ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {c.free100 ? '100% FREE' : `-₹${c.discount}`}
                        </span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-700 uppercase">
                          {c.tier}
                        </span>
                        {!c.active && <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700">OFF</span>}
                        {isUsedUp && <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">USED UP</span>}
                        {isExp && <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700">EXPIRED</span>}
                      </div>
                      <p className="text-[10.5px] text-slate-500 mt-0.5">
                        Uses: <strong>{c.usedCount} / {c.maxUses === 0 ? '∞' : c.maxUses}</strong>
                        {c.expiresAt ? ` • Exp: ${c.expiresAt}` : ' • No expiry'}
                        {c.label ? ` • ${c.label}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => runCouponAction('toggle_coupon', { code: c.code, active: !c.active })}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[10.5px] font-bold cursor-pointer"
                      >
                        {c.active ? 'Turn Off' : 'Turn On'}
                      </button>
                      {c.usedCount > 0 && (
                        <button
                          type="button"
                          onClick={() => runCouponAction('reset_coupon_uses', { code: c.code })}
                          className="p-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-blue-50 cursor-pointer"
                          title="Reset used count to 0"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => runCouponAction('delete_coupon', { code: c.code })}
                        className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Delete coupon"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
