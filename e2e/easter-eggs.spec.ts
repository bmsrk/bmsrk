import { test, expect } from '@playwright/test';
import { KONAMI_CODE, clippyWindow, openApp, screenshot, view } from './helpers';

test.describe('Easter Eggs, Shortcuts & Achievements', () => {
  test('should summon Clippy when clicking profile avatar', async ({ page }, testInfo) => {
    await openApp(page);

    await page.getByRole('button', { name: 'Open Clippy assistant' }).click();
    await expect(clippyWindow(page)).toBeVisible();
    await screenshot(page, testInfo, '18-clippy-profile.png', false);

    await page.keyboard.press('Escape');
    await expect(clippyWindow(page)).toBeHidden();
  });

  test('should trigger Konami code easter egg', async ({ page }, testInfo) => {
    await openApp(page);

    for (const key of KONAMI_CODE) {
      await page.keyboard.press(key);
    }

    await expect(page.locator('body')).toHaveClass(/foil-effect/);

    const notification = page.getByRole('button', { name: /Achievement unlocked: Classic Gamer/ });
    await expect(notification).toBeVisible();
    await screenshot(page, testInfo, '21-achievement-notification.png', false);

    await notification.click();
    await expect(notification).toBeHidden();
    await screenshot(page, testInfo, '19-konami-code.png', false);
  });

  test('should open Help with ? shortcut and display live Achievements Gallery', async (
    { page },
    testInfo
  ) => {
    test.skip(testInfo.project.name === 'mobile', 'Needs a physical keyboard');

    await openApp(page);
    await page.keyboard.press('?');

    const ui = view(page);
    await expect(ui.getByRole('heading', { name: 'Help & Tips' })).toBeVisible();

    const gallery = ui.getByRole('heading', { name: /Achievements Gallery \(0\/9 unlocked\)/ });
    await expect(gallery).toBeVisible();
    for (const name of ['Explorer', 'Classic Gamer', 'Tourist']) {
      await expect(ui.getByRole('heading', { name, exact: true })).toBeVisible();
    }

    await gallery.scrollIntoViewIfNeeded();
    await screenshot(page, testInfo, '20-achievements.png', false);
  });
});
