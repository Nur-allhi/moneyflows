import { test, expect } from '@playwright/test';
import { chooseAccount, formatMoney, openDetailBySearch, openWizard, seedJourney } from '../helpers/behavioral';

const TITLE = 'Flow lifecycle expense';

/** T-183 journey 2: edit and delete must reverse the money, restore must re-apply it. */
test.describe('20 behavioral journey — edit, delete, restore', () => {
  test('a changed amount is what the ledger keeps across reloads', async ({ page }) => {
    test.setTimeout(90_000);
    await seedJourney(page);

    const amount = await openWizard(page);
    await page.getByRole('tab', { name: 'Expense', exact: true }).first().click();
    await amount.fill('1000');
    await page.getByRole('textbox', { name: "What's this for?" }).fill(TITLE.toLowerCase());
    await chooseAccount(page, 'Source Account', 'Admin', /DBBL/);
    await page.getByRole('button', { name: 'Complete Expense' }).click();
    await expect(page.getByRole('button', { name: 'Complete Expense' })).toBeHidden({ timeout: 10000 });
    await expect(page.getByText(TITLE).first()).toBeVisible({ timeout: 10000 });
    await page.reload();
    await expect(page.locator('body')).toContainText(formatMoney(69_000));

    let dialog = await openDetailBySearch(page, TITLE);
    await dialog.getByRole('button', { name: 'Edit' }).click();
    const edit = page.getByRole('dialog', { name: 'Edit Transaction' });
    await expect(edit).toBeVisible();
    await edit.getByRole('textbox', { name: '0' }).first().fill('1500');
    await edit.getByRole('button', { name: 'Save' }).click();
    await expect(edit).toBeHidden({ timeout: 10000 });
    await page.reload();
    await expect(page.locator('body')).toContainText(formatMoney(68_500));

    dialog = await openDetailBySearch(page, TITLE);
    await dialog.getByRole('button', { name: 'Delete' }).click();
    const confirm = page.getByRole('dialog', { name: 'Delete Transaction' });
    await expect(confirm).toBeVisible();
    await confirm.getByRole('button', { name: 'Delete' }).click();
    await expect(confirm).toBeHidden({ timeout: 10000 });
    await page.reload();
    await expect(page.getByText(TITLE)).toHaveCount(0);
    await expect(page.locator('body')).toContainText(formatMoney(70_000));

    await page.goto('/recycle');
    await page.getByRole('button', { name: /^Transactions/ }).click();
    const deleted = page.locator('[class*="listBody"] > div').filter({ hasText: TITLE });
    await expect(deleted).toHaveCount(1);
    await deleted.getByRole('button', { name: 'Restore' }).click();
    await expect(deleted).toHaveCount(0);
    // Restore reloads the current route (still /recycle), so go home to read the data.
    await page.goto('/');
    await expect(page.getByText(/Recent Transactions/i).first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(TITLE).first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('body')).toContainText(formatMoney(68_500));
  });
});
