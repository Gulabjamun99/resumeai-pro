import { test, expect } from '@playwright/test';
import fs from 'fs';

test('Debug PDF Download and Capture Console Errors', async ({ page }) => {
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('BROWSER ERROR:', msg.text());
      errors.push(msg.text());
    }
  });

  page.on('pageerror', exception => {
    console.log('PAGE EXCEPTION:', exception.message);
    errors.push(exception.message);
  });

  await page.goto('/');
  await page.click('button:has-text("2. Build Fresh with AI")');
  await page.click('button:has-text("Blank Canvas & Chat")');

  // Wait for canvas to be visible
  await expect(page.locator('#resume-document')).toBeVisible();

  // Listen for download event
  const downloadPromise = page.waitForEvent('download', { timeout: 15000 }).catch(err => {
    console.log('Download event timeout/error:', err.message);
    return null;
  });

  // Click Download PDF to open Exact Download Preview Modal
  await page.click('button:has-text("Download PDF")');
  await expect(page.locator('text=Exact Download Preview (A4)')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('text=Before You Download Checklist:')).toBeVisible();
  await expect(page.locator('img[alt="Resume Page 1"]')).toBeVisible({ timeout: 15000 });

  // Test Font Size (-) & Compact Margins controls before paying
  await page.locator('button[title="Decrease font size (1%)"]').click();
  await page.locator('button:has-text("Compact")').last().click();

  // Verify Restore Pass button is visible, then unlock 48h Pass with RESUFREE & verify Pass Code
  await expect(page.locator('button:has-text("Already Paid? Restore Pass")')).toBeVisible();
  await page.locator('input[placeholder*="RESUFREE"]').fill('RESUFREE');
  await page.click('button:has-text("Unlock Free (RESUFREE)")');
  await expect(page.locator('text=Code: RF-')).toBeVisible({ timeout: 5000 });
  await expect(page.locator('text=Inv: RF-INV-')).toBeVisible({ timeout: 5000 });
  await expect(page.locator('button:has-text("Confirm & Download PDF")')).toBeVisible({ timeout: 5000 });
  await page.waitForTimeout(400);
  await page.click('button:has-text("Confirm & Download PDF")');

  const download = await downloadPromise;
  expect(download).not.toBeNull();
  const downloadedPath = await download.path();
  const stats = fs.statSync(downloadedPath);
  console.log('DOWNLOAD RESULT:', await download.suggestedFilename(), 'SIZE_BYTES:', stats.size);
  expect(stats.size).toBeGreaterThan(1000);
  expect(stats.size).toBeLessThan(2 * 1024 * 1024);
  console.log('ALL ERRORS CAPTURED:', errors);
});
