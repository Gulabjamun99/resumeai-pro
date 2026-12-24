import { test, expect } from '@playwright/test';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/user/.gemini/antigravity/brain/7f983588-9ebf-41c2-b2b9-9bca0b3397b4/scratch';

test('DPDP Notice, Equal Consent, Real Contact & Fresher Unlimited Items (Desktop)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto('/');

  // 1. Equal Allow Optional AI / Continue Without AI buttons
  const allowBtn = page.getByRole('button', { name: 'Allow Optional AI' });
  const declineBtn = page.getByRole('button', { name: 'Continue Without AI' });
  await expect(allowBtn).toBeVisible();
  await expect(declineBtn).toBeVisible();

  // Clicking Privacy & Data Rights must NOT auto-accept consent
  await page.getByRole('button', { name: 'Privacy & Data Rights' }).click();
  const modal = page.locator('div.fixed.inset-0.z-50').first();
  await expect(modal.locator('text=ResuFrame Trust, Privacy & Grievance Center')).toBeVisible();
  await expect(modal.locator('text=enjoylifeauw@gmail.com').first()).toBeVisible();
  await modal.getByRole('button', { name: 'Terms & Conditions' }).click();
  await expect(modal.locator('text=Gharmantra App').first()).toBeVisible();
  await expect(modal.locator('text=Ranchi, Jharkhand, India').first()).toBeVisible();

  // Ensure zero literal {{...}} placeholders anywhere in modal
  const modalText = await modal.innerText();
  expect(modalText).not.toMatch(/\{\{[A-Z0-9_]+\}\}/);

  // Confirm consent was NOT auto-granted
  const stateAfterPolicy = await page.evaluate(() => JSON.parse(localStorage.getItem('resuframe_consent_state_v1') || '{}'));
  expect(stateAfterPolicy.ai_processing).not.toBe(true);

  // Reload cleanly so modal is closed & click Continue Without AI
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue Without AI' }).click();
  const stateAfterDecline = await page.evaluate(() => JSON.parse(localStorage.getItem('resuframe_consent_state_v1') || '{}'));
  expect(stateAfterDecline.ai_processing).toBe(false);
  expect(stateAfterDecline.ai_decision_recorded).toBe(true);

  // 2. Fresher Wizard: verify >2 degrees, >3 projects, >2 internships allowed
  await page.click('button:has-text("2. Build Fresh CV")');
  await page.click('button:has-text("Launch 1-Page Fresher Wizard")');

  // Step 1 -> Step 2 (Education)
  await page.locator('input[placeholder*="Rahul Sharma"]').fill('Arjun Mehta');
  await page.locator('input[placeholder*="Associate Software Engineer"]').fill('Software Engineer');
  await page.getByRole('button', { name: 'Next Step' }).click();
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: 'Add Degree / Diploma' }).click();
  }
  await expect(page.locator('text=Additional Degree / PG / Diploma #5')).toBeVisible();

  // Step 3 (Skills) -> Step 4 (Projects)
  await page.getByRole('button', { name: 'Next Step' }).click();
  await page.getByRole('button', { name: 'Next Step' }).click();
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: 'Add Project' }).click();
  }
  await expect(page.locator('text=Project #5')).toBeVisible();

  // Step 5 (Internships)
  await page.getByRole('button', { name: 'Next Step' }).click();
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Add Internship' }).click();
  }
  await expect(page.locator('text=Internship / Training #4')).toBeVisible();
});

test('Mobile 390x844: Tailor JD Upload, 1-Tap Template Preview, 794px A4 & Hero Download Drawer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Allow Optional AI' }).click();

  // Launch Studio via Blank Canvas with realistic multi-project CV or Fresher Wizard
  await page.click('button:has-text("2. Build Fresh CV")');
  await page.click('button:has-text("Blank Canvas & Chat")');

  // Verify Tailor to JD has Upload CV card right inside Studio
  await page.getByRole('button', { name: /Tailor to JD/i }).click();
  await expect(page.getByRole('button', { name: /Upload CV|Replace CV/i })).toBeVisible();

  // Verify AI Chat Just-in-Time prompt when AI denied
  await page.evaluate(() => {
    localStorage.setItem('resuframe_consent_state_v1', JSON.stringify({ ai_processing: false, ai_decision_recorded: true, under_18_safe_mode: false }));
  });
  await page.getByRole('button', { name: /AI Assistant/i }).click();
  await page.locator('input[placeholder*="Ask in any language"]').fill('Add Python to skills');
  await page.locator('form button[type="submit"]').click();
  await expect(page.locator('text=Is feature ke liye temporary AI processing allow karein')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Allow AI & Continue' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Edit Manually' })).toBeVisible();

  // Templates tab: click a template -> instant mobile bar appears -> 1-tap A4 View
  await page.locator('div.md\\:hidden button:has-text("Templates")').click();
  await page.locator('aside button').filter({ hasText: 'STD' }).first().click();
  const appliedBarBtn = page.locator('aside button:has-text("View A4 Preview")');
  await expect(appliedBarBtn).toBeVisible();
  await appliedBarBtn.click();

  // A4 Preview width MUST be 794px (NOT 340px!)
  await expect(page.locator('#resume-document')).toBeVisible();
  const docWidth = await page.locator('#resume-document').evaluate((el) => el.offsetWidth);
  console.log('MOBILE #resume-document offsetWidth:', docWidth);
  expect(docWidth).toBeGreaterThanOrEqual(790);
  expect(docWidth).toBeLessThanOrEqual(825);

  // Switch back to Editor and tap Export directly -> must still render 1-2 pages cleanly!
  await page.locator('div.md\\:hidden button:has-text("AI / Edit")').click();
  await page.locator('div.md\\:hidden button:has-text("Export")').click();
  await expect(page.getByRole('heading', { name: 'Exact A4 Preview' })).toBeVisible({ timeout: 10000 });
  await expect(page.locator('img[alt="Resume Page 1"]')).toBeVisible({ timeout: 15000 });

  const pageCount = await page.locator('img[alt^="Resume Page "]').count();
  console.log('MOBILE DOWNLOAD PREVIEW PAGE COUNT:', pageCount);
  expect(pageCount).toBe(1);

  // Verify A4 preview gets huge hero height on mobile (>= 550px of 844px viewport)
  const previewAreaBox = await page.locator('img[alt="Resume Page 1"]').locator('xpath=ancestor::div[contains(@class,"overflow-auto")]').boundingBox();
  console.log('MOBILE STEP 1 PREVIEW AREA HEIGHT:', previewAreaBox?.height);
  expect(previewAreaBox?.height || 0).toBeGreaterThan(550);

  // Test Floating Zoom (+) pill works cleanly
  const zoomPill = page.locator('div.rounded-full.bg-slate-900\\/90');
  await zoomPill.getByRole('button', { name: 'Zoom in preview' }).click();
  await expect(zoomPill.locator('text=125%')).toBeVisible();
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'mobile_step1_preview_zoom.png'), fullPage: false });
  await zoomPill.getByRole('button', { name: 'Fit', exact: true }).click();
  await expect(zoomPill.locator('text=100%')).toBeVisible();

  // Open Adjust Layout sheet -> ALL controls visible simultaneously (zero sideways scrolling!)
  await page.getByRole('button', { name: /Adjust Layout/i }).click();
  const adjustSheet = page.locator('div.space-y-2\\.5').filter({ hasText: 'Adjust Layout' }).first();
  await expect(adjustSheet.locator('text=Font Size')).toBeVisible();
  await expect(adjustSheet.locator('text=Line Gap')).toBeVisible();
  await expect(adjustSheet.locator('text=Side Margin')).toBeVisible();
  await expect(adjustSheet.getByRole('button', { name: 'Tight' })).toBeVisible();
  await expect(adjustSheet.getByRole('button', { name: 'Reset' })).toBeVisible();
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'mobile_step1_adjust.png'), fullPage: false });
  await adjustSheet.getByRole('button', { name: 'Done' }).click();

  // Tap Step 1 Primary CTA -> Dedicated Full-Screen Step 2 Checkout
  const nextCta = page.getByRole('button', { name: /Next: Choose Pass & Pay/i });
  await expect(nextCta).toBeVisible();
  await expect(nextCta).toContainText('STD');
  await expect(nextCta).toContainText('₹59');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'mobile_step1_preview.png'), fullPage: false });
  await nextCta.click();

  // Step 2: ALL Pass cards, Coupon, Final Payable, PDF & Word buttons MUST be visible on screen!
  await expect(page.locator('text=Choose Pass & Pay (2/2)')).toBeVisible();
  await expect(page.locator('text=Choose Download Pass')).toBeVisible();
  await expect(page.getByRole('button', { name: /Standard Pass/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Pro Pass/i })).toBeVisible();

  // Apply LAUNCH49 on Pro Pass (₹89 - ₹49 = ₹40) -> verify ₹40 on BOTH PDF & Word buttons + Remove visible!
  await page.getByRole('button', { name: /Pro Pass/i }).click();
  await page.getByRole('button', { name: /Tap: LAUNCH49/i }).click();
  await expect(page.getByText('✓ LAUNCH49 applied (-₹49)')).toBeVisible({ timeout: 5000 });
  await expect(page.getByRole('button', { name: 'Remove', exact: true }).first()).toBeVisible();

  const pdfPayBtn = page.getByRole('button', { name: /Confirm & Download PDF \(₹40\)/i });
  const docxPayBtn = page.getByRole('button', { name: /Download Word \(\.docx\) \(₹40\)/i });
  await expect(pdfPayBtn).toBeVisible();
  await expect(docxPayBtn).toBeVisible();

  // Confirm both sticky buttons are inside 844px viewport bounds (zero cutoff!)
  const pdfBox = await pdfPayBtn.boundingBox();
  const docxBox = await docxPayBtn.boundingBox();
  expect((pdfBox?.y || 9999) + (pdfBox?.height || 0)).toBeLessThanOrEqual(844);
  expect((docxBox?.y || 9999) + (docxBox?.height || 0)).toBeLessThanOrEqual(844);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'mobile_step2_checkout_40.png'), fullPage: false });

  // Verify desktop split layout remains crisp & intact
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForTimeout(250);
  await expect(page.locator('img[alt="Resume Page 1"]')).toBeVisible();
  await expect(pdfPayBtn).toBeVisible();
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'desktop_download_modal.png'), fullPage: false });
});
