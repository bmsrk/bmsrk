import { test, expect } from '@playwright/test';
import { openApp, view } from './helpers';

test.describe('Navigation, Deep Linking & Keyboard Shortcuts', () => {
  test('should land on Executive Summary with no blocking popup and no pricing', async ({
    page,
  }) => {
    await openApp(page);

    const ui = view(page);
    await expect(ui.getByRole('heading', { name: /Core Competencies/ })).toBeVisible();
    await expect(ui.getByRole('link', { name: /Get in Touch/ })).toBeVisible();
    await expect(ui.getByRole('heading', { name: 'Featured Case Studies' })).toHaveCount(0);

    // Pricing and the old Hire Me tab are gone
    await expect(page.getByText('Hire Me')).toHaveCount(0);
    await expect(page.getByText(/\$\d+/)).toHaveCount(0);
  });

  test('should support URL hash deep linking across tabs', async ({ page }) => {
    await openApp(page, '#experience');
    await expect(
      view(page).getByRole('heading', { name: 'Professional Experience', exact: true })
    ).toBeVisible();

    await page.goto('./#printable');
    await expect(page.getByText('ATS-Optimized Format:')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Download PDF' })).toBeVisible();
  });

  test('should focus search with / and Ctrl+K', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'The desktop search bar is not shown on mobile');

    await openApp(page);

    const search = page.getByRole('textbox', {
      name: 'Search skills, experience, and qualifications',
    });
    await page.keyboard.press('/');
    await expect(search).toBeFocused();

    await search.fill('Dataverse');
    await expect(page.getByText(/Top Results for/)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByText(/Top Results for/)).toBeHidden();

    // Ctrl+K focuses the search from anywhere
    await page.getByRole('heading', { level: 1 }).click();
    await expect(search).not.toBeFocused();
    await page.keyboard.press('Control+k');
    await expect(search).toBeFocused();
  });
});
