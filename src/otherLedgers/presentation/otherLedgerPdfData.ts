import { inExportRange, type ExportRange } from '../../presentation/utils/exportRange';

export interface LedgerEntryLike {
  date: string;
  debit: number;
  credit: number;
  balance: number;
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Rows and running balances for a ranged other-ledger PDF (T-185). The opening
 * balance is the last stored balance before the range start (or the ledger's
 * own starting balance), so a partial-year statement still agrees with the
 * register. Entries are walked oldest→newest regardless of on-screen sort.
 */
export function rangedLedgerBalances<T extends LedgerEntryLike>(
  entries: T[],
  range: ExportRange,
  openingBalance: number,
): { entry: T; balance: number }[] {
  const start = range.start;
  const lastBefore = start ? [...entries].reverse().find((e) => e.date < start) : undefined;
  let running = round2(lastBefore?.balance ?? openingBalance);
  return entries
    .filter((e) => inExportRange(e.date, range))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => {
      running = round2(running - entry.debit + entry.credit);
      return { entry, balance: running };
    });
}
