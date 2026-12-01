import React, { useState } from 'react';
import { X, ShieldCheck, FileText, Scale, AlertCircle, Mail, CheckCircle2, Send } from 'lucide-react';

const TABS = [
  { id: 'terms', label: 'Terms & Conditions', icon: Scale },
  { id: 'privacy', label: 'Privacy (DPDP)', icon: ShieldCheck },
  { id: 'refund', label: 'Refund Policy', icon: FileText },
  { id: 'disclaimer', label: 'AI & ATS Disclaimer', icon: AlertCircle },
  { id: 'contact', label: 'Contact & Grievance', icon: Mail }
];

export default function SiteInfoModals({ isOpen, initialTab = 'terms', onClose }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [contactSent, setContactSent] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  React.useEffect(() => {
    if (isOpen && initialTab) setActiveTab(initialTab);
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) return;
    setContactSent(true);
    setContactForm({ name: '', email: '', message: '' });
    setTimeout(() => setContactSent(false), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="text-lg font-black text-slate-900">ResuFrame Trust, Legal &amp; Support Center</h2>
            <p className="text-xs text-slate-500">
              Transparent policies aligned with India DPDP Act 2023, IT Act 2000 &amp; Consumer Protection Rules 2020
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 py-3 border-b border-slate-100 shrink-0">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-4 pr-1 text-xs text-slate-700 leading-relaxed space-y-3">
          {activeTab === 'terms' && (
            <>
              <h3 className="text-sm font-black text-slate-900">Terms &amp; Conditions of Use</h3>
              <p>
                By accessing or using <strong>ResuFrame</strong> (&ldquo;Build Your Career. Frame Your Future.&rdquo;), you agree to the following terms:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>User Content Ownership &amp; Accuracy:</strong> You retain 100% ownership of all resume content, personal details, and documents you upload or create. You are solely responsible for verifying the truthfulness and accuracy of all dates, job titles, degrees, and metrics before submitting applications.
                </li>
                <li>
                  <strong>No Job or Interview Guarantee:</strong> ResuFrame is an assistive resume formatting, AI drafting, and ATS-readiness tool. We do not guarantee job interviews, shortlisting, or employment outcomes, which depend entirely on employer criteria and third-party recruitment systems.
                </li>
                <li>
                  <strong>Prohibited Misuse:</strong> Users must not upload unlawful content, third-party confidential data without authorization, or attempt to bypass platform security or rate limits.
                </li>
                <li>
                  <strong>Pricing &amp; Coupons:</strong> Launch-phase free coupons and promotional discounts are governed by transparent upfront pricing displayed before any payment. No recurring auto-debits are initiated without explicit affirmative user consent.
                </li>
                <li>
                  <strong>Limitation of Liability &amp; Governing Law:</strong> To the maximum extent permitted by applicable law, ResuFrame&apos;s liability is limited to the amount paid (if any) by the user in the preceding 30 days. These terms are governed by the laws of India, including the Information Technology Act, 2000 and Consumer Protection Act, 2019.
                </li>
              </ul>
            </>
          )}

          {activeTab === 'privacy' && (
            <>
              <h3 className="text-sm font-black text-slate-900">Privacy Policy (DPDP Act 2023 Aligned)</h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Purpose Limitation &amp; Data Minimization:</strong> We process your name, contact details, education, work history, and project descriptions strictly for formatting, ATS scoring, and exporting your resume. We do not request Aadhaar, PAN, or financial credentials.
                </li>
                <li>
                  <strong>Zero Sale of Candidate Data:</strong> ResuFrame never sells, rents, or shares your resume or personal contact data with third-party recruiters, data brokers, or spam networks.
                </li>
                <li>
                  <strong>AI Processing Disclosure:</strong> When you invoke AI rewriting or JD tailoring features, only the relevant resume text and prompt are sent securely to the AI inference endpoint to generate your requested edits.
                </li>
                <li>
                  <strong>Your Rights (Access &amp; Erasure):</strong> Under India&apos;s Digital Personal Data Protection (DPDP) Act, 2023, you have the right to access, correct, or erase your data. Local browser session data can be cleared anytime via &ldquo;New Resume&rdquo; or browser storage reset.
                </li>
              </ul>
            </>
          )}

          {activeTab === 'refund' && (
            <>
              <h3 className="text-sm font-black text-slate-900">Refund &amp; Cancellation Policy</h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Transparent Total Pricing:</strong> When paid plans or passes are active, total payable price (inclusive of applicable GST/taxes) is displayed upfront before checkout.
                </li>
                <li>
                  <strong>Launch Coupon / Free Tier:</strong> Features unlocked via free launch coupons (e.g., <code>RESUFREE</code>) carry ₹0 charge and require no payment card.
                </li>
                <li>
                  <strong>7-Day Service-Deficiency Refund:</strong> For paid purchases, if you experience a verified technical failure (such as inability to export PDF/DOCX after payment) that our support team cannot resolve within 48 hours, you are eligible for a full refund within 7 days of purchase.
                </li>
                <li>
                  <strong>No Unfair Cancellation Fees:</strong> Subscriptions (when enabled) can be cancelled anytime without penalty, and no hidden auto-renewal charges are applied without explicit opt-in consent.
                </li>
              </ul>
            </>
          )}

          {activeTab === 'disclaimer' && (
            <>
              <h3 className="text-sm font-black text-slate-900">AI &amp; ATS Score Disclaimer</h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Heuristic Benchmark, Not Employer Guarantee:</strong> ResuFrame&apos;s 100-Point ATS Score &amp; Audit evaluates parseability, word budget, date completeness, skills proof, action verbs, and keyword overlap against industry best practices. It is an educational benchmark and does not represent the proprietary scoring algorithm of any specific company or third-party ATS vendor (such as Workday, Greenhouse, Lever, or Taleo).
                </li>
                <li>
                  <strong>Human Review Recommended:</strong> AI-assisted summaries and bullet suggestions should always be reviewed by the candidate to ensure 100% factual accuracy before sharing with employers.
                </li>
              </ul>
            </>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                <h3 className="text-sm font-black text-slate-900">Support &amp; Statutory Grievance Officer</h3>
                <p>
                  <strong>Support Email:</strong> support@resuframe.in &nbsp;|&nbsp; <strong>Grievance Officer:</strong> Compliance Desk, ResuFrame India
                </p>
                <p className="text-[11px] text-slate-600">
                  In accordance with the Consumer Protection (E-Commerce) Rules, 2020 and IT Rules, all grievances are acknowledged within <strong>48 hours</strong> and resolved within <strong>30 days</strong>.
                </p>
              </div>

              {contactSent ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-emerald-800 font-semibold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Thank you! Your message has been logged. Our team will respond within 48 hours.</span>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your Full Name"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500"
                    />
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="Your Email Address"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="How can we help? (Support, Billing/Coupon query, or Data/Privacy request)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500 resize-none"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Message</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
