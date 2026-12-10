import { test, expect } from '@playwright/test';

test.describe('ResumeAI Pro — Universal 3-Persona & 75-Template E2E Suite', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('Persona Navigation & Landing Screen Verification', async ({ page }) => {
    await expect(page).toHaveTitle(/ResuFrame/i);
    await expect(page.locator('header img[alt*="ResuFrame"]')).toBeVisible();
    await expect(page.locator('text=ResuFrame in Action')).toBeVisible();
    await expect(page.locator('button[aria-label*="Scene 1"]')).toBeVisible();
    
    // Check 3 Persona Tabs
    await expect(page.locator('button:has-text("1. Upload Existing CV")')).toBeVisible();
    await expect(page.locator('button:has-text("2. Build Fresh with AI")')).toBeVisible();
    await expect(page.locator('button:has-text("3. Tailor to JD")')).toBeVisible();

    // Check Upload Area
    await expect(page.locator('text=Click to upload or drag & drop your CV')).toBeVisible();

    // Check Products & Legal Center
    await expect(page.locator('#products')).toBeVisible();
    await expect(page.locator('text=1. Existing CV Enhancer Studio')).toBeVisible();
    await expect(page.locator('text=2. 5-Step Fresher Resume Builder')).toBeVisible();
    await expect(page.locator('text=5. Exact A4 Preview, PDF & Word')).toBeVisible();

    await page.click('footer button:has-text("Terms & Conditions")');
    await expect(page.locator('text=ResuFrame Trust, Legal & Support Center')).toBeVisible();
  });

  test('Persona 1: Upload Existing CV and Faithful Verbatim Extraction', async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/e2e_test_candidate.txt');

    // Should open Studio with faithfully parsed CV
    await expect(page.locator('text=E2E Test Candidate')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=ABC Technologies')).toBeVisible();
    await expect(page.locator('text=Software Engineer')).toBeVisible();

    const canvasText = await page.locator('#resume-document').innerText();
    expect(canvasText).toContain('ABC Technologies');
    expect(canvasText).toContain('Software Engineer');
    expect(canvasText).toContain('Spearheaded software recruitment');
    expect(canvasText).toContain('Java');
    expect(canvasText).toContain('Python');
    expect(canvasText).toContain('SQL');
  });

  test('Persona 2: 1-Page Fresher Wizard & Zero Dummy Data', async ({ page }) => {
    // Switch to Persona 2
    await page.click('button:has-text("2. Build Fresh with AI")');
    await expect(page.locator('text=1-Page ATS Fresher Resume Builder')).toBeVisible();

    // Open Wizard
    await page.click('button:has-text("Launch 1-Page Fresher Wizard")');
    await expect(page.locator('text=Fresher 1-Page Resume Wizard')).toBeVisible();

    // Fill Step 1: Personal Info
    await page.fill('input[placeholder="e.g. Rahul Sharma"]', 'Aarav Patel');
    await page.fill('input[placeholder*="Associate Software Engineer"]', 'Junior Data Engineer');
    await page.fill('input[placeholder="rahul@example.com"]', 'aarav.patel@testmail.com');
    await page.fill('input[placeholder="+91 98765 43210"]', '+91 91234 56789');
    await page.fill('input[placeholder="Bengaluru, Karnataka"]', 'Pune, Maharashtra');

    // Next to Step 2
    await page.click('button:has-text("Next Step")');
    await expect(page.locator('text=College / University Name')).toBeVisible();
    await page.fill('input[placeholder*="B.Tech in Computer Science"]', 'B.Tech in Computer Science & Engineering');
    await page.fill('input[placeholder*="Delhi Technological University"]', 'COEP Technological University');
    await page.fill('input[placeholder*="2024"]', '2024');
    await page.click('button:has-text("Add Degree (PG / Diploma)")');
    await page.fill('input[placeholder*="PG / Diploma"]', 'MCA (Master of Computer Applications)');
    await page.fill('input[placeholder="University / Institute Name"]', 'Pune University');
    await page.fill('input[placeholder*="12th Board"]', 'CBSE');
    await page.fill('input[placeholder*="12th Year"]', '2020');
    await page.fill('input[placeholder*="12th %"]', '92%');

    // Next to Step 3
    await page.click('button:has-text("Next Step")');
    await expect(page.locator('text=Add Key Skills & Tools')).toBeVisible();
    await page.click('button:has-text("+ Python")');
    await page.click('button:has-text("+ SQL")');
    await page.click('button:has-text("+ Git & GitHub")');

    // Next to Step 4
    await page.click('button:has-text("Next Step")');
    await expect(page.locator('text=Project Title')).toBeVisible();
    await expect(page.locator('label:has-text("Show Key Projects in Boxed Cards") input[type="checkbox"]')).toBeChecked();
    await page.fill('input[placeholder*="Student Attendance"]', 'Real-Time Air Quality Monitoring System');
    await page.fill('input[placeholder*="Python, Django"]', 'Python, Apache Spark, PostgreSQL, Docker');
    await page.fill('input[placeholder*="Reduced manual attendance"]', 'Processed 10k+ sensor events per minute with 99.2% uptime');

    // Next to Step 5 (Internships, Certifications & Achievements)
    await page.click('button:has-text("Next Step")');
    await expect(page.locator('text=Internships / Industrial Training')).toBeVisible();
    await page.fill('input[placeholder*="Company / Org"]', 'None');
    await page.fill('input[placeholder*="AWS Cloud Certified"]', 'AWS Cloud Practitioner');
    await page.fill('input[placeholder*="Smart India Hackathon"]', 'Smart India Hackathon Finalist');

    // Generate Resume
    await page.click('button:has-text("Generate 1-Page ATS Resume")');

    // Studio View Loaded
    await expect(page.locator('text=Aarav Patel')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Junior Data Engineer', { exact: true })).toBeVisible();
    await expect(page.getByText('COEP Technological University', { exact: true })).toBeVisible();

    // Verify ZERO fake companies exist on canvas & new fresher details appear cleanly
    const canvasText = await page.locator('#resume-document').innerText();
    expect(canvasText).not.toContain('Innovation Systems');
    expect(canvasText).not.toContain('Premier University');
    expect(canvasText).not.toContain('None');
    expect(canvasText.toLowerCase()).toContain('aarav patel');
    expect(canvasText).toContain('Python');
    expect(canvasText).toContain('Class XII');
    expect(canvasText).toContain('MCA (Master of Computer Applications)');
    expect(canvasText).toContain('AWS Cloud Practitioner');
    expect(canvasText).toContain('Smart India Hackathon Finalist');

    // Toggle Key Projects With Box -> Without Box in Templates & Styles -> Colors & Cards tab
    await page.click('button:has-text("Templates & Styles")');
    await page.click('button:has-text("Colors & Cards")');
    const boxToggle = page.locator('label:has-text("Key Projects in Boxed Cards") input[type="checkbox"]');
    await expect(boxToggle).toBeChecked();
    await boxToggle.uncheck();
    await expect(page.locator('#resume-document .border-l-2')).toBeVisible();
  });

  test('75 ATS Templates Catalog, Categorization & Tile View Switching', async ({ page }) => {
    // Launch fresh studio
    await page.click('button:has-text("2. Build Fresh with AI")');
    await page.click('button:has-text("Blank Canvas & Chat")');

    // Switch to Design & Templates Tab
    await page.click('button:has-text("Templates (230)")');
    
    // Verify Category Dropdown has 230 Templates
    const catSelect = page.locator('select[aria-label="Template Category"]');
    await expect(catSelect).toBeVisible();
    await expect(catSelect).toContainText('All Templates (230)');

    // 1. Select Classic Ivy League
    await page.selectOption('select[aria-label="Template Category"]', 'ivy');
    await page.click('button:has-text("Classic Ivy League")');
    await expect(page.locator('#resume-document')).toHaveClass(/font-serif/);

    // 2. Filter by Tech & Engineering Category
    await page.selectOption('select[aria-label="Template Category"]', 'tech');
    await expect(page.locator('text=Silicon Valley Standard')).toBeVisible();
    await expect(page.locator('text=Full Stack Architect')).toBeVisible();
    await expect(page.locator('text=DevSecOps & Cloud Pro')).toBeVisible();

    // Select Silicon Valley Standard
    await page.click('button:has-text("Silicon Valley Standard")');
    await expect(page.locator('#resume-document')).toBeVisible();

    // 3. Test Search Bar for "McKinsey"
    await page.selectOption('select[aria-label="Template Category"]', 'all');
    await page.fill('input[placeholder*="Search 230 templates"]', 'McKinsey');
    await expect(page.locator('text=McKinsey Strategy Consultant')).toBeVisible();
    await page.click('button:has-text("McKinsey Strategy Consultant")');
    await expect(page.locator('#resume-document')).toBeVisible();

    // Clear Search
    await page.fill('input[placeholder*="Search 230 templates"]', '');
    await page.selectOption('select[aria-label="Template Category"]', 'all');

    // 4. Select Modern Two-Column Pro
    await page.selectOption('select[aria-label="Template Category"]', 'two-column');
    await page.click('button:has-text("Modern Two-Column Pro")');
    await expect(page.locator('#resume-document')).toBeVisible();

    // 5. Select One Page Powerhouse (Compact Category)
    await page.selectOption('select[aria-label="Template Category"]', 'compact');
    await expect(page.locator('text=One Page Powerhouse')).toBeVisible();
    await page.click('button:has-text("One Page Powerhouse")');
    await expect(page.locator('#resume-document')).toBeVisible();
  });

  test('Persona 3: Target JD Tailoring & ATS Score Display', async ({ page }) => {
    await page.click('button:has-text("3. Tailor to JD")');
    await expect(page.locator('text=Start with a blank canvas and paste JD directly')).toHaveCount(0);

    // Step 1: Paste Target JD
    await page.fill(
      'textarea[placeholder*="Paste the Job Description"]',
      'Looking for a Software Engineer skilled in Python, SQL, React, Docker, AWS, and System Design.'
    );

    // Step 2: Upload Existing CV
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/e2e_test_candidate.txt');

    // Should open Studio with Tailor to JD tab active & Current Match % + Plan visible
    await expect(page.locator('text=Current CV vs JD Match')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Optimization Plan:')).toBeVisible();
    await expect(page.locator('text=Target Job Description (JD)')).toBeVisible();
    await expect(page.locator('button:has-text("Tailor Resume for 95%+ ATS Match")')).toBeVisible();
  });

  test('Header Blinking ATS Score Checker & 6-Pillar Audit Modal', async ({ page }) => {
    const atsBtn = page.locator('header button:has-text("Check Your CV ATS Score")');
    await expect(atsBtn).toBeVisible();
    await atsBtn.click();

    await expect(page.locator('text=AI ATS Score & Audit')).toBeVisible();
    const modalFileInput = page.locator('div.fixed input[type="file"]');
    await modalFileInput.setInputFiles('tests/fixtures/e2e_test_candidate.txt');

    await expect(page.locator('text=/Grade [A-D][+]?/')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Parseability, Dates & Length')).toBeVisible();
    await expect(page.locator('text=Impact & Quantified Metrics')).toBeVisible();
    await expect(page.locator('text=Skills Depth & Bullet Proof')).toBeVisible();
    await expect(page.locator('button:has-text("Open in Studio & Fix with AI")')).toBeVisible();
  });

  test('Universal Custom Sections: Key Achievements renders across templates', async ({ page }) => {
    const cvWithAchievements = [
      'Priya Nair',
      'Senior Product Analyst',
      'priya.nair@example.com | +91 9876501234 | Bengaluru, India',
      '',
      'SUMMARY',
      'Product analyst with 5 years of experience in fintech growth.',
      '',
      'EXPERIENCE',
      'Lead Analyst — FinScale Labs (2022 - Present)',
      '- Improved onboarding conversion by 18% through funnel instrumentation.',
      '',
      'KEY ACHIEVEMENTS',
      '- Winner of National FinTech Hackathon 2024 among 400 teams.',
      '- Awarded Star Performer of the Year 2023 at FinScale Labs.',
      '',
      'SKILLS',
      'SQL, Python, Amplitude, A/B Testing',
    ].join('\n');

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'priya_achievements_cv.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from(cvWithAchievements, 'utf-8'),
    });

    await expect(page.locator('text=Priya Nair')).toBeVisible({ timeout: 10000 });
    const canvasText = await page.locator('#resume-document').innerText();
    expect(canvasText.toUpperCase()).toContain('KEY ACHIEVEMENTS');
    expect(canvasText).toContain('Winner of National FinTech Hackathon 2024');
    expect(canvasText).toContain('Awarded Star Performer of the Year 2023');

    // Switch to Classic Ivy template and verify Key Achievements still renders
    await page.click('button:has-text("Templates")');
    await page.click('button:has-text("Classic Ivy")');
    const ivyText = await page.locator('#resume-document').innerText();
    expect(ivyText.toUpperCase()).toContain('KEY ACHIEVEMENTS');
    expect(ivyText).toContain('Winner of National FinTech Hackathon 2024');
  });

  test('Direct Manual Editor: Edit Project Tech Stack & Header with Zero AI Tokens', async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/e2e_test_candidate.txt');
    await expect(page.locator('text=E2E Test Candidate')).toBeVisible({ timeout: 10000 });

    // Open Edit tab
    await page.click('button:has-text("Edit")');
    await expect(page.locator('text=Instant Edit')).toBeVisible();

    // Update Target Role / Title directly
    const roleInput = page.locator('input[placeholder="e.g. Software Engineer"]');
    await roleInput.fill('Staff Systems Architect');
    await roleInput.blur();

    // Add a Project and edit its Tech Stack directly
    await page.click('button:has-text("Add Project")');
    const techInput = page.locator('input[placeholder*="React, Node.js, PostgreSQL"]').first();
    await techInput.fill('TypeScript, Docker, Kubernetes');
    await techInput.blur();

    const canvasText = await page.locator('#resume-document').innerText();
    expect(canvasText).toContain('Staff Systems Architect');
    expect(canvasText).toContain('TypeScript, Docker, Kubernetes');
  });

  test('Tailor to JD: Ignores Company About/Young Fluff & Shows What Was Understood', async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/e2e_test_candidate.txt');
    await expect(page.locator('text=E2E Test Candidate')).toBeVisible({ timeout: 10000 });

    await page.click('button:has-text("Tailor to JD")');
    const jdTextarea = page.locator('textarea[placeholder*="Paste Job Description (JD) requirements"]');
    await jdTextarea.fill([
      'Job Summary:',
      'Founded in 2016 by Gaurav Jalan, mPokket was born from a simple yet powerful realisation.',
      'At mPokket, we exist to remove the financial friction that stalls potential. Rated 4.6 on Glassdoor and 4.5 on AmbitionBox.',
      'Senior Frontend Engineer',
      'Responsibilities:',
      '- Build scalable web apps using React, TypeScript, and REST API.',
      '- Deploy services with Docker and CI/CD.',
    ].join('\n'));

    await expect(page.locator('text=What We Understood From JD')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('p:has-text("Target Role:")')).toContainText('Senior Frontend Engineer');
    await expect(page.locator('p:has-text("Target Role:")')).not.toContainText('Job Summary');
    const understoodCard = page.locator('div:has(> div > span:has-text("What We Understood From JD"))').first();
    await expect(understoodCard).not.toContainText('Founded in 2016');
    await expect(page.locator('button:has-text("+ React")')).toBeVisible();
    await expect(page.locator('button:has-text("+ TypeScript")')).toBeVisible();
    await expect(page.locator('button:has-text("+ 4.6")')).toHaveCount(0);
    await expect(page.locator('button:has-text("+ 4.5")')).toHaveCount(0);
    await expect(page.locator('button:has-text("+ Young")')).toHaveCount(0);
    await expect(page.locator('button:has-text("+ About")')).toHaveCount(0);
    await expect(page.locator('button:has-text("+ Benefits")')).toHaveCount(0);
  });

  test('Photo Modern Templates (35) & Optional Profile Photo Upload/Toggle', async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/e2e_test_candidate.txt');
    await expect(page.locator('text=E2E Test Candidate')).toBeVisible({ timeout: 10000 });

    // Verify 230 total templates & Photo Modern (55) category + Show More pagination
    await expect(page.locator('button:has-text("Templates (230)")')).toBeVisible();
    await page.click('button:has-text("Templates (230)")');
    await expect(page.locator('button:has-text("Show More Templates")')).toBeVisible();
    await page.selectOption('select[aria-label="Template Category"]', 'photo-modern');
    await page.click('button:has-text("Executive Portrait Navy")');

    // Without photo uploaded, no empty image slot should appear
    await expect(page.locator('#resume-document img[alt="E2E Test Candidate"]')).toHaveCount(0);

    // Upload an optional 1x1 PNG photo in Edit tab
    await page.click('button:has-text("Edit")');
    const tinyPngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const photoInput = page.locator('input[type="file"][accept="image/*"]');
    await photoInput.setInputFiles({
      name: 'avatar.png',
      mimeType: 'image/png',
      buffer: Buffer.from(tinyPngBase64, 'base64'),
    });

    await expect(page.locator('#resume-document img[alt="E2E Test Candidate"]')).toBeVisible({ timeout: 5000 });

    // Toggle Hide Photo -> image disappears cleanly
    await page.click('button[title="Hide Photo"]');
    await expect(page.locator('#resume-document img[alt="E2E Test Candidate"]')).toHaveCount(0);
  });

  test('Mobile Studio UX: Edit & AI vs A4 Preview Switcher & Auto-Fit Zoom on Phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/e2e_test_candidate.txt');
    await expect(page.locator('button:has-text("Edit & AI")')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('button:has-text("A4 Preview")')).toBeVisible();

    // Switch to A4 Preview on phone -> Resume canvas becomes visible cleanly
    await page.click('button:has-text("A4 Preview")');
    await expect(page.locator('#resume-document')).toBeVisible();
    await expect(page.locator('#resume-document')).toContainText('E2E Test Candidate');
  });

  test('DPDP Compliance: First-Visit Notice (EN/HI), Consent Ledger & Deep-Link Privacy Center', async ({ page }) => {
    await expect(page.locator('text=Your Privacy & Data Control (DPDP Act 2023)')).toBeVisible();
    await page.click('button:has-text("हिंदी")');
    await expect(page.locator('text=आपकी गोपनीयता और डेटा नियंत्रण (DPDP Act 2023)')).toBeVisible();

    // Acknowledge DPDP notice -> banner closes & consent event is recorded (AI remains active)
    await page.click('button:has-text("समझ गया, आगे बढ़ें")');
    await expect(page.locator('text=आपकी गोपनीयता और डेटा नियंत्रण')).toHaveCount(0);

    const eventsRaw = await page.evaluate(() => localStorage.getItem('resuframe_consent_events_v1'));
    expect(eventsRaw).toContain('"action":"granted"');

    // Deep-link ?legal=privacy opens Privacy & Rights modal directly
    await page.goto('/?legal=privacy');
    await expect(page.locator('text=Download My Data (JSON)')).toBeVisible();
    await expect(page.locator('text=Erase My Data')).toBeVisible();
  });

  test('Start From Where You Left: Web Auto-Save Draft Restores After Reload & Clears on New Resume', async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/e2e_test_candidate.txt');
    await expect(page.locator('#resume-document')).toContainText('E2E Test Candidate', { timeout: 10000 });

    // Verify draft is persisted in localStorage
    const savedDraft = await page.evaluate(() => localStorage.getItem('resuframe_web_draft_v1'));
    expect(savedDraft).toContain('E2E Test Candidate');

    // Reload page -> Studio should reopen automatically with candidate name preserved
    await page.reload();
    await expect(page.locator('#resume-document')).toContainText('E2E Test Candidate', { timeout: 10000 });

    // Click Start New -> Draft clears and returns to landing
    await page.click('button:has-text("New")');
    const clearedDraft = await page.evaluate(() => localStorage.getItem('resuframe_web_draft_v1'));
    expect(clearedDraft).toBeNull();
  });

});
