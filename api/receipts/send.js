// Vercel Serverless Function: /api/receipts/send
// CEO & Legal Architecture:
// 1. Generates Audit-Ready Invoice ID (RF-INV-YYYYMM-XXXX) with 8-year tax retention tag (retainUntil)
// 2. Stores ONLY non-PII financial audit metadata (zero resume data) in Firestore / Upstash if configured
// 3. Sends Thank You + Invoice + 48h Pass Code email via Resend (if RESEND_API_KEY is configured)

import crypto from 'crypto';
import { applyCors, checkRateLimit } from '../_security.js';

function generateInvoiceNo() {
  const now = new Date();
  const ym = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `RF-INV-${ym}-${rand}`;
}

function getRetainUntilIso() {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() + 8); // Indian Income Tax / GST 8-year audit norm
  return d.toISOString();
}

async function storeAuditInvoiceInRedis(invoice) {
  const url = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return false;

  const key = `resuframe:invoice:${invoice.invoiceNo}`;
  const resp = await fetch(`${url}/set/${encodeURIComponent(key)}/${encodeURIComponent(JSON.stringify(invoice))}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  });
  return resp.ok;
}

async function storeAuditInvoiceInFirestore(invoice) {
  const projectId = (process.env.FIREBASE_PROJECT_ID || '').trim();
  const apiKey = (process.env.FIREBASE_WEB_API_KEY || '').trim();
  if (!projectId || !apiKey) return false;

  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/audit_invoices?documentId=${encodeURIComponent(invoice.invoiceNo)}&key=${encodeURIComponent(apiKey)}`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        invoiceNo: { stringValue: invoice.invoiceNo },
        receiptType: { stringValue: invoice.receiptType },
        passCode: { stringValue: invoice.passCode },
        planId: { stringValue: invoice.planId },
        planName: { stringValue: invoice.planName },
        basePriceInr: { integerValue: String(invoice.basePriceInr) },
        discountInr: { integerValue: String(invoice.discountInr) },
        amountInr: { integerValue: String(invoice.amountInr) },
        couponCode: { stringValue: invoice.couponCode || '' },
        platform: { stringValue: invoice.platform },
        issuedAt: { stringValue: invoice.issuedAt },
        retainUntil: { stringValue: invoice.retainUntil }
      }
    })
  });
  return resp.ok;
}

async function sendResendEmail({ toEmail, invoice }) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey || !toEmail) return { sent: false, reason: 'not_configured_or_no_email' };

  const fromAddress = (process.env.RESEND_FROM_EMAIL || 'ResuFrame Receipts <onboarding@resend.dev>').trim();
  const discountRow = invoice.discountInr > 0
    ? `<tr><td style="padding: 6px 0; color: #64748b;">Coupon Discount (${invoice.couponCode || 'PROMO'}):</td><td style="padding: 6px 0; color: #059669; font-weight: bold;">- INR ${invoice.discountInr}</td></tr>`
    : '';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <h2 style="margin: 0; color: #1d4ed8; font-size: 18px;">Payment Receipt</h2>
      </div>
      <p style="font-size: 13px; color: #475569; margin: 0 0 16px;">
        Thank you for choosing <strong>ResuFrame</strong> (Gharmantra App — Ranchi, Jharkhand, India). Your 48-Hour Resume Pass is active.
      </p>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px;">
        <tr><td style="padding: 6px 0; color: #64748b;">Receipt No:</td><td style="padding: 6px 0; font-weight: bold;">${invoice.invoiceNo}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Plan:</td><td style="padding: 6px 0; font-weight: bold;">${invoice.planName} (${invoice.maxEdits} Downloads • ${invoice.validHours}h)</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Base Price:</td><td style="padding: 6px 0;">INR ${invoice.basePriceInr}</td></tr>
        ${discountRow}
        <tr style="border-top: 1px solid #e2e8f0;"><td style="padding: 8px 0; font-weight: bold;">Total Paid:</td><td style="padding: 8px 0; font-weight: bold; font-size: 15px;">INR ${invoice.amountInr}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">48h Pass Code:</td><td style="padding: 6px 0; font-weight: bold; color: #047857; font-size: 15px;">${invoice.passCode}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Date (UTC):</td><td style="padding: 6px 0;">${invoice.issuedAt}</td></tr>
      </table>
      <p style="font-size: 12px; color: #475569; background: #f8fafc; padding: 12px; border-radius: 8px;">
        <strong>How to restore on another device:</strong> Open Download Preview (Web or Android) &rarr; tap <em>"Already Paid? Restore Pass"</em> &rarr; enter <strong>${invoice.passCode}</strong>.<br/>
        <strong>Privacy Note (DPDP Act 2023):</strong> For your security, we never attach or store your personal Resume PDF on our email servers.
      </p>
      <p style="font-size: 11px; color: #94a3b8; margin-top: 16px;">
        Need help or grievance support? Contact Grievance Officer — Gharmantra App at enjoylifeauw@gmail.com (Resolution SLA: 30 days).
      </p>
    </div>
  `;

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [toEmail],
      subject: `ResuFrame Receipt ${invoice.invoiceNo} — Your 48h Pass Code (${invoice.passCode})`,
      html
    })
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    return { sent: false, reason: `resend_${resp.status}`, detail: errText.slice(0, 120) };
  }
  const data = await resp.json().catch(() => ({}));
  return { sent: true, emailId: data.id || null };
}

export default async function handler(req, res) {
  const cors = applyCors(req, res);
  if (cors.handled) return;
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }
  if (!checkRateLimit(req, res, 15)) return;

  try {
    const {
      email = '',
      passCode = '',
      planId = 'pro_39',
      planName = 'Pro Pass',
      basePriceInr = 39,
      discountInr = 0,
      amountInr = 39,
      maxEdits = 5,
      validHours = 48,
      couponCode = '',
      platform = 'web'
    } = req.body || {};

    const cleanEmail = String(email || '').trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Invalid email address format.' });
    }

    const parsedBase = Number(basePriceInr) || Number(amountInr) || 0;
    const parsedPaid = Number(amountInr) || 0;
    const parsedDiscount = Number(discountInr) || Math.max(0, parsedBase - parsedPaid);

    const invoice = {
      invoiceNo: generateInvoiceNo(),
      receiptType: 'PAYMENT_RECEIPT_NON_GST',
      passCode: String(passCode || '').trim().toUpperCase() || 'RF-LOCAL',
      planId,
      planName,
      basePriceInr: parsedBase,
      discountInr: parsedDiscount,
      amountInr: parsedPaid,
      maxEdits: Number(maxEdits) || 2,
      validHours: Number(validHours) || 48,
      couponCode: String(couponCode || '').trim().toUpperCase() || null,
      platform,
      issuedAt: new Date().toISOString(),
      retainUntil: getRetainUntilIso()
    };

    // Log ONLY non-PII financial metadata
    console.info(
      JSON.stringify({
        event: 'audit_invoice_issued',
        invoiceNo: invoice.invoiceNo,
        planId: invoice.planId,
        amountInr: invoice.amountInr,
        platform: invoice.platform,
        hasEmail: Boolean(cleanEmail)
      })
    );

    const [redisSaved, firestoreSaved, emailResult] = await Promise.all([
      storeAuditInvoiceInRedis(invoice).catch(() => false),
      storeAuditInvoiceInFirestore(invoice).catch(() => false),
      sendResendEmail({ toEmail: cleanEmail, invoice }).catch(() => ({ sent: false, reason: 'send_error' }))
    ]);

    return res.status(200).json({
      ok: true,
      invoiceNo: invoice.invoiceNo,
      retainUntil: invoice.retainUntil,
      auditStored: redisSaved || firestoreSaved,
      emailSent: Boolean(emailResult?.sent),
      message: emailResult?.sent
        ? `Receipt ${invoice.invoiceNo} emailed successfully.`
        : `Invoice ${invoice.invoiceNo} generated for audit records.`
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Could not issue receipt.' });
  }
}
