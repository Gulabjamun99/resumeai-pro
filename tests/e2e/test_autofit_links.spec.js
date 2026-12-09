import { test, expect } from '@playwright/test';
import fs from 'fs';

test.describe('Auto-Fit 1/2-Page Engine, Multicolor/Fonts & Vector PDF', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('Auto-Fit toggle, 19 Fonts, Text/Column Colors, and Vector Selectable PDF Download', async ({ page }) => {
    page.on('dialog', async d => {
      console.log('ALERT DIALOG:', d.message());
      await d.dismiss();
    });
    page.on('console', m => {
      if (m.type() === 'error') console.log('PAGE CONSOLE ERROR:', m.text());
    });
    // Upload test CV to enter Interactive Live Studio
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/e2e_test_candidate.txt');

    // Wait for canvas to load
    await expect(page.locator('#resume-document')).toBeVisible({ timeout: 10000 });

    // Verify Strict 1-Page and Max 2-Page buttons exist
    const strict1PageBtn = page.getByRole('button', { name: /Strict 1-Page/i });
    const max2PageBtn = page.getByRole('button', { name: /Max 2-Page/i });
    await expect(strict1PageBtn).toBeVisible();
    await expect(max2PageBtn).toBeVisible();

    await max2PageBtn.click();
    await page.waitForTimeout(200);
    await strict1PageBtn.click();
    await page.waitForTimeout(200);

    // Verify Chat small removal instruction ("usme se Python hataye")
    const chatInput = page.locator('input[placeholder*="Ask in any language"]');
    await chatInput.fill('usme se Python hataye');
    await chatInput.press('Enter');
    await expect(page.locator('#resume-document')).not.toContainText('Python', { timeout: 10000 });

    // Open Templates & Styles tab and verify 19 fonts + Text/Box/Column Colors
    await page.click('button:has-text("Templates (230)")');
    await page.click('button:has-text("Modern Two-Column Pro")');
    await page.click('button:has-text("Colors & Cards")');
    await expect(page.locator('text=Accent & Heading Color')).toBeVisible();
    await expect(page.locator('text=Text Colors (Name & Body)')).toBeVisible();
    await expect(page.locator('text=Column & Box Colors')).toBeVisible();
    await expect(page.locator('button:has-text("Same Color Both")')).toBeVisible();
    await page.click('button:has-text("Fonts (19)")');
    await expect(page.locator('text=Resume Font Style (19)')).toBeVisible();

    // Select Merriweather font
    await page.click('button:has-text("Merriweather")');
    await expect(page.locator('#resume-document')).toHaveClass(/font-serif/);

    // Verify Download PDF opens Exact Download Preview Modal with Font Size (- / +) controls
    await page.getByRole('button', { name: /Download PDF/i }).click();
    await expect(page.locator('text=Exact Download Preview (A4)')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('img[alt="Resume Page 1"]')).toBeVisible({ timeout: 15000 });

    // Adjust font size smaller (-) and Compact margins in Download Preview Modal
    await expect(page.locator('text=Before You Download Checklist:')).toBeVisible();
    await page.locator('button[title="Decrease font size (1%)"]').click();
    await page.locator('button:has-text("Compact")').last().click();
    await page.waitForTimeout(400);

    // Unlock 48h Pass with RESUFREE coupon & verify Confirm & Download PDF
    await page.locator('input[placeholder*="RESUFREE"]').fill('RESUFREE');
    await page.getByRole('button', { name: /Unlock Free \(RESUFREE\)/i }).click();
    await expect(page.getByRole('button', { name: /Confirm & Download PDF/i })).toBeVisible({ timeout: 5000 });

    // Click Confirm & Download PDF and verify selectable ATS text + details
    const downloadPromise = page.waitForEvent('download', { timeout: 15000 });
    await page.getByRole('button', { name: /Confirm & Download PDF/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/_ATS_Resume\.pdf$/);

    const pdfPath = await download.path();
    const pdfBuffer = fs.readFileSync(pdfPath);
    const pdfRaw = pdfBuffer.toString('latin1');
    expect(pdfRaw).toContain('/Type /Font');
    // Verify complete candidate details are present as selectable text in the PDF
    expect(pdfRaw).toContain('ABC Technologies');
    expect(pdfRaw).toContain('Software Engineer');

    // Close preview modal and verify Word DOCX export
    await page.getByRole('button', { name: /Back to Editor/i }).click();

    // Verify Word DOCX export also downloads cleanly with Two-Column preview layout
    const docxPromise = page.waitForEvent('download', { timeout: 15000 });
    await page.getByRole('button', { name: /Word DOCX/i }).click();
    const docxDownload = await docxPromise;
    expect(docxDownload.suggestedFilename()).toMatch(/_ATS_Resume\.docx$/);
    const docxPath = await docxDownload.path();
    const docxBuffer = fs.readFileSync(docxPath);
    expect(docxBuffer.length).toBeGreaterThan(2000);
    expect(docxBuffer.slice(0, 2).toString('ascii')).toBe('PK'); // Valid DOCX ZIP archive header
  });
});
