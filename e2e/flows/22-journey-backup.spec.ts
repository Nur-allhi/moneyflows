import { test, expect } from '@playwright/test';
import { chooseAccount, formatMoney, openWizard, seedJourney } from '../helpers/behavioral';

const TITLE = 'Flow backup expense';

/** T-183 journey 4: an automatic restore point really replaces a later change. */
test.describe('22 behavioral journey — restore point round trip', () => {
  test('restoring the pre-change snapshot removes the expense', async ({ page }) => {
    test.setTimeout(90_000);
    // The seed boot takes an auto-backup. The change below writes the main DB but,
    // inside the snapshot cooldown, does not take another one — so the newest
    // restore point is exactly the pre-change state we want to come back to.
    await seedJourney(page);

    const amount = await openWizard(page);
    await page.getByRole('tab', { name: 'Expense', exact: true }).first().click();
    await amount.fill('2000');
    await page.getByRole('textbox', { name: "What's this for?" }).fill(TITLE.toLowerCase());
    await chooseAccount(page, 'Source Account', 'Admin', /DBBL/);
    await page.getByRole('button', { name: 'Complete Expense' }).click();
    await expect(page.getByRole('button', { name: 'Complete Expense' })).toBeHidden({ timeout: 10000 });
    await expect(page.getByText(TITLE).first()).toBeVisible({ timeout: 10000 });

    // Wait for the coalesced write to reach OPFS before asking to undo it.
    await expect.poll(async () => page.evaluate(async (needle) => {
      // @ts-ignore
      const root = await navigator.storage.getDirectory();
      // @ts-ignore
      const file = await (await root.getFileHandle('money_flows.db')).getFile();
      const bytes = new Uint8Array(await file.arrayBuffer());
      return Array.from(bytes).map((b) => String.fromCharCode(b)).join('').includes(needle);
    }, TITLE)).toBe(true);

    // Navigate inside the SPA: a full page load would boot again and snapshot
    // the changed data, so the "Latest auto-backup" would no longer be older.
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page).toHaveURL(/\/settings/);
    const backup = page.getByRole('button', { name: /Backup & Storage/ });
    if ((await backup.getAttribute('aria-expanded')) !== 'true') await backup.click();
    await expect(page.getByText('Restore Points').first()).toBeVisible();
    const latest = page.locator('[class*="snapshotRow"]').filter({ hasText: 'Latest auto-backup' }).first();
    await expect(latest).toBeVisible();

    let message = '';
    page.once('dialog', async (dialog) => {
      message = dialog.message();
      await dialog.accept();
    });
    // Restore ends in window.location.reload(); wait for it before navigating away.
    const reloaded = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 });
    await latest.getByRole('button', { name: 'Restore' }).click();
    await reloaded;
    expect(message).toMatch(/Replace all current data with the snapshot from/);
    await page.goto('/');
    await expect(page.getByText(/Recent Transactions/i).first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(TITLE)).toHaveCount(0);
    await expect(page.locator('body')).toContainText(formatMoney(70_000));
  });
});
