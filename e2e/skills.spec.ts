import { test, expect } from '@playwright/test';
import { clippyWindow, openApp, screenshot, view } from './helpers';

// Categories follow the order of the data source
const CATEGORIES = [
  'Architecture',
  'Development',
  'ALM & CI/CD',
  'Azure & API Integration',
  'Performance & Troubleshooting',
  'Technical Leadership',
];

test.describe('Skills Tab', () => {
  test('should display categorized skills grid', async ({ page }, testInfo) => {
    await openApp(page, '#skills');

    const ui = view(page);
    await expect(ui.getByRole('heading', { name: 'Core Technical Skills' })).toBeVisible();

    for (const category of CATEGORIES) {
      await expect(ui.getByRole('heading', { name: category, exact: true })).toBeVisible();
    }

    await expect(ui.getByTitle(/Featured in \d+ case stud/)).toHaveCount(0);

    await screenshot(page, testInfo, '05-skills.png');
  });

  test('should open Clippy when clicking a skill', async ({ page }, testInfo) => {
    await openApp(page, '#skills');

    await view(page).getByRole('button', { name: /XrmToolBox/ }).click();

    await expect(clippyWindow(page)).toBeVisible();
    await expect(
      page.getByText(/Part of my toolkit since the Dynamics CRM 2011 version/)
    ).toBeVisible();

    await screenshot(page, testInfo, '06-skills-clippy.png', false);
  });

  test('should stay on Skills and open Clippy when a skill is clicked', async ({ page }) => {
    await openApp(page, '#skills');

    await view(page).getByRole('button', { name: /^Azure Functions/ }).click();

    const ui = view(page);
    await expect(ui.getByRole('heading', { name: 'Core Technical Skills' })).toBeVisible();
    await expect(clippyWindow(page)).toBeVisible();
    await expect(
      ui.getByRole('heading', { name: 'Selected Case Studies & Enterprise Impact' })
    ).toHaveCount(0);
  });
});
