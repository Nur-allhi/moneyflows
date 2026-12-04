import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'fs';
import { disableMotion } from './motion';
import { seedTinyB64 } from './seed-tiny';

/** Shared setup for the four full-journey behavioral specs (T-183). */
const APP_VERSION: string = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
).version;

type SeedFlags = Parameters<typeof seedTinyB64>;

export const formatMoney = (n: number) => `${new Intl.NumberFormat('en-IN').format(n)} BDT`;

/** Table/detail cells split the number and the currency into adjacent elements. */
export function moneyLoose(n: number): RegExp {
  const digits = new Intl.NumberFormat('en-IN').format(n).replace(/[^\d,]/g, (c) => `\\${c}`);
  return new RegExp(`${digits}\\s*BDT`);
}

/** Clean, deterministic DB per journey; wait out the async boot before acting. */
export async function seedJourney(page: Page, flags: SeedFlags = []) {
  const db = await seedTinyB64(...flags);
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
  await expect(page.getByText(/Recent Transactions|Where Your Money Is/i).first()).toBeVisible({ timeout: 15000 });
  await disableMotion(page);
}

/** The dashboard action is "New Transaction"; the FAB is "New transaction" — be exact. */
export async function openWizard(page: Page) {
  await page.getByRole('button', { name: 'New Transaction', exact: true }).click();
  const amount = page.getByRole('textbox', { name: '0' }).first();
  await expect(amount).toBeVisible();
  return amount;
}

/** Pick from the two-level member → account overlay, scoped to its field label. */
export async function chooseAccount(page: Page, label: string, member: string, account: RegExp) {
  const field = page.locator(`[class*="fieldGroup"]:visible:has(> [class*="fieldLabel"]:text-is("${label}"))`).first();
  await field.getByRole('button').first().click();
  const picker = page.locator('[class*="pickerOverlay"]:visible').first();
  await expect(picker).toBeVisible();
  await picker.getByRole('button', { name: member }).first().click();
  await picker.getByRole('button', { name: account }).first().click();
  await expect(picker).toBeHidden();
}

/** Global search is the reliable way to open a detail for a newly saved row. */
export async function openDetailBySearch(page: Page, title: string) {
  const search = page.getByPlaceholder('Search anything...').last();
  await expect(search).toBeVisible();
  await search.fill(title);
  const option = page.getByRole('option', { name: new RegExp(title) }).first();
  await expect(option).toBeVisible();
  await search.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Transaction Details' });
  await expect(dialog).toBeVisible();
  return dialog;
}

/** AccountCard text is "Name / Type / <amount> BDT / Available Balance". */
export async function accountBalances(page: Page): Promise<Record<string, string>> {
  await page.goto('/member');
  await page.getByRole('button', { name: /Admin/ }).first().click();
  await expect(page.getByText('Net Balance').first()).toBeVisible();
  await page.locator('[class*="accountsDropdownHeader"]').click();
  const grid = page.locator('[class*="accountsGrid"]');
  await expect(grid).toBeVisible();
  const rows = await grid.locator(':scope > div').evaluateAll((els) =>
    els.map((el) => (el as HTMLElement).innerText.split('\n').map((line) => line.trim()).filter(Boolean)),
  );
  return Object.fromEntries(rows.map((lines) => [lines[0], lines.find((line) => line.endsWith('BDT')) ?? '']));
}
