import { describe, expect, it } from 'vitest';
import { resolveExportRange } from '../../presentation/utils/exportRange';
import { rangedLedgerBalances } from './otherLedgerPdfData';

const entries = [
  { date: '2026-01-01', debit: 0, credit: 100, balance: 100 },
  { date: '2026-01-05', debit: 30, credit: 0, balance: 70 },
  { date: '2026-02-02', debit: 0, credit: 50, balance: 120 },
];

describe('rangedLedgerBalances', () => {
  it('opens a February range at the last January balance', () => {
    const rows = rangedLedgerBalances(entries, resolveExportRange('custom', '2026-02-01', '2026-02-28'), 0);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.entry.date).toBe('2026-02-02');
    expect(rows[0]!.balance).toBe(120);
  });

  it('opens a single-day range at the balance before that day', () => {
    const rows = rangedLedgerBalances(entries, resolveExportRange('custom', '2026-01-05', '2026-01-05'), 0);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.balance).toBe(70);
  });

  it('uses the ledger opening balance when the range starts before every row', () => {
    const rows = rangedLedgerBalances(entries, resolveExportRange('all', '', ''), 0);
    expect(rows.map((r) => r.balance)).toEqual([100, 70, 120]);
  });

  it('walks oldest-first even when the screen sorts newest-first', () => {
    const rows = rangedLedgerBalances([...entries].reverse(), resolveExportRange('all', '', ''), 0);
    expect(rows.map((r) => r.entry.date)).toEqual(['2026-01-01', '2026-01-05', '2026-02-02']);
  });
});
