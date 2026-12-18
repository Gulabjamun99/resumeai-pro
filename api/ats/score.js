// Vercel Serverless Function: /api/ats/score
// Unified 100-Point ATS Audit Endpoint shared by Web & Flutter Android App

import { evaluateCvAtsScore } from '../../src/utils/atsScorer.js';
import { applyCors, checkRateLimit } from '../_security.js';

export default async function handler(req, res) {
  const cors = applyCors(req, res);
  if (cors.handled) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }
  if (!checkRateLimit(req, res, 40)) return;

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    const { cv, jdText = '' } = body || {};
    if (!cv || typeof cv !== 'object') {
      return res.status(400).json({ error: 'Missing or invalid cv object.' });
    }

    const audit = evaluateCvAtsScore(cv, typeof jdText === 'string' ? jdText : '');
    return res.status(200).json({ ok: true, source: 'resuframe-unified-api', audit });
  } catch (err) {
    console.error('ATS Score API error:', err);
    return res.status(500).json({
      error: 'Failed to evaluate ATS score.',
      details: err?.message || String(err)
    });
  }
}
