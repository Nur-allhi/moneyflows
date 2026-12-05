import { test, expect, type Page } from '@playwright/test';
import { openWizard, seedJourney } from './helpers/behavioral';

/** T-184 batch B: BUG-68 focus trap, BUG-75 targets, BUG-76 contrast, BUG-77 reduced motion. */
async function expectFocusTrapped(page: Page) {
  const inside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
  expect(inside).toBe(true);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    const stillInside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    expect(stillInside, `focus escaped the dialog on Tab ${i + 1}`).toBe(true);
  }
}

test.describe('accessibility batch B (T-184)', () => {
  test('wizard keeps keyboard focus inside the dialog', async ({ page }) => {
    await seedJourney(page);
    await openWizard(page);
    await expectFocusTrapped(page);
  });

  test('shared Modal keeps keyboard focus inside', async ({ page }) => {
    await seedJourney(page);
    await page.getByTestId('notification-bell').click();
    const dialog = page.getByRole('dialog', { name: 'Backup alerts' });
    await expect(dialog).toBeVisible();
    await expectFocusTrapped(page);
  });

  test('phone header and wizard controls are at least 44x44', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await seedJourney(page);
    const headerButtons = page.locator('header button:visible');
    const count = await headerButtons.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const box = await headerButtons.nth(i).boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
    // On phones the dashboard action is the FAB, not the labelled desktop button.
    await page.locator('button').filter({ hasText: '+' }).first().click();
    await expect(page.getByRole('textbox', { name: '0' }).first()).toBeVisible();
    const close = page.getByRole('button', { name: 'Close' }).first();
    const closeBox = await close.boundingBox();
    expect(closeBox?.width).toBeGreaterThanOrEqual(44);
    expect(closeBox?.height).toBeGreaterThanOrEqual(44);
  });

  test('reduced motion disables component animations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await seedJourney(page);
    await openWizard(page);
    const longest = await page.evaluate(() => {
      let worst = 0;
      for (const el of document.querySelectorAll('body *')) {
        const style = getComputedStyle(el);
        if (style.animationName !== 'none') worst = Math.max(worst, parseFloat(style.animationDuration) || 0);
      }
      return worst;
    });
    expect(longest).toBeLessThan(0.001);
  });

  test('accent text tokens clear 4.5:1 in every accent', async ({ page }) => {
    await page.goto('/');
    const failures = await page.evaluate(() => {
      const ctx = document.createElement('canvas').getContext('2d')!;
      const rgb = (value: string) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillStyle = value;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2]];
      };
      const lum = (c: number[]) => {
        const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
      };
      const ratio = (a: string, b: string) => {
        const x = lum(rgb(a)), y = lum(rgb(b));
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      };
      const bad: string[] = [];
      document.documentElement.setAttribute('data-theme', 'light');
      for (const accent of ['violet', 'blue', 'teal', 'gold', 'coral', 'pink']) {
        document.documentElement.setAttribute('data-accent', accent);
        const s = getComputedStyle(document.documentElement);
        const primary = s.getPropertyValue('--color-primary').trim();
        const on = ratio(s.getPropertyValue('--color-text-on-primary').trim(), primary);
        const asText = ratio(s.getPropertyValue('--color-accent-text').trim(), s.getPropertyValue('--color-bg').trim());
        if (on < 4.5) bad.push(`${accent}: on-primary ${on.toFixed(2)}`);
        if (asText < 4.5) bad.push(`${accent}: accent-text ${asText.toFixed(2)}`);
      }
      return bad;
    });
    expect(failures).toEqual([]);
  });

  test('dashboard month labels use the high-contrast text token', async ({ page }) => {
    // The day/month tile is the phone representation of the transaction date.
    await page.setViewportSize({ width: 390, height: 844 });
    await seedJourney(page);
    const month = page.locator('[class*="txMonth"]:visible').first();
    const day = page.locator('[class*="txDay"]:visible').first();
    await expect(month).toBeVisible();
    const monthColor = await month.evaluate((el) => getComputedStyle(el).color);
    const dayColor = await day.evaluate((el) => getComputedStyle(el).color);
    expect(monthColor).toBe(dayColor);
  });
});
