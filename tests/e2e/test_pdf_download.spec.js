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
  await page.click('button:has-text("2. Build Fresh CV")');
  await page.click('button:has-text("Blank Canvas & Chat")');

  // Wait for canvas to be visible
  await expect(page.locator('#resume-document')).toBeVisible();

  // Click Download to open Exact Download Preview Modal
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Exact A4 Preview' })).toBeVisible({ timeout: 10000 });
  await expect(page.locator('img[alt="Resume Page 1"]')).toBeVisible({ timeout: 15000 });

  // Verify Coupon Code input accepts typing and applies discount (Pro Pass first for LAUNCH50)
  await page.locator('button:has-text("Pro Pass")').click();
  const couponInput = page.locator('input[placeholder*="Enter code"]');
  await couponInput.fill('launch50');
  await expect(couponInput).toHaveValue('launch50');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByText('✓ LAUNCH50 applied')).toBeVisible({ timeout: 5000 });

  // Test Font Size (-) control, wait for 180ms debounce + preview regeneration to finish, then Confirm & Download PDF
  await page.locator('button[title="Decrease font size (1%)"]').click();
  await page.waitForTimeout(350);
  const confirmBtn = page.locator('button:has-text("Confirm & Download PDF")');
  await expect(confirmBtn).toBeEnabled({ timeout: 15000 });

  const downloadPromise = page.waitForEvent('download', { timeout: 25000 }).catch(err => {
    console.log('Download event timeout/error:', err.message);
    return null;
  });
  await confirmBtn.click();

  const download = await downloadPromise;
  expect(download).not.toBeNull();
  const downloadedPath = await download.path();
  const stats = fs.statSync(downloadedPath);
  console.log('DOWNLOAD RESULT:', await download.suggestedFilename(), 'SIZE_BYTES:', stats.size);
  expect(stats.size).toBeGreaterThan(1000);
  expect(stats.size).toBeLessThan(2 * 1024 * 1024);
  console.log('ALL ERRORS CAPTURED:', errors);
});
