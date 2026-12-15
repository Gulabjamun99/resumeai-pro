import React, { useState, useEffect } from 'react';
import {
  User, FileText, Briefcase, FolderGit2, GraduationCap,
  Wrench, Award, Plus, Trash2, Check, ChevronDown, ChevronRight, Sparkles,
  Camera, Eye, EyeOff
} from 'lucide-react';
import { processProfilePhotoFile } from '../utils/photoUtils.js';

function SectionAccordion({ title, icon: Icon, count, isOpen, onToggle, children }) {
  return (
    <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-3.5 py-2.5 flex items-center justify-between bg-slate-50/80 hover:bg-slate-100/80 transition text-left cursor-pointer"
      >
        <span className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <Icon className="w-3.5 h-3.5 text-blue-600" />
          {title}
          {typeof count === 'number' && (
            <span className="text-[10px] font-semibold bg-slate-200/80 text-slate-600 px-1.5 py-0.2 rounded-full">
              {count}
            </span>
          )}
        </span>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronRight className="w-4 h-4 text-slate-400" />
        )}
      </button>
      {isOpen && <div className="p-3 space-y-3 border-t border-slate-100">{children}</div>}
    </div>
  );
}

const inputCls =
  'w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800';
const labelCls = 'block text-[10.5px] font-semibold text-slate-600 mb-1';

export default function ManualEditPanel({ resume, onCommitResume, onLiveDraftChange }) {
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(resume || {})));
  const [rawSkillsInput, setRawSkillsInput] = useState(() =>
    (Array.isArray(resume?.skills) ? resume.skills : [])
      .map((s) => (typeof s === 'string' ? s : s?.items ? s.items.join(', ') : s?.name || ''))
      .filter(Boolean)
      .join(', ')
  );
  const [rawItSkillsInput, setRawItSkillsInput] = useState(() =>
    (Array.isArray(resume?.itSkills) ? resume.itSkills : []).filter(Boolean).join(', ')
  );
  const [isDirty, setIsDirty] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [openSections, setOpenSections] = useState({
    header: true,
    summary: false,
    projects: true,
    experiences: false,
    education: false,
    skills: false,
    custom: false,
  });

  // Sync draft when resume updates externally (e.g. AI Chat, Undo/Redo, JD Tailor)
  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(resume || {})));
    setRawSkillsInput(
      (Array.isArray(resume?.skills) ? resume.skills : [])
        .map((s) => (typeof s === 'string' ? s : s?.items ? s.items.join(', ') : s?.name || ''))
        .filter(Boolean)
        .join(', ')
    );
    setRawItSkillsInput(
      (Array.isArray(resume?.itSkills) ? resume.itSkills : []).filter(Boolean).join(', ')
    );
    setIsDirty(false);
  }, [resume]);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateDraft = (updater, commitImmediately = false) => {
    setDraft((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (onLiveDraftChange) onLiveDraftChange(next);
      if (commitImmediately) {
        onCommitResume(next, 'Manual Edit');
        setIsDirty(false);
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 1500);
      } else {
        setIsDirty(true);
      }
      return next;
    });
  };

  const commitIfDirty = () => {
    if (!isDirty) return;
    onCommitResume(draft, 'Manual Edit');
    setIsDirty(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1500);
  };

  const header = draft.header || {};
  const contact = header.contact || {};
  const projects = Array.isArray(draft.projects) ? draft.projects : [];
  const experiences = Array.isArray(draft.experiences) ? draft.experiences : [];
  const education = Array.isArray(draft.education) ? draft.education : [];
  const skills = Array.isArray(draft.skills) ? draft.skills : [];
  const customSections = Array.isArray(draft.customSections) ? draft.customSections : [];

  const updateHeader = (field, val) => {
    updateDraft((prev) => ({
      ...prev,
      header: { ...(prev.header || {}), [field]: val },
    }));
  };

  const updateContact = (field, val) => {
    updateDraft((prev) => ({
      ...prev,
      header: {
        ...(prev.header || {}),
        contact: { ...(prev.header?.contact || {}), [field]: val },
      },
    }));
  };

  const updateArrayItem = (key, idx, field, val, commitImmediately = false) => {
    updateDraft(
      (prev) => {
        const list = Array.isArray(prev[key]) ? [...prev[key]] : [];
        list[idx] = { ...(list[idx] || {}), [field]: val };
        return { ...prev, [key]: list };
      },
      commitImmediately
    );
  };

  const removeArrayItem = (key, idx) => {
    updateDraft(
      (prev) => {
        const list = Array.isArray(prev[key]) ? [...prev[key]] : [];
        list.splice(idx, 1);
        return { ...prev, [key]: list };
      },
      true
    );
  };

  const addArrayItem = (key, emptyItem) => {
    updateDraft(
      (prev) => ({
        ...prev,
        [key]: [...(Array.isArray(prev[key]) ? prev[key] : []), emptyItem],
      }),
      true
    );
  };

  const skillsText = skills
    .map((s) => (typeof s === 'string' ? s : s?.items ? s.items.join(', ') : s?.name || ''))
    .filter(Boolean)
    .join(', ');

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/40">
      {/* Top Info & Save Bar */}
      <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
            <Sparkles className="w-3 h-3" />
            Instant Edit
          </span>
          <span className="text-[11px] text-slate-500">Live preview on resume</span>
        </div>
        {isDirty ? (
          <button
            type="button"
            onClick={commitIfDirty}
            className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold flex items-center gap-1 shadow-xs transition cursor-pointer"
          >
            <Check className="w-3 h-3" />
            Save Edit
          </button>
        ) : savedToast ? (
          <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
            <Check className="w-3 h-3" /> Saved
          </span>
        ) : null}
      </div>

      {/* Scrollable Accordion Sections */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
        {/* 1. Header & Contact */}
        <SectionAccordion
          title="Header & Contact"
          icon={User}
          isOpen={openSections.header}
          onToggle={() => toggleSection('header')}
        >
          {/* Optional Profile Photo Controls */}
          <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/80 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {header.photo ? (
                <img
                  src={header.photo}
                  alt="Profile"
                  className={`w-10 h-10 object-cover border border-slate-300 shrink-0 ${
                    header.photoShape === 'rounded' ? 'rounded-lg' : 'rounded-full'
                  } ${header.showPhoto === false ? 'opacity-40' : ''}`}
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-200/80 text-slate-500 flex items-center justify-center shrink-0">
                  <Camera className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0">
                <span className="block text-[11px] font-bold text-slate-800">Profile Photo (Optional)</span>
                <span className="block text-[10px] text-slate-500 truncate">
                  {header.photo ? 'Auto-compressed for <2MB PDF' : 'Only shown if uploaded'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
              <label className="px-2 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[10.5px] font-semibold cursor-pointer transition">
                {header.photo ? 'Change' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const dataUrl = await processProfilePhotoFile(file);
                      updateDraft(
                        (prev) => ({
                          ...prev,
                          header: { ...(prev.header || {}), photo: dataUrl, showPhoto: true }
                        }),
                        true
                      );
                    } catch (err) {
                      console.warn('Photo upload failed:', err);
                    }
                    e.target.value = '';
                  }}
                />
              </label>
              {header.photo && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft(
                        (prev) => ({
                          ...prev,
                          header: {
                            ...(prev.header || {}),
                            photoShape: prev.header?.photoShape === 'rounded' ? 'circle' : 'rounded'
                          }
                        }),
                        true
                      )
                    }
                    className="px-2 py-1 rounded-md bg-white border border-slate-200 text-slate-700 text-[10.5px] font-semibold hover:bg-slate-100 cursor-pointer"
                    title="Toggle Circle / Rounded Square"
                  >
                    {header.photoShape === 'rounded' ? 'Square' : 'Circle'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft(
                        (prev) => ({
                          ...prev,
                          header: { ...(prev.header || {}), showPhoto: prev.header?.showPhoto === false }
                        }),
                        true
                      )
                    }
                    className="p-1 rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                    title={header.showPhoto === false ? 'Show Photo' : 'Hide Photo'}
                  >
                    {header.showPhoto === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft(
                        (prev) => ({
                          ...prev,
                          header: { ...(prev.header || {}), photo: '' }
                        }),
                        true
                      )
                    }
                    className="p-1 rounded-md bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Remove Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>Full Name</label>
              <input
                type="text"
                value={header.name || ''}
                onChange={(e) => updateHeader('name', e.target.value)}
                onBlur={commitIfDirty}
                className={inputCls}
                placeholder="Your Full Name"
              />
            </div>
            <div>
              <label className={labelCls}>Target Role / Title</label>
              <input
                type="text"
                value={header.title || ''}
                onChange={(e) => updateHeader('title', e.target.value)}
                onBlur={commitIfDirty}
                className={inputCls}
                placeholder="e.g. Software Engineer"
              />
            </div>
            <div>
              <label className={labelCls}>Email</label>
              <input
                type="text"
                value={contact.email || ''}
                onChange={(e) => updateContact('email', e.target.value)}
                onBlur={commitIfDirty}
                className={inputCls}
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label className={labelCls}>Phone</label>
              <input
                type="text"
                value={contact.phone || ''}
                onChange={(e) => updateContact('phone', e.target.value)}
                onBlur={commitIfDirty}
                className={inputCls}
                placeholder="+91 9876543210"
              />
            </div>
            <div>
              <label className={labelCls}>Location</label>
              <input
                type="text"
                value={contact.location || ''}
                onChange={(e) => updateContact('location', e.target.value)}
                onBlur={commitIfDirty}
                className={inputCls}
                placeholder="City, Country"
              />
            </div>
            <div>
              <label className={labelCls}>LinkedIn</label>
              <input
                type="text"
                value={contact.linkedin || ''}
                onChange={(e) => updateContact('linkedin', e.target.value)}
                onBlur={commitIfDirty}
                className={inputCls}
                placeholder="linkedin.com/in/username"
              />
            </div>
            <div>
              <label className={labelCls}>GitHub</label>
              <input
                type="text"
                value={contact.github || ''}
                onChange={(e) => updateContact('github', e.target.value)}
                onBlur={commitIfDirty}
                className={inputCls}
                placeholder="github.com/username"
              />
            </div>
            <div>
              <label className={labelCls}>Portfolio / Website</label>
              <input
                type="text"
                value={contact.website || contact.portfolio || ''}
                onChange={(e) => updateContact('website', e.target.value)}
                onBlur={commitIfDirty}
                className={inputCls}
                placeholder="yourportfolio.com"
              />
            </div>
          </div>
        </SectionAccordion>

        {/* 2. Summary */}
        <SectionAccordion
          title="Professional Summary"
          icon={FileText}
          isOpen={openSections.summary}
          onToggle={() => toggleSection('summary')}
        >
          <textarea
            rows={4}
            value={draft.summary || ''}
            onChange={(e) => updateDraft((prev) => ({ ...prev, summary: e.target.value }))}
            onBlur={commitIfDirty}
            className={`${inputCls} resize-y leading-relaxed`}
            placeholder="Write a concise 2-3 line professional summary..."
          />
        </SectionAccordion>

        {/* 3. Projects (with Tech Stack direct edit) */}
        <SectionAccordion
          title="Projects & Tech Stack"
          icon={FolderGit2}
          count={projects.length}
          isOpen={openSections.projects}
          onToggle={() => toggleSection('projects')}
        >
          {projects.map((proj, idx) => (
            <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold text-slate-500">Project #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeArrayItem('projects', idx)}
                  className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 transition cursor-pointer"
                  title="Delete project"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div>
                <label className={labelCls}>Project Title</label>
                <input
                  type="text"
                  value={proj.title || proj.name || ''}
                  onChange={(e) => updateArrayItem('projects', idx, 'title', e.target.value)}
                  onBlur={commitIfDirty}
                  className={inputCls}
                  placeholder="Project Name"
                />
              </div>
              <div>
                <label className={labelCls}>Tech Stack / Skills Used</label>
                <input
                  type="text"
                  value={proj.tech || ''}
                  onChange={(e) => updateArrayItem('projects', idx, 'tech', e.target.value)}
                  onBlur={commitIfDirty}
                  className={inputCls}
                  placeholder="e.g. React, Node.js, PostgreSQL (leave empty to hide)"
                />
              </div>
              <div>
                <label className={labelCls}>Bullets (one per line)</label>
                <textarea
                  rows={3}
                  value={(Array.isArray(proj.bullets) ? proj.bullets : proj.description ? [proj.description] : []).join('\n')}
                  onChange={(e) =>
                    updateArrayItem(
                      'projects',
                      idx,
                      'bullets',
                      e.target.value.split('\n')
                    )
                  }
                  onBlur={() => {
                    updateDraft(
                      (prev) => {
                        const list = [...(prev.projects || [])];
                        if (list[idx]) {
                          list[idx] = {
                            ...list[idx],
                            bullets: (list[idx].bullets || []).map((b) => b.trim()).filter(Boolean),
                          };
                        }
                        return { ...prev, projects: list };
                      },
                      true
                    );
                  }}
                  className={`${inputCls} resize-y`}
                  placeholder="Describe what you built and its impact..."
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              addArrayItem('projects', {
                title: 'New Project',
                tech: '',
                bullets: ['Built key feature improving workflow efficiency.'],
              })
            }
            className="w-full py-2 rounded-lg border border-dashed border-blue-300 text-blue-600 hover:bg-blue-50 text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Project
          </button>
        </SectionAccordion>

        {/* 4. Work Experience */}
        <SectionAccordion
          title="Work Experience"
          icon={Briefcase}
          count={experiences.length}
          isOpen={openSections.experiences}
          onToggle={() => toggleSection('experiences')}
        >
          {experiences.map((exp, idx) => (
            <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold text-slate-500">Experience #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeArrayItem('experiences', idx)}
                  className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 transition cursor-pointer"
                  title="Delete experience"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Role / Job Title</label>
                  <input
                    type="text"
                    value={exp.role || ''}
                    onChange={(e) => updateArrayItem('experiences', idx, 'role', e.target.value)}
                    onBlur={commitIfDirty}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Company</label>
                  <input
                    type="text"
                    value={exp.company || ''}
                    onChange={(e) => updateArrayItem('experiences', idx, 'company', e.target.value)}
                    onBlur={commitIfDirty}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Duration / Dates</label>
                  <input
                    type="text"
                    value={exp.dates || exp.duration || ''}
                    onChange={(e) => updateArrayItem('experiences', idx, 'dates', e.target.value)}
                    onBlur={commitIfDirty}
                    className={inputCls}
                    placeholder="Jan 2023 - Present"
                  />
                </div>
                <div>
                  <label className={labelCls}>Location</label>
                  <input
                    type="text"
                    value={exp.location || ''}
                    onChange={(e) => updateArrayItem('experiences', idx, 'location', e.target.value)}
                    onBlur={commitIfDirty}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Bullets (one per line)</label>
                <textarea
                  rows={3}
                  value={(Array.isArray(exp.bullets) ? exp.bullets : []).join('\n')}
                  onChange={(e) =>
                    updateArrayItem('experiences', idx, 'bullets', e.target.value.split('\n'))
                  }
                  onBlur={() => {
                    updateDraft(
                      (prev) => {
                        const list = [...(prev.experiences || [])];
                        if (list[idx]) {
                          list[idx] = {
                            ...list[idx],
                            bullets: (list[idx].bullets || []).map((b) => b.trim()).filter(Boolean),
                          };
                        }
                        return { ...prev, experiences: list };
                      },
                      true
                    );
                  }}
                  className={`${inputCls} resize-y`}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              addArrayItem('experiences', {
                role: 'Role Title',
                company: 'Company Name',
                dates: '2024 - Present',
                location: '',
                bullets: ['Delivered measurable results across core initiatives.'],
              })
            }
            className="w-full py-2 rounded-lg border border-dashed border-blue-300 text-blue-600 hover:bg-blue-50 text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Experience
          </button>
        </SectionAccordion>

        {/* 5. Education */}
        <SectionAccordion
          title="Education"
          icon={GraduationCap}
          count={education.length}
          isOpen={openSections.education}
          onToggle={() => toggleSection('education')}
        >
          {education.map((edu, idx) => (
            <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold text-slate-500">Education #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeArrayItem('education', idx)}
                  className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 transition cursor-pointer"
                  title="Delete education"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Degree / Course</label>
                  <input
                    type="text"
                    value={edu.degree || ''}
                    onChange={(e) => updateArrayItem('education', idx, 'degree', e.target.value)}
                    onBlur={commitIfDirty}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Institution</label>
                  <input
                    type="text"
                    value={edu.institution || ''}
                    onChange={(e) => updateArrayItem('education', idx, 'institution', e.target.value)}
                    onBlur={commitIfDirty}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Year</label>
                  <input
                    type="text"
                    value={edu.year || ''}
                    onChange={(e) => updateArrayItem('education', idx, 'year', e.target.value)}
                    onBlur={commitIfDirty}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>GPA / Score</label>
                  <input
                    type="text"
                    value={edu.gpa || ''}
                    onChange={(e) => updateArrayItem('education', idx, 'gpa', e.target.value)}
                    onBlur={commitIfDirty}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              addArrayItem('education', {
                degree: 'Bachelor of Technology',
                institution: 'University Name',
                year: '2024',
                gpa: '',
              })
            }
            className="w-full py-2 rounded-lg border border-dashed border-blue-300 text-blue-600 hover:bg-blue-50 text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Education
          </button>
        </SectionAccordion>

        {/* 6. Skills */}
        <SectionAccordion
          title="Skills"
          icon={Wrench}
          count={skills.length}
          isOpen={openSections.skills}
          onToggle={() => toggleSection('skills')}
        >
          <div>
            <label className={labelCls}>Core / Domain Skills (comma separated)</label>
            <textarea
              rows={3}
              value={rawSkillsInput}
              onChange={(e) => {
                const raw = e.target.value;
                setRawSkillsInput(raw);
                const parsed = raw
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                updateDraft((prev) => ({ ...prev, skills: parsed }));
              }}
              onBlur={commitIfDirty}
              className={`${inputCls} resize-y`}
              placeholder="Talent Acquisition, HRBP, Stakeholder Management, SEO"
            />
          </div>
          <div>
            <label className={labelCls}>IT &amp; Technical Tools (comma separated)</label>
            <textarea
              rows={2}
              value={rawItSkillsInput}
              onChange={(e) => {
                const raw = e.target.value;
                setRawItSkillsInput(raw);
                const parsed = raw
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                updateDraft((prev) => ({ ...prev, itSkills: parsed }));
              }}
              onBlur={commitIfDirty}
              className={`${inputCls} resize-y`}
              placeholder="PowerBI, Excel, ChatGPT, Tally, SAP, Python, Docker"
            />
          </div>
        </SectionAccordion>

        {/* 7. Custom Sections (Achievements, Awards, Publications, etc.) */}
        <SectionAccordion
          title="Achievements & Custom Sections"
          icon={Award}
          count={customSections.length}
          isOpen={openSections.custom}
          onToggle={() => toggleSection('custom')}
        >
          {customSections.map((sec, idx) => (
            <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={sec.title || ''}
                  onChange={(e) => updateArrayItem('customSections', idx, 'title', e.target.value)}
                  onBlur={commitIfDirty}
                  className={`${inputCls} font-bold`}
                  placeholder="Section Heading (e.g. Achievements)"
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('customSections', idx)}
                  className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 transition cursor-pointer shrink-0"
                  title="Delete section"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div>
                <label className={labelCls}>Items (one per line)</label>
                <textarea
                  rows={3}
                  value={(Array.isArray(sec.items) ? sec.items : []).join('\n')}
                  onChange={(e) =>
                    updateArrayItem('customSections', idx, 'items', e.target.value.split('\n'))
                  }
                  onBlur={() => {
                    updateDraft(
                      (prev) => {
                        const list = [...(prev.customSections || [])];
                        if (list[idx]) {
                          list[idx] = {
                            ...list[idx],
                            items: (list[idx].items || []).map((i) => i.trim()).filter(Boolean),
                          };
                        }
                        return { ...prev, customSections: list };
                      },
                      true
                    );
                  }}
                  className={`${inputCls} resize-y`}
                  placeholder="One achievement or item per line..."
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              addArrayItem('customSections', {
                title: 'Achievements',
                items: ['Add your achievement here'],
              })
            }
            className="w-full py-2 rounded-lg border border-dashed border-blue-300 text-blue-600 hover:bg-blue-50 text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Custom Section (e.g. Achievements)
          </button>
        </SectionAccordion>
      </div>
    </div>
  );
}
