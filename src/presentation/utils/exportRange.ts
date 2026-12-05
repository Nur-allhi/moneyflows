/**
 * Shared period logic for ledger PDF exports (T-185). Calendar presets mirror
 * the member report's ReportFilterSheet vocabulary; the loan ledger keeps its
 * own date filter and is deliberately not wired to this module.
 */
export type ExportPreset = 'all' | 'month' | 'last3' | 'year' | 'custom';

export interface ExportRange {
  /** Inclusive YYYY-MM-DD. Omitted means open-ended. */
  start?: string;
  /** Inclusive YYYY-MM-DD. Omitted means open-ended. */
  end?: string;
  label: string;
  /** False only for an inverted custom range — the picker then blocks download. */
  valid: boolean;
}

export const EXPORT_PRESETS: { key: ExportPreset; label: string }[] = [
  { key: 'all', label: 'All time' },
  { key: 'month', label: 'This month' },
  { key: 'last3', label: 'Last 3 months' },
  { key: 'year', label: 'This year' },
  { key: 'custom', label: 'Custom' },
];

function localISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function resolveExportRange(
  preset: ExportPreset,
  customStart: string,
  customEnd: string,
  now: Date = new Date(),
): ExportRange {
  const today = localISO(now);
  if (preset === 'month') {
    return { start: `${today.slice(0, 7)}-01`, end: today, label: 'This month', valid: true };
  }
  if (preset === 'last3') {
    const first = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    return { start: localISO(first), end: today, label: 'Last 3 months', valid: true };
  }
  if (preset === 'year') {
    return { start: `${now.getFullYear()}-01-01`, end: today, label: 'This year', valid: true };
  }
  if (preset === 'custom') {
    const start = customStart.trim();
    const end = customEnd.trim();
    return {
      ...(start ? { start } : {}),
      ...(end ? { end } : {}),
      label: start || end ? `${start || '…'} – ${end || '…'}` : 'Custom range',
      valid: !start || !end || start <= end,
    };
  }
  return { label: 'All time', valid: true };
}

/** Dates are stored as YYYY-MM-DD, so a lexical comparison is chronological. */
export function inExportRange(date: string, range: ExportRange): boolean {
  const day = date.slice(0, 10);
  return (!range.start || day >= range.start) && (!range.end || day <= range.end);
}

/** Keeps exports distinguishable without changing the All time filename. */
export function exportRangeSuffix(range: ExportRange): string {
  if (!range.start && !range.end) return '';
  return `_${range.start ?? '...'}_to_${range.end ?? '...'}`;
}
