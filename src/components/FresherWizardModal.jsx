import React, { useState } from 'react';
import { 
  Sparkles, User, GraduationCap, Code2, FolderGit2, Award, Briefcase,
  ArrowRight, ArrowLeft, CheckCircle2, X, Plus, Trash2, Wand2, Camera 
} from 'lucide-react';
import { callGeminiApi } from '../services/geminiService.js';
import { normalizeCvSchema } from '../utils/cvNormalizer.js';
import { processProfilePhotoFile } from '../utils/photoUtils.js';

const cleanOptional = (val) => {
  const trimmed = String(val || '').trim();
  if (!trimmed || /^(none|n\/a|na|nil|-)$/i.test(trimmed)) return '';
  return trimmed;
};

const parseListInput = (val) =>
  String(val || '')
    .split(/[,|\n]+/)
    .map((item) => cleanOptional(item))
    .filter(Boolean);

export default function FresherWizardModal({ isOpen, onClose, onComplete }) {
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);

  // Form State (100% Real User Data)
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
    degree: '',
    institution: '',
    passingYear: '',
    grade: '',
    extraDegrees: [],
    board12: '',
    year12: '',
    percent12: '',
    board10: '',
    year10: '',
    percent10: '',
    skillsInput: '',
    skillsList: [],
    projects: [
      { title: '', tech: '', description: '', result: '', link: '' }
    ],
    internships: [
      { role: '', company: '', period: '', description: '' }
    ],
    certificationsInput: '',
    achievementsInput: '',
    languagesInput: 'English, Hindi',
    showProjectBoxes: true,
    photo: '',
    photoShape: 'circle'
  });

  if (!isOpen) return null;

  const handleChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleAddSkill = (skill) => {
    const trimmed = skill.trim();
    if (trimmed && !formData.skillsList.includes(trimmed)) {
      setFormData(prev => ({
        ...prev,
        skillsList: [...prev.skillsList, trimmed],
        skillsInput: ''
      }));
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skillsList: prev.skillsList.filter(s => s !== skillToRemove)
    }));
  };

  const handleProjectChange = (idx, field, val) => {
    setFormData(prev => {
      const updated = [...prev.projects];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, projects: updated };
    });
  };

  const handleAddProject = () => {
    if (formData.projects.length < 3) {
      setFormData(prev => ({
        ...prev,
        projects: [...prev.projects, { title: '', tech: '', description: '', result: '', link: '' }]
      }));
    }
  };

  const handleRemoveProject = (idx) => {
    setFormData(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== idx)
    }));
  };

  const handleInternshipChange = (idx, field, val) => {
    setFormData(prev => {
      const updated = [...prev.internships];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, internships: updated };
    });
  };

  const handleAddInternship = () => {
    if (formData.internships.length < 2) {
      setFormData(prev => ({
        ...prev,
        internships: [...prev.internships, { role: '', company: '', period: '', description: '' }]
      }));
    }
  };

  const handleRemoveInternship = (idx) => {
    setFormData(prev => ({
      ...prev,
      internships: prev.internships.filter((_, i) => i !== idx)
    }));
  };

  const handleAddDegree = () => {
    if (formData.extraDegrees.length < 2) {
      setFormData(prev => ({
        ...prev,
        extraDegrees: [...prev.extraDegrees, { degree: '', institution: '', passingYear: '', grade: '' }]
      }));
    }
  };

  const handleExtraDegreeChange = (idx, field, val) => {
    setFormData(prev => {
      const updated = [...prev.extraDegrees];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, extraDegrees: updated };
    });
  };

  const handleRemoveExtraDegree = (idx) => {
    setFormData(prev => ({
      ...prev,
      extraDegrees: prev.extraDegrees.filter((_, i) => i !== idx)
    }));
  };

  // Build the Fresher Resume from User's authentic input
  const handleSynthesizeResume = async () => {
    setIsGenerating(true);

    const rawSkills = [
      ...formData.skillsList,
      ...formData.skillsInput.split(/[,|]+/).map(s => s.trim()).filter(Boolean)
    ].filter((v, i, a) => a.indexOf(v) === i);

    const validProjects = formData.projects.filter(p => cleanOptional(p.title).length > 0);
    const validInternships = formData.internships.filter(
      (i) => cleanOptional(i.role).length > 0 || cleanOptional(i.company).length > 0
    );
    const validCerts = parseListInput(formData.certificationsInput);
    const validAchievements = parseListInput(formData.achievementsInput).map((a) => `Achievement: ${a}`);
    const validLangs = parseListInput(formData.languagesInput).map((l) => ({ name: l, level: "Proficient" }));

    const educationList = [];
    if (cleanOptional(formData.degree)) {
      educationList.push({
        degree: cleanOptional(formData.degree),
        institution: cleanOptional(formData.institution),
        year: cleanOptional(formData.passingYear),
        details: cleanOptional(formData.grade) ? `Score/Grade: ${cleanOptional(formData.grade)}` : "",
        grade: cleanOptional(formData.grade)
      });
    }
    formData.extraDegrees.forEach((d) => {
      if (cleanOptional(d.degree) || cleanOptional(d.institution)) {
        educationList.push({
          degree: cleanOptional(d.degree) || "Post-Graduation / Diploma",
          institution: cleanOptional(d.institution),
          year: cleanOptional(d.passingYear),
          details: cleanOptional(d.grade) ? `Score/Grade: ${cleanOptional(d.grade)}` : "",
          grade: cleanOptional(d.grade)
        });
      }
    });
    if (cleanOptional(formData.board12) || cleanOptional(formData.percent12)) {
      educationList.push({
        degree: "Class XII (Higher Secondary)",
        institution: cleanOptional(formData.board12),
        year: cleanOptional(formData.year12),
        details: cleanOptional(formData.percent12) ? `Score: ${cleanOptional(formData.percent12)}` : "",
        grade: cleanOptional(formData.percent12)
      });
    }
    if (cleanOptional(formData.board10) || cleanOptional(formData.percent10)) {
      educationList.push({
        degree: "Class X (Secondary)",
        institution: cleanOptional(formData.board10),
        year: cleanOptional(formData.year10),
        details: cleanOptional(formData.percent10) ? `Score: ${cleanOptional(formData.percent10)}` : "",
        grade: cleanOptional(formData.percent10)
      });
    }

    const basicCv = {
      layoutType: "single-column",
      header: {
        name: cleanOptional(formData.name) || "Candidate Name",
        title: cleanOptional(formData.title) || "Aspiring Professional",
        summary: "",
        photo: formData.photo || "",
        photoShape: formData.photoShape || "circle",
        showPhoto: Boolean(formData.photo)
      },
      contact: {
        email: cleanOptional(formData.email),
        phone: cleanOptional(formData.phone),
        location: cleanOptional(formData.location),
        linkedin: cleanOptional(formData.linkedin),
        github: cleanOptional(formData.github),
        website: cleanOptional(formData.portfolio)
      },
      skills: rawSkills,
      experiences: validInternships.map((i) => ({
        role: cleanOptional(i.role) || "Intern / Trainee",
        company: cleanOptional(i.company),
        period: cleanOptional(i.period),
        bullets: cleanOptional(i.description) ? [cleanOptional(i.description)] : []
      })),
      education: educationList,
      projects: validProjects.map((p) => {
        const bullets = [cleanOptional(p.description), cleanOptional(p.result)].filter(Boolean);
        return {
          title: cleanOptional(p.title),
          tech: cleanOptional(p.tech),
          description: cleanOptional(p.description),
          link: cleanOptional(p.link),
          bullets
        };
      }),
      certifications: [...validCerts, ...validAchievements],
      languages: validLangs,
      styleProfile: {
        templateId: "modern-executive",
        layoutType: "single-column",
        accentColor: "#2563eb",
        fontFamily: "font-sans",
        projectBoxStyle: formData.showProjectBoxes
      }
    };

    // If Gemini AI is active, polish summary and project bullets for 1-page ATS perfection
    try {
      const prompt = `Synthesize a professional 1-page ATS fresher resume based strictly on these verified candidate details:
${JSON.stringify(basicCv, null, 2)}

Requirements:
1. Write a 2-3 line punchy, professional Executive Summary in 100% polished Corporate English.
2. For each project, write 1-2 quantified, action-oriented STAR bullets (e.g. "Engineered...", "Built...", "Implemented...").
3. DO NOT invent fake companies, fake degrees, or fake certifications.
4. Keep the CV strictly within a 1-page budget.

Return JSON in this exact structure:
{
  "summary": "Compelling 2-3 sentence summary",
  "projectBullets": [
    ["Bullet 1 for project 1", "Bullet 2 for project 1"]
  ]
}`;

      const aiPromise = callGeminiApi(prompt, "You are a Senior ATS Career Architect. Return valid JSON only.", [], { responseMimeType: "application/json" });
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('AI synthesis timeout')), 6000));
      const aiResponse = await Promise.race([aiPromise, timeoutPromise]);
      if (aiResponse) {
        let clean = aiResponse.trim().replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();
        const parsed = JSON.parse(clean);
        if (parsed.summary) {
          basicCv.header.summary = parsed.summary;
        }
        if (Array.isArray(parsed.projectBullets)) {
          basicCv.projects = basicCv.projects.map((p, idx) => {
            if (parsed.projectBullets[idx] && parsed.projectBullets[idx].length > 0) {
              return { ...p, bullets: parsed.projectBullets[idx] };
            }
            return p;
          });
        }
      }
    } catch (err) {
      console.warn("AI synthesis skipped or offline fallback used:", err.message);
      if (!basicCv.header.summary) {
        basicCv.header.summary = `Motivated ${formData.title.trim() || 'graduate'} with a strong academic foundation in ${formData.degree.trim() || 'technical and analytical coursework'}, proficient in ${rawSkills.slice(0, 3).join(', ') || 'core fundamentals'}, seeking to drive immediate impact through dedicated problem solving and collaborative execution.`;
      }
    }

    setIsGenerating(false);
    onComplete(normalizeCvSchema(basicCv));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200/80 max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">Fresher 1-Page Resume Wizard</h2>
              <p className="text-xs text-slate-500">Enter your authentic details — 100% ATS-ready 1-page CV generated</p>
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

        {/* Step Indicator */}
        <div className="flex items-center justify-between my-4 px-1 gap-1">
          {[
            { num: 1, label: 'Contact', icon: User },
            { num: 2, label: 'Education', icon: GraduationCap },
            { num: 3, label: 'Skills', icon: Code2 },
            { num: 4, label: 'Projects', icon: FolderGit2 },
            { num: 5, label: 'Extras', icon: Award }
          ].map((s) => {
            const Icon = s.icon;
            const isActive = step === s.num;
            const isDone = step > s.num;
            return (
              <div 
                key={s.num} 
                onClick={() => setStep(s.num)}
                className={`flex items-center gap-2 cursor-pointer transition ${
                  isActive ? 'text-blue-600 font-bold' : isDone ? 'text-emerald-600 font-medium' : 'text-slate-400'
                }`}
              >
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs transition ${
                  isActive ? 'bg-blue-600 text-white shadow-sm' : isDone ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                </div>
                <span className="text-xs hidden sm:inline">{s.label}</span>
              </div>
            );
          })}
        </div>

        {/* STEP 1: Basic Identity & Contact */}
        {step === 1 && (
          <div className="space-y-4 py-2">
            {/* Optional Profile Photo */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {formData.photo ? (
                  <img
                    src={formData.photo}
                    alt="Profile preview"
                    className={`w-11 h-11 object-cover border border-slate-300 ${formData.photoShape === 'rounded' ? 'rounded-xl' : 'rounded-full'}`}
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center">
                    <Camera className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <span className="block text-xs font-bold text-slate-800">Profile Photo (Optional)</span>
                  <span className="block text-[11px] text-slate-500">Leave empty for photo-less ATS resume</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition">
                  {formData.photo ? 'Change' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await processProfilePhotoFile(file);
                        handleChange('photo', dataUrl);
                      } catch (err) {
                        console.warn('Wizard photo upload error:', err);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
                {formData.photo && (
                  <button
                    type="button"
                    onClick={() => handleChange('photo', '')}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Role / Headline *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  placeholder="e.g. Associate Software Engineer / Data Analyst"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="rahul@example.com"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City, State</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="Bengaluru, Karnataka"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">LinkedIn (optional)</label>
                <input
                  type="text"
                  value={formData.linkedin}
                  onChange={(e) => handleChange('linkedin', e.target.value)}
                  placeholder="linkedin.com/in/username"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">GitHub (optional)</label>
                <input
                  type="text"
                  value={formData.github}
                  onChange={(e) => handleChange('github', e.target.value)}
                  placeholder="github.com/username"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Portfolio / Website (optional)</label>
                <input
                  type="text"
                  value={formData.portfolio}
                  onChange={(e) => handleChange('portfolio', e.target.value)}
                  placeholder="e.g. portfolio.dev (or None)"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Education */}
        {step === 2 && (
          <div className="space-y-4 py-2 max-h-[58vh] overflow-y-auto pr-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Higher Education (Graduation / PG / Diploma)</span>
              {formData.extraDegrees.length < 2 && (
                <button
                  type="button"
                  onClick={handleAddDegree}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Degree (PG / Diploma)</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Degree / Course *</label>
                <input
                  type="text"
                  value={formData.degree}
                  onChange={(e) => handleChange('degree', e.target.value)}
                  placeholder="e.g. B.Tech in Computer Science / BBA / B.Com"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">College / University Name *</label>
                <input
                  type="text"
                  value={formData.institution}
                  onChange={(e) => handleChange('institution', e.target.value)}
                  placeholder="e.g. Delhi Technological University"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Passing Year *</label>
                <input
                  type="text"
                  value={formData.passingYear}
                  onChange={(e) => handleChange('passingYear', e.target.value)}
                  placeholder="e.g. 2024 (or 2020 – 2024)"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">CGPA / Percentage (optional)</label>
                <input
                  type="text"
                  value={formData.grade}
                  onChange={(e) => handleChange('grade', e.target.value)}
                  placeholder="e.g. 8.5 CGPA or 82%"
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
              </div>
            </div>

            {/* Extra Degrees (PG / Masters / Diploma) */}
            {formData.extraDegrees.map((deg, dIdx) => (
              <div key={dIdx} className="p-3.5 bg-blue-50/40 border border-blue-200/80 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-900">Additional Degree / PG / Diploma #{dIdx + 2}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveExtraDegree(dIdx)}
                    className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={deg.degree}
                    onChange={(e) => handleExtraDegreeChange(dIdx, 'degree', e.target.value)}
                    placeholder="PG / Diploma (e.g. MCA / MBA / M.Tech)"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                  <input
                    type="text"
                    value={deg.institution}
                    onChange={(e) => handleExtraDegreeChange(dIdx, 'institution', e.target.value)}
                    placeholder="University / Institute Name"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={deg.passingYear}
                    onChange={(e) => handleExtraDegreeChange(dIdx, 'passingYear', e.target.value)}
                    placeholder="Passing Year (e.g. 2026)"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                  <input
                    type="text"
                    value={deg.grade}
                    onChange={(e) => handleExtraDegreeChange(dIdx, 'grade', e.target.value)}
                    placeholder="CGPA / % (optional)"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
            ))}

            {/* 12th & 10th Schooling (Optional) */}
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                Schooling — 12th &amp; 10th (Optional, leave blank or type None to skip)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={formData.board12}
                  onChange={(e) => handleChange('board12', e.target.value)}
                  placeholder="12th Board / School (e.g. CBSE)"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
                <input
                  type="text"
                  value={formData.year12}
                  onChange={(e) => handleChange('year12', e.target.value)}
                  placeholder="12th Year (e.g. 2020)"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
                <input
                  type="text"
                  value={formData.percent12}
                  onChange={(e) => handleChange('percent12', e.target.value)}
                  placeholder="12th % (e.g. 88%)"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={formData.board10}
                  onChange={(e) => handleChange('board10', e.target.value)}
                  placeholder="10th Board / School (e.g. CBSE)"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
                <input
                  type="text"
                  value={formData.year10}
                  onChange={(e) => handleChange('year10', e.target.value)}
                  placeholder="10th Year (e.g. 2018)"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
                <input
                  type="text"
                  value={formData.percent10}
                  onChange={(e) => handleChange('percent10', e.target.value)}
                  placeholder="10th % (e.g. 91%)"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Skills */}
        {step === 3 && (
          <div className="space-y-4 py-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Add Key Skills & Tools (Press Enter or comma to add)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.skillsInput}
                  onChange={(e) => handleChange('skillsInput', e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      handleAddSkill(formData.skillsInput);
                    }
                  }}
                  placeholder="e.g. Python, SQL, React, Git, Problem Solving"
                  className="flex-1 text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddSkill(formData.skillsInput)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Added Skills Chips */}
            {formData.skillsList.length > 0 && (
              <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                {formData.skillsList.map((skill, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 shadow-2xs"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Quick Suggestions for Freshers */}
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Popular suggestions (Click to add):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Python', 'Java', 'SQL', 'JavaScript', 'React', 'HTML/CSS', 
                  'Git & GitHub', 'Data Structures', 'Data Analysis', 'Problem Solving',
                  'Communication', 'Teamwork', 'MS Excel', 'Agile'
                ].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleAddSkill(s)}
                    className="text-[11px] bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200/80 transition cursor-pointer"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Languages</label>
              <input
                type="text"
                value={formData.languagesInput}
                onChange={(e) => handleChange('languagesInput', e.target.value)}
                placeholder="English, Hindi"
                className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
              />
            </div>
          </div>
        )}

        {/* STEP 4: Academic / Personal Projects */}
        {step === 4 && (
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-600">
                Projects are key for freshers. Add 1–3 academic, internship, or personal projects.
              </p>
              {formData.projects.length < 3 && (
                <button
                  type="button"
                  onClick={handleAddProject}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Project</span>
                </button>
              )}
            </div>

            <label className="flex items-center gap-2.5 p-2.5 bg-blue-50/60 border border-blue-200/80 rounded-xl cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formData.showProjectBoxes}
                onChange={(e) => handleChange('showProjectBoxes', e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
              <span className="text-xs font-semibold text-slate-800">
                Show Key Projects in Boxed Cards <span className="font-normal text-slate-500">(Uncheck for a clean borderless list)</span>
              </span>
            </label>

            {formData.projects.map((proj, pIdx) => (
              <div key={pIdx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Project #{pIdx + 1}</span>
                  {formData.projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveProject(pIdx)}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Project Title *</label>
                    <input
                      type="text"
                      value={proj.title}
                      onChange={(e) => handleProjectChange(pIdx, 'title', e.target.value)}
                      placeholder="e.g. Student Attendance Management System"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Technologies Used</label>
                    <input
                      type="text"
                      value={proj.tech}
                      onChange={(e) => handleProjectChange(pIdx, 'tech', e.target.value)}
                      placeholder="e.g. Python, Django, SQLite, Bootstrap"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">What did you build? (Brief description)</label>
                  <textarea
                    rows={2}
                    value={proj.description}
                    onChange={(e) => handleProjectChange(pIdx, 'description', e.target.value)}
                    placeholder="e.g. Developed an automated web application for tracking student attendance with secure login and CSV report export."
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Result / Impact (optional)</label>
                    <input
                      type="text"
                      value={proj.result}
                      onChange={(e) => handleProjectChange(pIdx, 'result', e.target.value)}
                      placeholder="e.g. Reduced manual attendance effort by 70%"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Project / GitHub Link (optional)</label>
                    <input
                      type="text"
                      value={proj.link}
                      onChange={(e) => handleProjectChange(pIdx, 'link', e.target.value)}
                      placeholder="e.g. github.com/user/project (or None)"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* STEP 5: Internships / Training, Certificates & Achievements */}
        {step === 5 && (
          <div className="space-y-4 py-2 max-h-[58vh] overflow-y-auto pr-1">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                  Internships / Industrial Training (Optional — skip if None)
                </span>
                {formData.internships.length < 2 && (
                  <button
                    type="button"
                    onClick={handleAddInternship}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Internship</span>
                  </button>
                )}
              </div>

              {formData.internships.map((intern, iIdx) => (
                <div key={iIdx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600">Internship / Training #{iIdx + 1}</span>
                    {formData.internships.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveInternship(iIdx)}
                        className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={intern.role}
                      onChange={(e) => handleInternshipChange(iIdx, 'role', e.target.value)}
                      placeholder="Role (e.g. Web Dev Intern)"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                    />
                    <input
                      type="text"
                      value={intern.company}
                      onChange={(e) => handleInternshipChange(iIdx, 'company', e.target.value)}
                      placeholder="Company / Org (or None)"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                    />
                    <input
                      type="text"
                      value={intern.period}
                      onChange={(e) => handleInternshipChange(iIdx, 'period', e.target.value)}
                      placeholder="Duration (e.g. Jun – Aug 2024)"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={intern.description}
                    onChange={(e) => handleInternshipChange(iIdx, 'description', e.target.value)}
                    placeholder="Key work done (e.g. Built responsive UI modules in React and fixed 15+ bugs)"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Certifications / Courses (optional)</label>
              <input
                type="text"
                value={formData.certificationsInput}
                onChange={(e) => handleChange('certificationsInput', e.target.value)}
                placeholder="e.g. AWS Cloud Certified, Google Data Analytics (or None)"
                className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Achievements &amp; Activities (optional)</label>
              <input
                type="text"
                value={formData.achievementsInput}
                onChange={(e) => handleChange('achievementsInput', e.target.value)}
                placeholder="e.g. Smart India Hackathon Finalist, College Coding Club Lead (or None)"
                className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none"
              />
            </div>
          </div>
        )}

        {/* Footer Navigation Buttons */}
        <div className="flex items-center justify-between pt-5 mt-4 border-t border-slate-100">
          <div>
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 flex items-center gap-1.5 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Skip Wizard & Chat Directly
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step < 5 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSynthesizeResume}
                disabled={isGenerating}
                className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2 transition cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Creating 1-Page ATS Resume...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Generate 1-Page ATS Resume</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}