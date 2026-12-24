import { expect, Locator, Page, TestInfo } from '@playwright/test';

/**
 * Opens the app, optionally on a tab, and waits until it is ready for input.
 *
 * Besides the first paint, it waits two frames: the global keyboard listeners
 * (shortcuts, Konami code) are attached in effects that run right after it.
 */
export const openApp = async (page: Page, hash = ''): Promise<void> => {
  await page.goto(`./${hash}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Bruno Maciel Servulo' })).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0)));
      })
  );
  // Screenshots should show the profile picture, or its initials once it has failed
  await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete));
};

/**
 * Saves one of the screenshots shown in the README. Both test projects would
 * write the same file names, so only the desktop project saves them.
 */
export const screenshot = async (
  page: Page,
  testInfo: TestInfo,
  name: string,
  fullPage = true
): Promise<void> => {
  if (testInfo.project.name === 'mobile') return;
  await page.screenshot({ path: `screenshots/${name}`, fullPage });
};

/**
 * Scope for the interactive tabs. The ATS resume that Ctrl+P prints is in the
 * DOM as well (hidden), so text locators must be scoped to avoid matching it.
 */
export const view = (page: Page): Locator => page.locator('div.print\\:hidden');

/** Clippy's window title; the Help page mentions the same words in a longer sentence. */
export const clippyWindow = (page: Page): Locator =>
  page.getByText('Office Assistant', { exact: true });

/** Waits until the tour finished typing the current step, so that its button is enabled. */
export const tourSettled = async (page: Page): Promise<void> => {
  await expect(page.getByRole('button', { name: /^(Next step|Finish tour)$/ })).toBeEnabled({
    timeout: 10_000,
  });
};

/** Waits for the tour's typing animation and moves to the next step. */
export const tourNext = async (page: Page): Promise<void> => {
  await tourSettled(page);
  await page.getByRole('button', { name: 'Next step' }).click();
};

export const KONAMI_CODE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];
