// Public read-only live pricing config endpoint for Web & Android App.
import { loadPricingConfig } from './_store.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const pricing = await loadPricingConfig();
    return res.status(200).json({ ok: true, pricing });
  } catch {
    return res.status(500).json({ ok: false, error: 'Failed to load pricing.' });
  }
}
