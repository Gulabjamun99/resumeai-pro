// Public read-only live pricing config endpoint for Web & Android App.
import { applyCors, checkRateLimit } from '../_security.js';
import { loadPricingConfig } from './_store.js';

export default async function handler(req, res) {
  const cors = applyCors(req, res);
  if (cors.handled) return;
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!checkRateLimit(req, res, 40)) return;
  try {
    const pricing = await loadPricingConfig();
    return res.status(200).json({ ok: true, pricing });
  } catch {
    return res.status(500).json({ ok: false, error: 'Failed to load pricing.' });
  }
}
