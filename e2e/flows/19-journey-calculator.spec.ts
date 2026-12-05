import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { accountBalances, chooseAccount, formatMoney, moneyLoose, openWizard, seedJourney } from '../helpers/behavioral';

/** T-183 journey 1: an inline calculation must survive all the way to the PDF. */
test.describe('19 behavioral journey — calculator to ledger and PDF', () => {
  test('=5+4+1 saves as 10, moves the balance and exports', async ({ page }) => {
    // A full journey with a cold seed and a PDF download needs more than the suite's 15s.
    test.setTimeout(60_000);
    await seedJourney(page);

    const amount = await openWizard(page);
    await page.getByRole('tab', { name: 'Expense', exact: true }).first().click();
    await amount.fill('=5+4+1');
    await expect(page.locator('[role="status"]:visible').filter({ hasText: '= 10' }).first()).toBeVisible({ timeout: 5000 });
    await page.getByRole('textbox', { name: "What's this for?" }).fill('flow calc expense');
    await chooseAccount(page, 'Source Account', 'Admin', /DBBL/);

    await page.getByRole('button', { name: 'Complete Expense' }).click();
    await expect(page.getByRole('button', { name: 'Complete Expense' })).toBeHidden({ timeout: 10000 });
    await expect(page.getByText('Flow calc expense').first()).toBeVisible({ timeout: 10000 });

    await page.goto('/member');
    await page.getByRole('button', { name: /Admin/ }).first().click();
    await expect(page.getByText('Net Balance').first()).toBeVisible();
    await page.locator('[class*="accountsDropdownHeader"]').click();
    const grid = page.locator('[class*="accountsGrid"]');
    await grid.getByRole('button', { name: /DBBL/ }).first().click();

    const row = page.locator('[data-tx-id]').filter({ hasText: 'Flow calc expense' });
    await expect(row).toBeVisible({ timeout: 10000 });
    await expect(row).toContainText(moneyLoose(10));
    await expect(page.locator('body')).toContainText(formatMoney(69_990));
    expect(await accountBalances(page)).toMatchObject({ DBBL: formatMoney(69_990) });

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF' }).first().click();
    // T-185: confirm the picker's default All time range.
    await page.getByTestId('export-range-footer').getByRole('button', { name: 'Download PDF' }).click();
    const pdf = await downloadPromise;
    expect(pdf.suggestedFilename()).toMatch(/\.pdf$/i);
    const file = await pdf.path();
    if (file) expect(readFileSync(file).subarray(0, 5).toString()).toBe('%PDF-');
  });
});
