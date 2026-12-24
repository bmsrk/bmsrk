import { test, expect } from '@playwright/test';
import { openApp, screenshot, view } from './helpers';

test.describe('Qualifications Tab', () => {
  test('should display education, languages, and previously held certifications', async (
    { page },
    testInfo
  ) => {
    await openApp(page, '#qualifications');

    const ui = view(page);
    await expect(ui.getByRole('heading', { name: 'Qualifications & Credentials' })).toBeVisible();

    await expect(ui.getByRole('heading', { name: 'Education', exact: true })).toBeVisible();
    await expect(
      ui.getByText('Bachelor of Business Administration', { exact: true })
    ).toBeVisible();

    // Certifications are listed as previously held, never as current
    await expect(
      ui.getByRole('heading', { name: 'Microsoft Certifications (previously held)' })
    ).toBeVisible();
    await expect(
      ui.getByText('Previously held (not currently renewed)', { exact: true })
    ).toBeVisible();
    await expect(ui.getByText('Microsoft Certified Trainer', { exact: true })).toBeVisible();

    await expect(ui.getByRole('heading', { name: 'Languages', exact: true })).toBeVisible();
    await expect(ui.getByText('Portuguese', { exact: true })).toBeVisible();

    await screenshot(page, testInfo, '10-qualifications.png');
  });
});
