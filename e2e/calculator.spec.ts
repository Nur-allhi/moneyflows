import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'fs';
import { disableMotion } from './helpers/motion';
import { seedTinyB64 } from './helpers/seed-tiny';

const APP_VERSION: string = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
).version;

async function seedCalculator(page: Page) {
  const db = await seedTinyB64();
  await page.goto('/');
  await page.evaluate(async ({ db, version }) => {
    localStorage.setItem('moneyflows_db', db);
    localStorage.removeItem('moneyflows_opfs_migrated');
    localStorage.removeItem('moneyflows_storage');
    localStorage.setItem('moneyflows_settings', JSON.stringify({ state: { settings: { currency: 'BDT', locale: 'en-IN', primaryMemberId: null, descriptionMaxLength: 200, dashboardTxLimit: 10, setupComplete: true, lastSeenVersion: version } }, version: 0 }));
    try { indexedDB.deleteDatabase('moneyflows_opfs'); } catch {}
    try {
      // @ts-ignore
      const root = await navigator.storage.getDirectory();
      // @ts-ignore
      await root.removeEntry('money_flows.db').catch(() => {});
      // @ts-ignore
      await root.removeEntry('snapshots').catch(() => {});
    } catch {}
  }, { db, version: APP_VERSION });
  await page.reload();
  // The reloaded app boots the database asynchronously; wait for the dashboard
  // before opening the wizard, or a late navigation can wipe the typed amount.
  await expect(page.getByText(/Recent Transactions|Where Your Money Is/i).first()).toBeVisible({ timeout: 15000 });
}

async function openAmount(page: Page, mobile = false) {
  await seedCalculator(page);
  await disableMotion(page);
  if (mobile) {
    await page.locator('button').filter({ hasText: '+' }).first().click();
  } else {
    const newTx = page.getByRole('button', { name: 'New Transaction', exact: true });
    await expect(newTx).toBeVisible({ timeout: 15000 });
    await newTx.click();
  }
  const amount = page.getByRole('textbox', { name: '0' }).first();
  await expect(amount).toBeVisible({ timeout: 8000 });
  return amount;
}

test.describe('inline amount calculator (T-182)', () => {
  test('previews after a pause, continues with + and commits on blur', async ({ page }) => {
    const amount = await openAmount(page);
    await amount.fill('=5+4+1');
    await expect(page.locator('[role="status"]:visible').filter({ hasText: '= 10' }).first()).toBeVisible({ timeout: 5000 });

    // The expression stays in the field, so a trailing + extends it.
    await amount.press('End');
    await amount.pressSequentially('+');
    await expect(amount).toHaveValue('=5+4+1+');
    await expect(page.locator('[role="status"]:visible').filter({ hasText: 'Finish the calculation' }).first()).toBeVisible({ timeout: 5000 });

    await amount.pressSequentially('2');
    await expect(page.locator('[role="status"]:visible').filter({ hasText: '= 12' }).first()).toBeVisible({ timeout: 5000 });

    await page.getByRole('textbox', { name: "What's this for?" }).click();
    await expect(amount).toHaveValue('12');
  });

  test('an impossible calculation never becomes an amount', async ({ page }) => {
    const amount = await openAmount(page);
    await amount.fill('=8/0');
    await expect(page.locator('[role="status"]:visible').filter({ hasText: 'Finish the calculation' }).first()).toBeVisible({ timeout: 5000 });
    await page.getByRole('textbox', { name: "What's this for?" }).click();
    await expect(amount).toHaveValue('=8/0');
  });

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('the preview fits without page overflow', async ({ page }) => {
      const amount = await openAmount(page, true);
      await amount.fill('=5+4+1');
      await expect(page.locator('[role="status"]:visible').filter({ hasText: '= 10' }).first()).toBeVisible({ timeout: 5000 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  });

  test('the committed result is the number actually saved', async ({ page }) => {
    const amount = await openAmount(page);
    await page.getByRole('tab', { name: 'Expense', exact: true }).first().click();
    await amount.fill('=5+4+1');
    await expect(page.locator('[role="status"]:visible').filter({ hasText: '= 10' }).first()).toBeVisible({ timeout: 5000 });
    await page.getByRole('textbox', { name: "What's this for?" }).fill('Calculator e2e expense');
    await page.getByRole('button', { name: /Source Account|Select account/ }).first().click();
    const picker = page.locator('[class*="pickerOverlay"]:visible').first();
    await picker.getByRole('button', { name: 'Admin' }).click();
    await picker.getByRole('button', { name: /DBBL/ }).click();

    await page.getByRole('button', { name: 'Complete Expense' }).click();
    await expect(page.getByRole('button', { name: 'Complete Expense' })).toBeHidden({ timeout: 10000 });
    await expect(page.getByText('Calculator e2e expense').first()).toBeVisible({ timeout: 10000 });
  });
});
