import { test, expect } from '@playwright/test';
import { openWizard, seedJourney } from './helpers/behavioral';

/** T-184 batch A: keyboard and label basics for BUG-66/67/69/70/71/72/73/74. */
test.describe('accessibility basics (T-184)', () => {
  test('wizard is a named dialog and Escape dismisses it', async ({ page }) => {
    await seedJourney(page);
    await openWizard(page);
    const dialog = page.getByRole('dialog', { name: 'New Transaction' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden({ timeout: 5000 });
  });

  test('Enter activates a tab instead of submitting the form', async ({ page }) => {
    await seedJourney(page);
    await openWizard(page);
    const expense = page.getByRole('tab', { name: 'Expense', exact: true }).first();
    await expense.focus();
    await page.keyboard.press('Enter');
    await expect(expense).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('dialog', { name: 'New Transaction' })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Transfer', exact: true }).first()).toHaveAttribute('aria-selected', 'true');
  });

  test('wizard fields and picker controls have real accessible names', async ({ page }) => {
    await seedJourney(page);
    await openWizard(page);
    await expect(page.getByRole('textbox', { name: 'Description' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Date' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Choose date' }).first()).toBeVisible();
    await page.getByRole('button', { name: /Source Account|Select account/ }).first().click();
    await expect(page.getByRole('button', { name: 'Close' }).first()).toBeVisible();
  });

  test('ledger rows open details from the keyboard', async ({ page }) => {
    await seedJourney(page);
    await page.goto('/member');
    await page.getByRole('button', { name: /Admin/ }).first().click();
    const row = page.locator('[data-tx-id]').first();
    await expect(row).toBeVisible();
    await row.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Transaction Details' })).toBeVisible();
  });

  test('disclosures respond to Space and report their state', async ({ page }) => {
    await seedJourney(page);
    await page.goto('/member');
    await page.getByRole('button', { name: /Admin/ }).first().click();
    const header = page.locator('[class*="accountsDropdownHeader"]');
    await expect(header).toHaveAttribute('aria-expanded', 'false');
    await header.focus();
    await page.keyboard.press('Space');
    await expect(header).toHaveAttribute('aria-expanded', 'true');
  });

  test('settings fields are named and the primary member picker is a dialog', async ({ page }) => {
    await seedJourney(page);
    await page.goto('/settings');
    const preferences = page.getByRole('button', { name: /Preferences/ });
    if ((await preferences.getAttribute('aria-expanded')) !== 'true') await preferences.click();
    await expect(page.getByRole('spinbutton', { name: 'Description Max Length' })).toBeVisible();
    await expect(page.getByRole('spinbutton', { name: 'Dashboard Transaction Limit' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Currency' })).toBeVisible();
    const trigger = page.getByRole('button', { name: 'Primary member', exact: true });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    const picker = page.getByRole('dialog', { name: 'Primary member' });
    await expect(picker).toHaveAttribute('aria-modal', 'true');
    await page.keyboard.press('Escape');
    await expect(picker).toBeHidden();
  });

  test('search is announced as a combobox and tabs report pressed state', async ({ page }) => {
    await seedJourney(page);
    await expect(page.getByRole('combobox', { name: /Search anything/ })).toBeVisible();
    await page.goto('/recycle');
    await expect(page.getByRole('button', { name: /^All Items/ })).toHaveAttribute('aria-pressed', 'true');
  });

  test('phone filter pills report pressed state', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await seedJourney(page);
    await page.goto('/member');
    await page.getByRole('button', { name: /Admin/ }).first().click();
    await expect(page.getByRole('button', { name: 'All', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
});
