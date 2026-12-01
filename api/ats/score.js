// Vercel Serverless Function: /api/ats/score
// Unified 100-Point ATS Audit Endpoint shared by Web & Flutter Android App

import { evaluateCvAtsScore } from '../../src/utils/atsScorer.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  try {
    const { cv, jdText = '' } = req.body || {};
    if (!cv || typeof cv !== 'object') {
      return res.status(400).json({ error: 'Missing or invalid cv object.' });
    }

    const audit = evaluateCvAtsScore(cv, typeof jdText === 'string' ? jdText : '');
    return res.status(200).json({ ok: true, source: 'resuframe-unified-api', audit });
  } catch (err) {
    console.error('ATS Score API error:', err);
    return res.status(500).json({ error: 'Failed to evaluate ATS score.' });
  }
}
