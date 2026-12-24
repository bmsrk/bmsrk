import { test, expect } from '@playwright/test';
import { openApp, screenshot, view } from './helpers';

test.describe('Experience Tab', () => {
  test('should display experience timeline and employment badges', async ({ page }, testInfo) => {
    await openApp(page, '#experience');

    const ui = view(page);
    await expect(
      ui.getByRole('heading', { name: 'Professional Experience', exact: true })
    ).toBeVisible();
    await expect(ui.getByText(/Chronological track record .* \(10 roles\)/)).toBeVisible();
    await expect(ui.getByText('fivemonkey devs', { exact: true })).toBeVisible();
    await expect(ui.getByText('Independent Contractor', { exact: true })).toBeVisible();

    // A remote role shows its location as plain text, without a map link
    await expect(ui.getByText('Remote', { exact: true })).toBeVisible();
    await expect(ui.getByRole('link', { name: /Remote/ })).toHaveCount(0);

    await screenshot(page, testInfo, '08-experience.png');
  });

  test('should support Expand All and Collapse All controls', async ({ page }, testInfo) => {
    await openApp(page, '#experience');

    const ui = view(page);
    // The oldest role starts collapsed
    await expect(ui.getByRole('button', { name: 'Expand Consultant at AlfaPeople' })).toBeVisible();

    await ui.getByRole('button', { name: 'Expand All' }).click();
    await expect(
      ui.getByRole('button', { name: 'Collapse Consultant at AlfaPeople' })
    ).toBeVisible();
    await expect(ui.getByText('Rescued 15 at-risk CRM projects', { exact: false })).toBeVisible();
    await screenshot(page, testInfo, '09-experience-expanded.png');

    await ui.getByRole('button', { name: 'Collapse All' }).click();
    await expect(ui.getByRole('button', { name: 'Expand Consultant at AlfaPeople' })).toBeVisible();
  });
});
