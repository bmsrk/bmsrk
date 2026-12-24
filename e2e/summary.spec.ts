import { test, expect } from '@playwright/test';
import { clippyWindow, openApp, screenshot, view } from './helpers';

test.describe('Summary Tab', () => {
  test('should display executive summary, core competencies, and no pricing', async (
    { page },
    testInfo
  ) => {
    await openApp(page);

    const ui = view(page);
    for (const title of ['Profile Overview', 'Direct Contact']) {
      await expect(ui.getByRole('heading', { name: title })).toBeVisible();
    }
    await expect(ui.getByRole('heading', { name: /Core Competencies/ })).toBeVisible();
    await expect(ui.getByRole('heading', { name: 'Featured Case Studies' })).toHaveCount(0);

    // Hands-on developer positioning, stated in full under the name
    await expect(page.getByText(/Dynamics 365 CE Specialist Developer \|/).first()).toBeVisible();
    await expect(ui.getByRole('link', { name: 'Get in Touch' })).toBeVisible();
    await expect(ui.getByRole('button', { name: 'ATS PDF', exact: true })).toBeVisible();
    await expect(ui.getByRole('button', { name: 'Experience', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Case Studies', exact: true })).toHaveCount(0);

    // Pricing and the old Hire Me tab are gone
    await expect(page.getByText('Hire Me')).toHaveCount(0);
    await expect(page.getByText(/\$\d+/)).toHaveCount(0);

    await screenshot(page, testInfo, '01-summary-desktop.png');
  });

  test('should show compact quick actions on mobile', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'Mobile layout only');

    await openApp(page);

    await expect(view(page).getByRole('heading', { name: /Core Competencies/ })).toBeVisible();

    // The command bar gives way to Contact, Copy Email and PDF buttons
    await expect(page.getByRole('button', { name: 'Contact' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'PDF', exact: true })).toBeVisible();

    await screenshot(page, testInfo, '01-summary-mobile.png');
  });

  test('should trigger Clippy when clicking core competency', async ({ page }, testInfo) => {
    await openApp(page);

    await view(page)
      .getByRole('button', {
        name: 'Learn more about Dynamics 365 CE: Plugins, Custom APIs & JavaScript',
      })
      .click();

    await expect(clippyWindow(page)).toBeVisible();
    await screenshot(page, testInfo, '02-clippy-competency.png', false);
  });
});
