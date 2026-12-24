import { test, expect } from '@playwright/test';
import { openApp, view } from './helpers';

test.describe('Case Studies Hidden', () => {
  test('should keep case studies off the public site', async ({ page }) => {
    await openApp(page, '#projects');

    const ui = view(page);
    await expect(ui.getByRole('heading', { name: /Core Competencies/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Case Studies', exact: true })).toHaveCount(0);
    await expect(
      ui.getByRole('heading', { name: 'Selected Case Studies & Enterprise Impact' })
    ).toHaveCount(0);
    await expect(ui.getByRole('heading', { name: 'Featured Case Studies' })).toHaveCount(0);
  });
});
