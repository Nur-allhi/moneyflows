import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'fs';
import { seedJourney } from './helpers/behavioral';

interface ExportedPdf {
  filename: string;
  text: string;
}

async function openGroup(page: Page, phone: boolean) {
  await page.goto('/groups');
  await page.getByText('Family Accounts').first().click();
  if (phone) {
    await page.getByRole('button', { name: 'Ledger', exact: true }).click();
    await expect(page.getByText('Family Accounts').first()).toBeVisible({ timeout: 20000 });
  } else {
    await page.getByRole('button', { name: /View Ledger/i }).click();
    await expect(page.getByRole('heading', { name: 'Family Accounts' })).toBeVisible({ timeout: 20000 });
  }
}

/** Taps the ledger's PDF button, sets the picker, and reads the saved file. */
async function exportPdf(page: Page, preset?: string, start?: string, end?: string): Promise<ExportedPdf> {
  await page.getByRole('button', { name: 'Download PDF' }).first().click();
  await expect(page.getByTestId('export-range-sheet')).toBeVisible();
  if (preset) await page.getByTestId(`export-range-preset-${preset}`).click();
  if (start) await page.getByTestId('export-range-custom-start').locator('input').fill(start);
  if (end) await page.getByTestId('export-range-custom-end').locator('input').fill(end);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('export-range-footer').getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const path = await download.path();
  expect(path).not.toBeNull();
  return { filename: download.suggestedFilename(), text: readFileSync(path!, 'latin1') };
}

test.describe('ledger export period picker (T-185)', () => {
  test.beforeEach(async ({ page }) => {
    await seedJourney(page);
  });

  test('All time stays the default and keeps its filename', async ({ page }) => {
    await openGroup(page, false);
    const pdf = await exportPdf(page);
    expect(pdf.filename).toBe('Family_Accounts_ledger.pdf');
    expect(pdf.text.slice(0, 5)).toBe('%PDF-');
    expect(pdf.text).toContain('Salary January');
    expect(pdf.text).toContain('Salary February');
  });

  test('Custom range narrows the PDF and dates the filename', async ({ page }) => {
    await openGroup(page, false);
    const pdf = await exportPdf(page, 'custom', '2026-02-01', '2026-02-28');
    expect(pdf.filename).toBe('Family_Accounts_ledger_2026-02-01_to_2026-02-28.pdf');
    expect(pdf.text).toContain('Salary February');
    expect(pdf.text).not.toContain('Salary January');
  });

  test('the footer buttons are centred with space below them (BUG-79)', async ({ page }) => {
    await openGroup(page, false);
    await page.getByRole('button', { name: 'Download PDF' }).first().click();
    const footer = page.getByTestId('export-range-footer');
    await expect(footer).toBeVisible();

    const [footerBox, dialogBox, cancelBox, downloadBox] = await Promise.all([
      footer.boundingBox(),
      page.getByRole('dialog', { name: 'Export period' }).boundingBox(),
      footer.getByRole('button', { name: 'Cancel' }).boundingBox(),
      footer.getByRole('button', { name: 'Download PDF' }).boundingBox(),
    ]);
    expect(footerBox && dialogBox && cancelBox && downloadBox).toBeTruthy();

    // The button pair is centred inside the dialog (within 2px).
    const pairCentre = (cancelBox!.x + downloadBox!.x + downloadBox!.width) / 2;
    expect(Math.abs(pairCentre - (dialogBox!.x + dialogBox!.width / 2))).toBeLessThanOrEqual(2);

    // There is visible space between the buttons and the dialog's bottom edge.
    expect(dialogBox!.y + dialogBox!.height - (footerBox!.y + footerBox!.height)).toBeGreaterThanOrEqual(8);
  });

  test('an inverted custom range blocks download until corrected', async ({ page }) => {
    await openGroup(page, false);
    await page.getByRole('button', { name: 'Download PDF' }).first().click();
    await page.getByTestId('export-range-preset-custom').click();
    await page.getByTestId('export-range-custom-start').locator('input').fill('2026-02-28');
    await page.getByTestId('export-range-custom-end').locator('input').fill('2026-02-01');
    await expect(page.getByRole('alert')).toContainText('end date must be on or after');
    await expect(page.getByTestId('export-range-footer').getByRole('button', { name: 'Download PDF' })).toBeDisabled();
    await page.getByTestId('export-range-custom-start').locator('input').fill('2026-02-01');
    await expect(page.getByTestId('export-range-footer').getByRole('button', { name: 'Download PDF' })).toBeEnabled();
  });

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('bottom sheet picker downloads a ranged PDF without overflow', async ({ page }) => {
      await openGroup(page, true);
      const pdf = await exportPdf(page, 'custom', '2026-01-01', '2026-01-31');
      expect(pdf.filename).toBe('Family_Accounts_ledger_2026-01-01_to_2026-01-31.pdf');
      expect(pdf.text).toContain('Salary January');
      expect(pdf.text).not.toContain('Salary February');
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  });
});
