import { normalizeCvSchema } from './cvNormalizer.js';

const STRONG_ACTION_VERBS = new Set([
  'engineered', 'built', 'developed', 'designed', 'architected', 'implemented', 'led', 'spearheaded',
  'optimized', 'automated', 'reduced', 'increased', 'improved', 'launched', 'delivered', 'deployed',
  'managed', 'analyzed', 'created', 'integrated', 'streamlined', 'accelerated', 'resolved', 'scaled',
  'mentored', 'collaborated', 'orchestrated', 'configured', 'migrated', 'tested', 'verified', 'established',
  'executed', 'pioneered', 'transformed', 'consolidated', 'negotiated', 'generated', 'secured', 'authored'
]);

const WEAK_PHRASES = [
  'responsible for',
  'worked on',
  'helped with',
  'helped in',
  'assisted in',
  'duties included',
  'tasked with',
  'involved in',
  'hardworking',
  'team player',
  'go-getter',
  'synergy'
];

const SKILL_SYNONYMS = {
  javascript: ['javascript', 'js', 'es6'],
  typescript: ['typescript', 'ts'],
  react: ['react', 'reactjs', 'react.js'],
  'node.js': ['node.js', 'nodejs', 'node'],
  postgresql: ['postgresql', 'postgres', 'psql'],
  kubernetes: ['kubernetes', 'k8s'],
  'machine learning': ['machine learning', 'ml'],
  'ci/cd': ['ci/cd', 'cicd', 'github actions', 'jenkins'],
  aws: ['aws', 'amazon web services'],
  gcp: ['gcp', 'google cloud'],
  python: ['python', 'py'],
  sql: ['sql', 'mysql', 'postgresql', 'sqlite']
};

const HARD_SKILL_CATALOG = [
  'Python', 'Java', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'SQL', 'PostgreSQL',
  'MongoDB', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Git', 'CI/CD', 'GraphQL',
  'REST API', 'Microservices', 'Linux', 'TailwindCSS', 'HTML', 'CSS', 'Data Analysis', 'Machine Learning',
  'Excel', 'Power BI', 'Tableau', 'System Design', 'Financial Modeling', 'Accounting', 'Tally', 'Audit',
  'Clinical Research', 'Patient Care', 'AutoCAD', 'SolidWorks', 'Digital Marketing', 'SEO', 'CRM',
  'Salesforce', 'Testing', 'Playwright', 'Selenium', 'Django', 'Spring Boot', 'FastAPI', 'C++', 'Go'
];

const SOFT_SKILL_CATALOG = [
  'Agile', 'Scrum', 'Leadership', 'Communication', 'Problem Solving', 'Project Management',
  'Stakeholder Management', 'Cross-functional', 'Collaboration', 'Mentoring', 'Teamwork', 'Analytical'
];

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textContainsTerm(corpusLower, term) {
  const lower = term.toLowerCase();
  const variants = SKILL_SYNONYMS[lower] || [lower];
  return variants.some((v) => {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(v)}([^a-z0-9]|$)`, 'i');
    return pattern.test(corpusLower);
  });
}

/**
 * Comprehensive, transparent ATS Resume Auditor (0-100).
 * Checks: Parseability, Word/Page Budget, Dates, Impact Metrics, Skills Proof-in-Bullets,
 * Weak Phrases, Verb Repetition, Tone, and Weighted JD Match (Hard/Soft/Role).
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
  const warnings = [];

  const allBullets = [
    ...experiences.flatMap((e) => (Array.isArray(e.bullets) ? e.bullets : [])),
    ...projects.flatMap((p) =>
      Array.isArray(p.bullets) && p.bullets.length > 0 ? p.bullets : p.description ? [p.description] : []
    )
  ]
    .map((b) => String(b || '').trim())
    .filter(Boolean);

  const fullTextCorpus = [
    header.name,
    header.title,
    header.summary,
    skills.join(' '),
    ...experiences.flatMap((e) => [e.role, e.company, e.period, ...(e.bullets || [])]),
    ...projects.flatMap((p) => [p.title, p.tech, p.description, ...(p.bullets || [])]),
    ...education.flatMap((ed) => [ed.degree, ed.institution, ed.year, ed.details]),
    ...certifications.map((c) => (typeof c === 'string' ? c : c.name || ''))
  ]
    .filter(Boolean)
    .join(' ');

  const wordCount = fullTextCorpus.trim().split(/\s+/).filter(Boolean).length;
  const estimatedPages = Math.max(1, Math.round((wordCount / 460) * 10) / 10);

  // ==========================================================
  // PILLAR 1: ATS Parseability, Word Budget & Dates (25 pts)
  // ==========================================================
  let parseScore = 0;

  // Contact regex parseability (8 pts)
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(contact.email || '').trim());
  const hasValidPhone = String(contact.phone || '').replace(/\D/g, '').length >= 8;
  if (header.name && header.name !== 'Candidate Name') parseScore += 2;
  else improvements.push('Include your full name clearly in the top header.');
  if (hasValidEmail) parseScore += 3;
  else improvements.push('Valid email address is missing or malformed — ATS contact parsing may fail.');
  if (hasValidPhone) parseScore += 2;
  else improvements.push('Add a valid phone number (8+ digits) so recruiters can reach you.');
  if (contact.linkedin || contact.github || contact.website) parseScore += 1;
  else improvements.push('Add a LinkedIn, GitHub, or Portfolio link to strengthen recruiter verification.');

  // Word Count & Page Budget (7 pts)
  if (wordCount >= 280 && wordCount <= 920) {
    parseScore += 7;
    strengths.push(`Optimal ATS length (${wordCount} words, ~${estimatedPages} page) — clean 1–2 page fit.`);
  } else if (wordCount >= 160 && wordCount < 280) {
    parseScore += 4;
    improvements.push(`Resume is slightly brief (${wordCount} words). Target 300–850 words for stronger ATS coverage.`);
  } else if (wordCount > 920 && wordCount <= 1250) {
    parseScore += 4;
    improvements.push(`Resume is slightly lengthy (${wordCount} words). Trim to fit cleanly within 1–2 A4 pages.`);
  } else {
    parseScore += 1;
    improvements.push(
      wordCount < 160
        ? `Content is too sparse (${wordCount} words) — add more project, experience, and skill details.`
        : `Resume is too long (${wordCount} words, ~${estimatedPages} pages) — compact it to 1–2 pages.`
    );
  }

  // Date & Timeline consistency (5 pts)
  const expWithDates = experiences.filter((e) => /\b(19|20)\d{2}\b|present|current/i.test(String(e.period || '')));
  const eduWithDates = education.filter((ed) => /\b(19|20)\d{2}\b|present|pursuing/i.test(String(ed.year || '')));
  if (experiences.length === 0 || expWithDates.length === experiences.length) {
    if (education.length === 0 || eduWithDates.length > 0) {
      parseScore += 5;
    } else {
      parseScore += 2;
      improvements.push('Include passing year in Education — ATS engines check graduation timelines.');
    }
  } else {
    parseScore += 2;
    improvements.push('Add start and end dates (e.g., "Jun 2023 – Present") to every experience entry.');
  }

  // Core Section Completeness (5 pts)
  let sectionsPresent = 0;
  if (header.summary?.trim()) sectionsPresent++;
  if (skills.length > 0) sectionsPresent++;
  if (experiences.length > 0 || projects.length > 0) sectionsPresent++;
  if (education.length > 0) sectionsPresent++;
  parseScore += Math.round((sectionsPresent / 4) * 5);

  // ==========================================================
  // PILLAR 2: Measurable Impact & Bullet Quality (25 pts)
  // ==========================================================
  let impactScore = 0;
  if (experiences.length > 0 || projects.length > 0) impactScore += 7;
  else improvements.push('Add Work Experience or Key Projects to demonstrate practical execution.');

  if (allBullets.length >= 5) impactScore += 5;
  else if (allBullets.length >= 2) {
    impactScore += 3;
    improvements.push('Write 2–4 concise achievement bullets for each role or project.');
  }

  const metricBullets = allBullets.filter((b) =>
    /\d+%|\d+\+|\$\d+|₹\d+|\b\d+\s*(users|clients|ms|sec|hours|days|projects|students|records|x|k|m|lakhs|crores)\b/i.test(b)
  );
  const metricRatio = allBullets.length > 0 ? metricBullets.length / allBullets.length : 0;
  if (metricBullets.length >= 3 || metricRatio >= 0.4) {
    impactScore += 9;
    strengths.push(`${metricBullets.length}/${allBullets.length} bullets include quantified metrics and measurable results.`);
  } else if (metricBullets.length >= 1) {
    impactScore += 4;
    improvements.push(
      `Only ${metricBullets.length} bullet(s) include metrics. Aim for at least 40% of bullets to show %, scale, or time saved.`
    );
  } else if (allBullets.length > 0) {
    improvements.push('No quantified metrics found in bullets — add measurable impact (e.g., "Reduced API latency by 35%").');
  }

  // Bullet length hygiene (4 pts)
  const bloatedBullets = allBullets.filter((b) => b.split(/\s+/).length > 38);
  const tinyBullets = allBullets.filter((b) => b.split(/\s+/).length < 5);
  if (allBullets.length > 0 && bloatedBullets.length === 0 && tinyBullets.length === 0) {
    impactScore += 4;
  } else {
    impactScore += 2;
    if (bloatedBullets.length > 0) {
      warnings.push(`${bloatedBullets.length} bullet(s) exceed 38 words — keep bullets concise (1–2 lines).`);
    }
    if (tinyBullets.length > 0) {
      warnings.push(`${tinyBullets.length} bullet(s) are under 5 words — add context and measurable outcomes.`);
    }
  }

  // ==========================================================
  // PILLAR 3: Skills Density & Proof-in-Bullets (20 pts)
  // ==========================================================
  let skillsScore = 0;
  if (skills.length >= 8) skillsScore += 10;
  else if (skills.length >= 4) {
    skillsScore += 6;
    improvements.push(`Only ${skills.length} skills listed — add 8–12 role-relevant tools and competencies.`);
  } else if (skills.length > 0) {
    skillsScore += 3;
    improvements.push('Skills section is sparse — list your core technical and domain skills.');
  } else {
    improvements.push('Skills section is missing — ATS engines index skills keywords first.');
  }

  // Proof Check: Do listed skills actually appear in Experience / Projects / Summary?
  const proofCorpusLower = [
    header.summary || '',
    ...experiences.flatMap((e) => [e.role || '', ...(e.bullets || [])]),
    ...projects.flatMap((p) => [p.title || '', p.tech || '', p.description || '', ...(p.bullets || [])])
  ]
    .join(' ')
    .toLowerCase();

  const provenSkills = skills.filter((s) => textContainsTerm(proofCorpusLower, s));
  const unprovenSkills = skills.filter((s) => !textContainsTerm(proofCorpusLower, s));
  const proofRatio = skills.length > 0 ? provenSkills.length / skills.length : 0;

  if (skills.length > 0 && proofRatio >= 0.5) {
    skillsScore += 10;
    strengths.push(`${provenSkills.length}/${skills.length} listed skills are proven inside Experience or Projects (no keyword stuffing).`);
  } else if (skills.length > 0 && provenSkills.length > 0) {
    skillsScore += 5;
    warnings.push(
      `Keyword Stuffing Alert: ${unprovenSkills.slice(0, 4).join(', ')} appear in Skills but are not demonstrated in Experience/Project bullets.`
    );
  } else if (skills.length > 0) {
    warnings.push('Listed skills are not demonstrated in Experience or Project bullets — reference how you used them.');
  }

  // ==========================================================
  // PILLAR 4: Action Verbs, Weak Phrases & Tone (15 pts)
  // ==========================================================
  let toneScore = 0;
  const startingVerbs = allBullets
    .map((b) => String(b).trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, ''))
    .filter(Boolean);
  const strongVerbCount = startingVerbs.filter((v) => STRONG_ACTION_VERBS.has(v)).length;

  if (strongVerbCount >= 3 || (allBullets.length > 0 && strongVerbCount / allBullets.length >= 0.5)) {
    toneScore += 6;
    strengths.push(`${strongVerbCount} bullets open with strong action verbs.`);
  } else if (allBullets.length > 0) {
    toneScore += 2;
    improvements.push('Start bullets with strong action verbs ("Engineered", "Built", "Optimized", "Led").');
  }

  // Weak phrases detection (4 pts)
  const corpusLower = fullTextCorpus.toLowerCase();
  const foundWeakPhrases = WEAK_PHRASES.filter((wp) => corpusLower.includes(wp));
  if (foundWeakPhrases.length === 0) {
    toneScore += 4;
  } else {
    toneScore += 1;
    improvements.push(
      `Replace weak/passive phrases (${foundWeakPhrases.slice(0, 3).map((w) => `"${w}"`).join(', ')}) with direct action verbs.`
    );
  }

  // First-person pronoun check (3 pts)
  const hasFirstPerson = /\b(i|my|me|mine|myself)\b/i.test([header.summary || '', ...allBullets].join(' '));
  if (!hasFirstPerson) {
    toneScore += 3;
  } else {
    improvements.push('Remove first-person pronouns ("I", "my", "me") — ATS resumes use an objective third-person tone.');
  }

  // Repeated starting verb check (2 pts)
  const verbCounts = {};
  startingVerbs.forEach((v) => {
    verbCounts[v] = (verbCounts[v] || 0) + 1;
  });
  const repeatedVerbs = Object.entries(verbCounts)
    .filter(([, count]) => count >= 3)
    .map(([v]) => v);
  if (repeatedVerbs.length === 0) {
    toneScore += 2;
  } else {
    warnings.push(`Action verb "${repeatedVerbs[0]}" is repeated ${verbCounts[repeatedVerbs[0]]} times — vary your opening verbs.`);
  }

  // ==========================================================
  // PILLAR 5: Role Clarity, Summary & Education (15 pts)
  // ==========================================================
  let profileScore = 0;
  if (header.title && !/^(aspiring professional|candidate|resume)$/i.test(header.title.trim())) {
    profileScore += 4;
  } else {
    improvements.push('Add a clear Target Job Title / Headline (e.g., "Associate Software Engineer").');
  }

  const summaryWords = (header.summary || '').trim().split(/\s+/).filter(Boolean).length;
  if (summaryWords >= 20 && summaryWords <= 85) {
    profileScore += 5;
  } else if (summaryWords > 0) {
    profileScore += 3;
    improvements.push('Keep your Executive Summary concise (2–3 lines, 25–65 words).');
  } else {
    improvements.push('Executive Summary is missing — add a 2–3 line impact summary.');
  }

  if (education.length > 0) {
    profileScore += 4;
  } else {
    improvements.push('Add Education details (Degree, Institution, Passing Year).');
  }
  if (certifications.length > 0) profileScore += 2;

  const generalScore = Math.min(100, parseScore + impactScore + skillsScore + toneScore + profileScore);

  // ==========================================================
  // OPTIONAL MODE B: WEIGHTED TARGET JD MATCH (100 pts)
  // Hard Skills (40) + Role Title (20) + Soft Skills (10) + Impact/Format (20) + Edu (10)
  // ==========================================================
  let jdMatch = null;
  let finalScore = generalScore;

  if (jdText && jdText.trim().length >= 15) {
    const jdLower = jdText.toLowerCase();
    const cvLower = fullTextCorpus.toLowerCase();

    let jdHardSkills = HARD_SKILL_CATALOG.filter((kw) => textContainsTerm(jdLower, kw));
    if (jdHardSkills.length < 4) {
      const stopWords = new Set(['The', 'And', 'For', 'With', 'You', 'Will', 'Are', 'Our', 'Your', 'This', 'That', 'Must', 'Have', 'From', 'Role', 'Team', 'Work', 'Job', 'Description', 'Skills', 'Experience', 'Requirements', 'Required', 'Preferred', 'Strong', 'Good']);
      const extraTokens = jdText.match(/\b[A-Z][a-zA-Z0-9+#.]{2,}\b/g) || [];
      for (const tok of extraTokens) {
        if (!stopWords.has(tok) && !jdHardSkills.some((k) => k.toLowerCase() === tok.toLowerCase())) {
          jdHardSkills.push(tok);
          if (jdHardSkills.length >= 10) break;
        }
      }
    }

    const matchedHard = jdHardSkills.filter((kw) => textContainsTerm(cvLower, kw));
    const missingHard = jdHardSkills.filter((kw) => !textContainsTerm(cvLower, kw));
    const hardPts = jdHardSkills.length > 0 ? Math.round((matchedHard.length / jdHardSkills.length) * 40) : 25;

    const jdSoftSkills = SOFT_SKILL_CATALOG.filter((kw) => textContainsTerm(jdLower, kw));
    const matchedSoft = jdSoftSkills.filter((kw) => textContainsTerm(cvLower, kw));
    const missingSoft = jdSoftSkills.filter((kw) => !textContainsTerm(cvLower, kw));
    const softPts = jdSoftSkills.length > 0 ? Math.round((matchedSoft.length / jdSoftSkills.length) * 10) : 7;

    // Role Title Alignment (20 pts)
    const titleTokens = String(header.title || '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3);
    const titleHits = titleTokens.filter((t) => jdLower.includes(t)).length;
    const rolePts = titleTokens.length > 0 ? Math.min(20, Math.round((titleHits / Math.min(titleTokens.length, 3)) * 20)) : 6;

    const impactFormatPts = Math.round(((parseScore + impactScore + toneScore) / 65) * 20);
    const eduPts = education.length > 0 ? (certifications.length > 0 ? 10 : 8) : 2;

    const jdScore = Math.min(100, Math.max(12, hardPts + rolePts + softPts + impactFormatPts + eduPts));
    finalScore = jdScore;

    jdMatch = {
      jdScore,
      hardPts,
      rolePts,
      softPts,
      matchedHard,
      missingHard,
      matchedSoft,
      missingSoft
    };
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
      wordCount,
      estimatedPages,
      skillsCount: skills.length,
      provenSkillsCount: provenSkills.length,
      bulletsCount: allBullets.length,
      metricBulletsCount: metricBullets.length,
      actionVerbBulletsCount: strongVerbCount,
      weakPhrasesCount: foundWeakPhrases.length
    },
    breakdown: [
      { label: 'Parseability, Dates & Length', score: parseScore, max: 25 },
      { label: 'Impact & Quantified Metrics', score: impactScore, max: 25 },
      { label: 'Skills Depth & Bullet Proof', score: skillsScore, max: 20 },
      { label: 'Action Verbs, Tone & Clarity', score: toneScore, max: 15 },
      { label: 'Role Summary & Education', score: profileScore, max: 15 }
    ],
    strengths,
    warnings,
    improvements,
    parsedCv: cv
  };
}
