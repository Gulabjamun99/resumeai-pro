// Vercel Serverless Function: /api/privacy/grievance
// DPDP Act 2023 (Sec 13/14) & DPDP Rules 2025 Grievance, Nominee & Rights Endpoint

import { applyCors, checkRateLimit } from '../_security.js';

export default async function handler(req, res) {
  const cors = applyCors(req, res);
  if (cors.handled) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  if (!checkRateLimit(req, res, 10)) return;

  try {
    const { name = '', email = '', type = 'Grievance', message = '' } = req.body || {};
    const cleanName = String(name).trim().slice(0, 120);
    const cleanEmail = String(email).trim().slice(0, 160);
    const cleanType = String(type).trim().slice(0, 40) || 'Grievance';
    const cleanMessage = String(message).trim().slice(0, 2000);

    if (!cleanName || !cleanEmail || !cleanMessage) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    const ticketId = `RF-GRV-${Date.now().toString(36).toUpperCase()}`;

    // Log only non-PII operational metadata
    console.info(`Grievance ticket created: ${ticketId} type=${cleanType}`);

    // Optional server-side webhook notification (configure GRIEVANCE_WEBHOOK_URL in Vercel)
    const webhookUrl = process.env.GRIEVANCE_WEBHOOK_URL;
    let webhookSent = false;
    if (webhookUrl) {
      try {
        const whResp = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ticketId,
            type: cleanType,
            name: cleanName,
            email: cleanEmail,
            message: cleanMessage,
            submittedAtUtc: new Date().toISOString(),
          }),
          signal: AbortSignal.timeout(5000),
        });
        webhookSent = Boolean(whResp && whResp.ok);
      } catch (whErr) {
        console.warn(`Grievance webhook delivery warning for ${ticketId}:`, whErr.message);
      }
    }

    return res.status(200).json({
      ok: true,
      delivered: webhookSent,
      fallbackEmail: 'enjoylifeauw@gmail.com',
      ticketId,
      type: cleanType,
      sla: '48h acknowledgement / 30 days target resolution (DPDP max 90 days)',
      message: webhookSent
        ? 'Your request has been delivered to the Grievance Officer.'
        : 'Ticket ID created. Please also email enjoylifeauw@gmail.com to ensure immediate delivery.',
    });
  } catch {
    return res.status(500).json({ error: 'Failed to submit request.' });
  }
}
