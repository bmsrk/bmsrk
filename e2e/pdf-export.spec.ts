import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { openApp, view } from './helpers';

/** Resolves once the resume download starts and checks the file is a real text PDF. */
const expectTextPdfDownload = async (download: import('@playwright/test').Download) => {
  expect(download.suggestedFilename()).toBe('Bruno_Maciel_Servulo_Resume.pdf');

  const filePath = await download.path();
  if (!filePath) {
    throw new Error('The download has no local file');
  }
  const bytes = await readFile(filePath);
  const content = bytes.toString('latin1');

  expect(content.startsWith('%PDF')).toBe(true);
  // jsPDF references the standard Helvetica font when it writes real text; an
  // image-based PDF would not.
  expect(content).toContain('Helvetica');
};

test.describe('Resume PDF Export', () => {
  test('should download a text PDF without leaving the current tab', async ({ page }) => {
    await openApp(page);

    // Desktop shows "Export PDF" in the command bar; mobile shows the "PDF" quick action.
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 20_000 }),
      page.getByRole('button', { name: /^(Export PDF|PDF)$/ }).click(),
    ]);
    await expectTextPdfDownload(download);

    await expect(view(page).getByRole('heading', { name: /Core Competencies/ })).toBeVisible();
  });

  test('should download a text PDF from the printable tab', async ({ page }) => {
    await openApp(page, '#printable');
    await expect(page.getByText('ATS-Optimized Format:')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Selected Projects' })).toHaveCount(0);

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 20_000 }),
      page.getByRole('button', { name: 'Download PDF' }).click(),
    ]);
    await expectTextPdfDownload(download);
  });
});
