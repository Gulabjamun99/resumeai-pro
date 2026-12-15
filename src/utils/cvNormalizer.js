/**
 * RESUMEAI PRO — CANONICAL CV NORMALIZER
 * 
 * Guarantees a single, robust, unified data structure across all components,
 * templates, AI transforms, and PDF/DOCX exporters.
 */

export function normalizeCvSchema(rawCv) {
  if (!rawCv || typeof rawCv !== 'object') {
    return createEmptyCv();
  }

  const cv = { ...rawCv };

  // 1. Header & Summary Normalization
  cv.header = { ...(cv.header || {}) };
  cv.header.name = cv.header.name || cv.name || "Candidate Name";
  cv.header.title = cv.header.title || cv.header.headline || cv.title || cv.headline || "Professional Specialist";
  cv.header.summary = cv.header.summary || cv.summary || cv.executiveSummary || cv.profile || "";
  cv.header.photo = cv.header.photo || cv.photo || "";
  cv.header.photoShape = cv.header.photoShape === 'rounded' ? 'rounded' : 'circle';
  cv.header.showPhoto = cv.header.showPhoto !== false;

  // 2. Contact Normalization
  cv.contact = { ...(cv.contact || {}) };
  cv.contact.email = cv.contact.email || cv.email || "";
  cv.contact.phone = cv.contact.phone || cv.phone || "";
  cv.contact.location = cv.contact.location || cv.contact.address || cv.location || cv.address || "";
  cv.contact.linkedin = (cv.contact.linkedin || cv.linkedin || "").replace(/(?:https?:\/\/)?(?:www\.|[a-z]{2}\.)?linkedin\.com\/in\/(?:https?:\/\/)?(?:www\.|[a-z]{2}\.)?linkedin\.com\/in\//i, 'https://linkedin.com/in/');
  cv.contact.github = (cv.contact.github || cv.github || "").replace(/(?:https?:\/\/)?(?:www\.)?github\.com\/(?:https?:\/\/)?(?:www\.)?github\.com\//i, 'https://github.com/');
  cv.contact.website = cv.contact.website || cv.website || cv.portfolio || "";

  // 3. Skills Normalization (handles flat array, categorized object, or comma-separated string)
  if (Array.isArray(cv.skills)) {
    cv.skills = cv.skills.filter(s => typeof s === 'string' && s.trim().length > 0);
  } else if (cv.skills && typeof cv.skills === 'object') {
    cv.skills = Object.values(cv.skills).flat().filter(s => typeof s === 'string' && s.trim().length > 0);
  } else if (typeof cv.skills === 'string') {
    cv.skills = cv.skills.split(/[,|•;·\t\n]+/).map(s => s.trim()).filter(Boolean);
  } else {
    cv.skills = [];
  }

  // 3b. IT / Technical Tools Normalization (bifurcated from Core/Domain Skills)
  const rawIt = cv.itSkills || cv.technicalSkills || cv.tools || [];
  if (Array.isArray(rawIt)) {
    cv.itSkills = rawIt.filter(s => typeof s === 'string' && s.trim().length > 0);
  } else if (typeof rawIt === 'string') {
    cv.itSkills = rawIt.split(/[,|•;·\t\n]+/).map(s => s.trim()).filter(Boolean);
  } else {
    cv.itSkills = [];
  }

  // 4. Experiences Normalization
  const rawExp = cv.experiences || cv.experience || cv.workExperience || cv.employment || cv.workHistory || [];
  cv.experiences = (Array.isArray(rawExp) ? rawExp : [rawExp]).filter(Boolean).map((exp, idx) => {
    let rawBullets = exp.bullets || exp.highlights || exp.points || exp.achievements || exp.responsibilities || exp.tasks || [];
    let bulletsList = [];
    if (Array.isArray(rawBullets)) {
      bulletsList = rawBullets.filter(b => typeof b === 'string' && b.trim().length > 0);
    } else if (typeof rawBullets === 'string' && rawBullets.trim()) {
      bulletsList = rawBullets.split(/\n+/).map(b => b.replace(/^[•▪*\-]\s*/, '').trim()).filter(Boolean);
    } else if (typeof exp.description === 'string' && exp.description.trim()) {
      bulletsList = exp.description.split(/\n+/).map(b => b.replace(/^[•▪*\-]\s*/, '').trim()).filter(Boolean);
    }

    const roleVal = exp.role || exp.title || exp.designation || exp.position || "Professional";
    let companyVal = exp.company || exp.organization || exp.employer || exp.hospital || exp.firm || exp.institution || exp.client || exp.org || "Organization";
    if (companyVal.trim().toLowerCase() === roleVal.trim().toLowerCase()) {
      companyVal = /freelance|independent|self/i.test(roleVal) ? "Freelance / Independent" : "Independent Practice";
    }
    return {
      id: exp.id || `exp-${idx + 1}`,
      role: roleVal,
      company: companyVal,
      period: exp.period || exp.duration || exp.dates || exp.year || exp.timeframe || "",
      location: exp.location || exp.city || exp.country || "",
      bullets: bulletsList
    };
  });

  // 5. Education Normalization
  const rawEdu = cv.education || cv.academics || cv.qualifications || [];
  cv.education = (Array.isArray(rawEdu) ? rawEdu : [rawEdu]).filter(Boolean).map(edu => {
    if (typeof edu === 'string') {
      return { degree: edu, institution: "", year: "", details: "", grade: "" };
    }
    const detailsVal = edu.details || edu.major || edu.field || edu.stream || edu.specialization || edu.honors || edu.description || "";
    return {
      degree: edu.degree || edu.qualification || edu.course || edu.title || edu.exam || "Degree",
      institution: edu.institution || edu.university || edu.college || edu.school || edu.board || "",
      year: edu.year || edu.period || edu.duration || edu.dates || edu.passingYear || "",
      details: detailsVal,
      grade: edu.grade || edu.gpa || edu.score || edu.percentage || edu.marks || ""
    };
  });

  // 6. Projects Normalization
  const rawProj = cv.projects || cv.keyProjects || [];
  cv.projects = (Array.isArray(rawProj) ? rawProj : [rawProj]).filter(Boolean).map(proj => {
    const rawTech = proj.tech || proj.technologies || "";
    const techStr = Array.isArray(rawTech)
      ? rawTech.map(t => String(t).trim()).filter(Boolean).join(', ')
      : String(rawTech || "").trim();
    return {
      title: proj.title || proj.name || "Project",
      description: proj.description || proj.summary || "",
      tech: techStr,
      link: proj.link || proj.url || "",
      url: proj.url || proj.link || "",
      bullets: Array.isArray(proj.bullets)
        ? proj.bullets.filter(b => typeof b === 'string' && b.trim().length > 0)
        : (proj.description ? [proj.description] : [])
    };
  });

  // 7. Certifications Normalization
  const rawCerts = cv.certifications || cv.certificates || [];
  cv.certifications = (Array.isArray(rawCerts) ? rawCerts : [rawCerts]).filter(Boolean).map(cert => {
    if (typeof cert === 'string') return cert;
    return cert.name || cert.title || String(cert);
  });

  // 8. Languages Normalization
  const rawLangs = cv.languages || [];
  cv.languages = (Array.isArray(rawLangs) ? rawLangs : [rawLangs]).filter(Boolean).map(l => {
    if (typeof l === 'string') return { name: l, level: "Proficient" };
    return { name: l.name || l.language || "", level: l.level || l.proficiency || "Proficient" };
  });

  // 9. Custom Sections (move explicit IT/Technical Skills section headings into cv.itSkills; preserve all other domain sections as written)
  const IT_SECTION_RE = /^(?:it\s+skills?|technical\s+skills?|software\s+skills?|digital\s+tools|tools(?:\s*(?:&|and)\s*technologies)?)$/i;
  const rawCustom = (Array.isArray(cv.customSections) ? cv.customSections : []).filter(Boolean);
  const keptCustom = [];
  const seenIt = new Set(cv.itSkills.map(s => s.toLowerCase()));

  for (const sec of rawCustom) {
    const titleStr = String(sec.title || '').trim();
    const itemsArr = Array.isArray(sec.items) ? sec.items : [];
    if (IT_SECTION_RE.test(titleStr)) {
      for (const item of itemsArr) {
        String(item || '')
          .split(/[,|•;·\n]+/)
          .map(s => s.trim())
          .filter(Boolean)
          .forEach(token => {
            if (!seenIt.has(token.toLowerCase())) {
              seenIt.add(token.toLowerCase());
              cv.itSkills.push(token);
            }
          });
      }
    } else {
      keptCustom.push(sec);
    }
  }
  cv.customSections = keptCustom;

  // 10. Layout & Style Profile
  const templateId = cv.styleProfile?.templateId || cv.templateId || (cv.layoutType === 'two-column-sidebar' ? 'two-column-pro' : 'modern-executive');
  const layout = (templateId === 'two-column-pro' || cv.layoutType === 'two-column-sidebar' || cv.styleProfile?.layoutType === 'two-column-sidebar')
    ? 'two-column-sidebar'
    : 'single-column';

  cv.layoutType = layout;
  cv.templateId = templateId;
  cv.styleProfile = {
    ...(cv.styleProfile || {}),
    templateId,
    layoutType: layout,
    accentColor: cv.styleProfile?.accentColor || "#2563eb",
    sidebarBg: cv.styleProfile?.sidebarBg || (layout === 'two-column-sidebar' ? "#f8fafc" : "#ffffff"),
    sidebarTextColor: cv.styleProfile?.sidebarTextColor || "#0f172a",
    fontFamily: cv.styleProfile?.fontFamily || "font-sans",
    headerAlignment: cv.styleProfile?.headerAlignment || "left",
    projectBoxStyle: typeof cv.styleProfile?.projectBoxStyle === 'string'
      ? cv.styleProfile.projectBoxStyle
      : (cv.styleProfile?.projectBoxStyle === false ? 'minimal-accent' : 'square-grid')
  };

  return cv;
}

export function createEmptyCv() {
  return {
    layoutType: "single-column",
    header: {
      name: "",
      title: "",
      summary: ""
    },
    contact: {
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      github: "",
      website: ""
    },
    skills: [],
    experiences: [],
    education: [],
    projects: [],
    certifications: [],
    languages: [],
    customSections: [],
    styleProfile: {
      templateId: "modern-executive",
      layoutType: "single-column",
      accentColor: "#2563eb",
      sidebarBg: "#f8fafc",
      sidebarTextColor: "#0f172a",
      fontFamily: "font-sans",
      headerAlignment: "left"
    }
  };
}
