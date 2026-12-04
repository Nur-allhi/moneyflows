import { test, expect } from '@playwright/test';
import { accountBalances, chooseAccount, formatMoney, moneyLoose, openWizard, seedJourney } from '../helpers/behavioral';

const TITLE = 'Flow transfer five hundred';

/** T-183 journey 3: both sides of a transfer move, the family total does not. */
test.describe('21 behavioral journey — transfer between two accounts', () => {
  test('money leaves DBBL, arrives in Cash, and the net is unchanged', async ({ page }) => {
    test.setTimeout(60_000);
    await seedJourney(page);

    const amount = await openWizard(page);
    await page.getByRole('tab', { name: 'Transfer', exact: true }).first().click();
    await amount.fill('500');
    await page.getByRole('textbox', { name: "What's this for?" }).fill(TITLE.toLowerCase());
    await chooseAccount(page, 'Source Account', 'Admin', /DBBL/);
    await chooseAccount(page, 'Destination Account', 'Admin', /Cash/);
    await page.getByRole('button', { name: 'Complete Transfer' }).click();
    await expect(page.getByRole('button', { name: 'Complete Transfer' })).toBeHidden({ timeout: 10000 });
    await expect(page.getByText(TITLE).first()).toBeVisible({ timeout: 10000 });

    await page.reload();
    const balances = await accountBalances(page);
    expect(balances).toMatchObject({ DBBL: formatMoney(69_500), Cash: formatMoney(-5_500) });
    await expect(page.locator('body')).toContainText(moneyLoose(64_000));

    const grid = page.locator('[class*="accountsGrid"]');
    await grid.getByRole('button', { name: /DBBL/ }).first().click();
    await expect(page.locator('[data-tx-id]').filter({ hasText: TITLE })).toBeVisible({ timeout: 10000 });
    // Choosing an account collapses the dropdown — reopen it for the second ledger.
    await page.locator('[class*="accountsDropdownHeader"]').click();
    await expect(grid).toBeVisible();
    await grid.getByRole('button', { name: /Cash/ }).first().click();
    await expect(page.locator('[data-tx-id]').filter({ hasText: TITLE })).toBeVisible({ timeout: 10000 });
  });
});
