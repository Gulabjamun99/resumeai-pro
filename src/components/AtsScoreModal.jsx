import React, { useState, useRef } from 'react';
import {
  X, Upload, ShieldCheck, AlertCircle,
  CheckCircle2, AlertTriangle, Sparkles, TrendingUp, ArrowRight,
  Award, Zap, FileSearch
} from 'lucide-react';
import { parseDocumentFile } from '../services/documentParser.js';
import { normalizeCvSchema } from '../utils/cvNormalizer.js';
import { analyzeCvJdMatch } from '../services/geminiService.js';

const STRONG_ACTION_VERBS = new Set([
  'engineered', 'built', 'developed', 'designed', 'architected', 'implemented', 'led', 'spearheaded',
  'optimized', 'automated', 'reduced', 'increased', 'improved', 'launched', 'delivered', 'deployed',
  'managed', 'analyzed', 'created', 'integrated', 'streamlined', 'accelerated', 'resolved', 'scaled',
  'mentored', 'collaborated', 'orchestrated', 'configured', 'migrated', 'tested', 'verified', 'established'
]);

/**
 * World-Class Deterministic ATS Resume Auditor (0-100) across 6 recruiter/ATS pillars.
 * Optional JD text adds JD keyword match analysis alongside general ATS health.
 */
export function evaluateCvAtsScore(rawCv, jdText = '') {
  const cv = normalizeCvSchema(rawCv || {});
  const header = cv.header || {};
  const contact = cv.contact || {};
  const skills = Array.isArray(cv.skills) ? cv.skills.filter(Boolean) : [];
  const experiences = Array.isArray(cv.experiences) ? cv.experiences : [];
  const projects = Array.isArray(cv.projects) ? cv.projects : [];
  const education = Array.isArray(cv.education) ? cv.education : [];
  const certifications = Array.isArray(cv.certifications) ? cv.certifications : [];

  const strengths = [];
  const improvements = [];

  // 1. Contact & Links (15 pts)
  let contactScore = 0;
  if (header.name && header.name !== 'Candidate Name') contactScore += 3;
  else improvements.push('Full Name clearly top header mein add karein.');
  if (contact.email) contactScore += 4;
  else improvements.push('Valid Email ID missing hai — ATS contact parsing ke liye zaroori hai.');
  if (contact.phone) contactScore += 4;
  else improvements.push('Phone Number add karein taaki recruiters turant reach kar sakein.');
  if (contact.location) contactScore += 2;
  if (contact.linkedin || contact.github || contact.website) contactScore += 2;
  else improvements.push('LinkedIn ya GitHub/Portfolio link add karne se recruiter trust badhta hai.');
  if (contactScore >= 13) strengths.push('Contact details aur professional links ATS-verified hain.');

  // 2. Role Headline & Summary (15 pts)
  let summaryScore = 0;
  if (header.title && header.title !== 'Aspiring Professional') summaryScore += 5;
  else improvements.push('Target Job Role / Headline clear likhein (e.g., Software Engineer / Data Analyst).');
  const summaryWords = (header.summary || '').trim().split(/\s+/).filter(Boolean).length;
  if (summaryWords >= 20 && summaryWords <= 85) {
    summaryScore += 10;
    strengths.push('Executive Summary crisp aur ATS-ideal length (20–85 words) mein hai.');
  } else if (summaryWords > 0) {
    summaryScore += 6;
    improvements.push('Summary ko 2–3 crisp lines (25–60 words) mein strong domain keywords ke saath rakhein.');
  } else {
    improvements.push('Professional Summary missing hai — 2–3 line executive summary add karein.');
  }

  // 3. Skills & Keywords Density (20 pts)
  let skillsScore = 0;
  if (skills.length >= 8) {
    skillsScore = 20;
    strengths.push(`${skills.length} distinct skills listed hain — strong ATS keyword density.`);
  } else if (skills.length >= 4) {
    skillsScore = 14;
    improvements.push(`Abhi sirf ${skills.length} skills hain; 8–12 role-relevant tools & skills add karein.`);
  } else if (skills.length > 0) {
    skillsScore = 8;
    improvements.push('Skills section kaafi chhota hai — apni core technical aur domain skills list karein.');
  } else {
    improvements.push('Skills section missing hai — ATS sabse pehle Skills keywords scan karta hai.');
  }

  // 4. Experience / Projects & Measurable Impact (25 pts)
  let impactScore = 0;
  const allBullets = [
    ...experiences.flatMap(e => (Array.isArray(e.bullets) ? e.bullets : [])),
    ...projects.flatMap(p => (Array.isArray(p.bullets) && p.bullets.length > 0 ? p.bullets : p.description ? [p.description] : []))
  ].filter(Boolean);

  if (experiences.length > 0 || projects.length > 0) {
    impactScore += 10;
  } else {
    improvements.push('Work Experience ya Key Projects add karein — bina proof ke ATS score low rehta hai.');
  }

  if (allBullets.length >= 4) {
    impactScore += 6;
  } else if (allBullets.length > 0) {
    impactScore += 3;
    improvements.push('Har role/project mein kam se kam 2–3 crisp bullet points likhein.');
  }

  const metricBullets = allBullets.filter(b => /\d+%|\d+\+|\$\d+|₹\d+|\b\d+\s*(users|clients|ms|sec|hours|days|projects|students|records|x|k|m)\b/i.test(b));
  if (metricBullets.length >= 2) {
    impactScore += 9;
    strengths.push(`${metricBullets.length} bullets mein measurable numbers/metrics maujood hain.`);
  } else if (metricBullets.length === 1) {
    impactScore += 4;
    improvements.push('Aur bullets mein quantified impact add karein (e.g., "Reduced load time by 35%").');
  } else if (allBullets.length > 0) {
    improvements.push('Bullets mein quantified results (%, numbers, scale) missing hain — metrics add karein.');
  }

  // 5. Action Verbs & ATS Readability (10 pts)
  let readabilityScore = 0;
  const verbBullets = allBullets.filter((b) => {
    const firstWord = String(b).trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '');
    return STRONG_ACTION_VERBS.has(firstWord);
  });
  const hasFirstPerson = /\b(i|my|me|mine|myself)\b/i.test([header.summary || '', ...allBullets].join(' '));
  if (verbBullets.length >= 2) {
    readabilityScore += 6;
    strengths.push(`${verbBullets.length} bullets strong action verbs se start hote hain.`);
  } else if (allBullets.length > 0) {
    readabilityScore += 2;
    improvements.push('Bullets ko strong action verbs ("Engineered", "Built", "Optimized", "Led") se start karein.');
  }
  if (!hasFirstPerson) {
    readabilityScore += 4;
  } else {
    improvements.push('First-person words ("I", "my", "me") hatayein — corporate ATS resumes third-person tone use karte hain.');
  }

  // 6. Education & Certifications (15 pts)
  let eduScore = 0;
  if (education.length > 0) {
    eduScore += 10;
    const hasYearOrGrade = education.some(e => e.year || e.grade || e.details);
    if (hasYearOrGrade) eduScore += 2;
    strengths.push('Education history cleanly structured hai.');
  } else {
    improvements.push('Education details (Degree, College, Passing Year) add karein.');
  }
  if (certifications.length > 0) eduScore += 3;

  const generalScore = Math.min(100, contactScore + summaryScore + skillsScore + impactScore + readabilityScore + eduScore);

  let jdMatch = null;
  let finalScore = generalScore;
  if (jdText && jdText.trim().length >= 15) {
    jdMatch = analyzeCvJdMatch(cv, jdText);
    finalScore = Math.round(generalScore * 0.5 + jdMatch.currentMatchScore * 0.5);
  }

  const grade =
    finalScore >= 90 ? 'A+' :
    finalScore >= 80 ? 'A' :
    finalScore >= 70 ? 'B+' :
    finalScore >= 60 ? 'B' :
    finalScore >= 45 ? 'C' : 'D';

  const passProbability =
    finalScore >= 80 ? 'High ATS Pass Rate (Top 15%)' :
    finalScore >= 60 ? 'Moderate Pass Rate — Polish Recommended' : 'At Risk — Needs ATS Optimization';

  return {
    overallScore: finalScore,
    generalScore,
    grade,
    passProbability,
    jdMatch,
    stats: {
      skillsCount: skills.length,
      bulletsCount: allBullets.length,
      metricBulletsCount: metricBullets.length,
      actionVerbBulletsCount: verbBullets.length
    },
    breakdown: [
      { label: 'Contact & Links', score: contactScore, max: 15 },
      { label: 'Role & Summary', score: summaryScore, max: 15 },
      { label: 'Skills & Keywords', score: skillsScore, max: 20 },
      { label: 'Impact & Metrics', score: impactScore, max: 25 },
      { label: 'Action Verbs & Tone', score: readabilityScore, max: 10 },
      { label: 'Education & Certs', score: eduScore, max: 15 }
    ],
    strengths,
    improvements,
    parsedCv: cv
  };
}

export default function AtsScoreModal({ isOpen, onClose, currentCv = null, onLoadCvToStudio = null }) {
  const [jdText, setJdText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileUpload = async (file) => {
    if (!file) return;
    setError('');
    setIsAnalyzing(true);
    setFileName(file.name);
    setStatusText('Reading and auditing CV structure...');

    try {
      const parsed = await parseDocumentFile(file, (msg) => setStatusText(msg));
      const evaluation = evaluateCvAtsScore(parsed, jdText);
      setResult(evaluation);
    } catch (err) {
      setError(err.message || 'CV analyze karne mein error aaya. Please PDF, DOCX, ya TXT try karein.');
    } finally {
      setIsAnalyzing(false);
      setStatusText('');
    }
  };

  const handleAnalyzeCurrentStudioCv = () => {
    if (!currentCv) return;
    setError('');
    setFileName(currentCv.header?.name ? `${currentCv.header.name} (Current Studio CV)` : 'Current Studio CV');
    setResult(evaluateCvAtsScore(currentCv, jdText));
  };

  const handleReset = () => {
    setResult(null);
    setError('');
    setFileName('');
  };

  const strokeColor =
    !result ? '#2563eb' :
    result.overallScore >= 80 ? '#059669' :
    result.overallScore >= 60 ? '#d97706' : '#e11d48';

  const scoreTextClass =
    !result ? 'text-blue-600' :
    result.overallScore >= 80 ? 'text-emerald-600' :
    result.overallScore >= 60 ? 'text-amber-600' : 'text-rose-600';

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = result ? circumference - (result.overallScore / 100) * circumference : circumference;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <FileSearch className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900">AI ATS Score &amp; Audit</h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                  6-Pillar Check
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Apna CV upload karein — instant ATS Score, Grade aur actionable fixes dekhein
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {!result ? (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Target Job Description (Optional — JD-specific match score ke liye)
                </label>
                <textarea
                  rows={3}
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Optional: Agar kisi specific job ke liye ATS score check karna ho toh JD yahan paste karein..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-emerald-500 focus:bg-white resize-none"
                />
              </div>

              <div
                onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer?.files?.[0]) handleFileUpload(e.dataTransfer.files[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-7 text-center transition cursor-pointer flex flex-col items-center justify-center ${
                  dragActive
                    ? 'border-emerald-500 bg-emerald-50/70 scale-[1.01]'
                    : 'border-emerald-300 hover:border-emerald-500 bg-emerald-50/30'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                  }}
                />
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3 shadow-2xs">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="font-bold text-slate-800 text-sm">
                  Drag &amp; Drop or Upload Your CV (PDF, DOCX, TXT, Image)
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Instant 6-pillar ATS audit report milegi • 0% data storage
                </p>
              </div>

              {currentCv && (
                <button
                  type="button"
                  onClick={handleAnalyzeCurrentStudioCv}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Check Current Studio CV Score Directly</span>
                </button>
              )}

              {isAnalyzing && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-center text-xs text-blue-700 font-semibold animate-pulse">
                  {statusText || 'Analyzing CV for ATS compatibility...'}
                </div>
              )}

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              {/* World-Class Circular Gauge Hero */}
              <div className="p-4 sm:p-5 bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-5 shadow-2xs">
                <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                    <circle cx="48" cy="48" r={radius} stroke="#e2e8f0" strokeWidth="8" fill="none" />
                    <circle
                      cx="48"
                      cy="48"
                      r={radius}
                      stroke={strokeColor}
                      strokeWidth="8"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-2xl font-black leading-none ${scoreTextClass}`}>{result.overallScore}</span>
                    <span className="text-[10px] font-bold text-slate-400">/ 100</span>
                  </div>
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate max-w-[230px]">
                      {fileName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-black px-2 py-0.5 rounded-full bg-slate-900 text-white">
                      <Award className="w-3 h-3 text-amber-400" />
                      Grade {result.grade}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-slate-900">{result.passProbability}</h3>
                  {result.jdMatch && (
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      General ATS Health: <strong>{result.generalScore}%</strong> • JD Keyword Match: <strong>{result.jdMatch.currentMatchScore}%</strong>
                    </p>
                  )}

                  {/* Quick Signal Chips */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mt-2.5">
                    <span className="text-[10.5px] font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded-md text-slate-700">
                      Skills: <strong>{result.stats.skillsCount}</strong>
                    </span>
                    <span className="text-[10.5px] font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded-md text-slate-700">
                      Quantified Bullets: <strong>{result.stats.metricBulletsCount}/{result.stats.bulletsCount}</strong>
                    </span>
                    <span className="text-[10.5px] font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded-md text-slate-700">
                      Action Verbs: <strong>{result.stats.actionVerbBulletsCount}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* 6-Pillar Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {result.breakdown.map((item) => {
                  const pct = Math.round((item.score / item.max) * 100);
                  return (
                    <div key={item.label} className="p-3 bg-white border border-slate-200 rounded-xl">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1.5">
                        <span>{item.label}</span>
                        <span className="font-mono text-slate-600">{item.score}/{item.max}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Strengths & Improvements */}
              {result.strengths.length > 0 && (
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-2xl">
                  <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>What&apos;s Strong in Your CV</span>
                  </h4>
                  <ul className="space-y-1 text-xs text-emerald-800 list-disc pl-4">
                    {result.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}

              {result.improvements.length > 0 && (
                <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-2xl">
                  <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Kya Improve Karna Chahiye (Actionable Fixes)</span>
                  </h4>
                  <ul className="space-y-1 text-xs text-amber-900 list-disc pl-4">
                    {result.improvements.map((imp, i) => <li key={i}>{imp}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
          {result ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Check Another CV
              </button>
              <div className="flex items-center gap-2">
                {onLoadCvToStudio && (
                  <button
                    type="button"
                    onClick={() => {
                      onLoadCvToStudio(result.parsedCv, fileName);
                      onClose();
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Open in Studio &amp; Fix with AI</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>100% Private — Your CV is analyzed without storing or inventing any data.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
