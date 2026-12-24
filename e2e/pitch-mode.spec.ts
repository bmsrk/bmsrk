import { test, expect } from '@playwright/test';
import { openApp, screenshot, tourNext, tourSettled, view } from './helpers';

test.describe('Guided Tour (Recruiter & Client Pitch Mode)', () => {
  test('should launch guided tour from Help page and complete all 4 steps', async (
    { page },
    testInfo
  ) => {
    // Each step types its text character by character, which is slow in a headless browser
    test.setTimeout(60_000);

    await openApp(page, '#help');
    await view(page).getByRole('button', { name: /Start Guided Tour with Clippy/ }).click();

    await expect(page.getByText('Recruiter Tour - Clippy')).toBeVisible();
    await expect(page.getByText('1 of 4')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Executive Summary', exact: true })).toBeVisible();
    await tourSettled(page);
    await screenshot(page, testInfo, '12-pitch-mode-start.png', false);

    await tourNext(page);
    await expect(page.getByText('2 of 4')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Experience & Leadership' })).toBeVisible();
    await tourSettled(page);
    await screenshot(page, testInfo, '13-pitch-mode-step2.png', false);

    await tourNext(page);
    await expect(page.getByText('3 of 4')).toBeVisible();

    await tourNext(page);
    await expect(page.getByText('4 of 4')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ready to Collaborate' })).toBeVisible();
    await expect(page.getByText(/\$\d+/)).toHaveCount(0);
    await tourSettled(page);
    await screenshot(page, testInfo, '15-pitch-mode-final.png', false);

    await page.getByRole('button', { name: 'Finish tour' }).click();
    await expect(page.getByText('Recruiter Tour - Clippy')).toBeHidden();

    // Completing the tour unlocks the Tourist achievement
    await expect(page.getByRole('button', { name: /Achievement unlocked: Tourist/ })).toBeVisible();
  });
});
