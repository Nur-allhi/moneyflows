import { describe, expect, it } from 'vitest';
import { exportRangeSuffix, inExportRange, resolveExportRange } from './exportRange';

const now = new Date(2026, 11, 5); // 5 Dec 2026, local time

describe('resolveExportRange', () => {
  it('leaves All time unbounded', () => {
    expect(resolveExportRange('all', '', '', now)).toEqual({ label: 'All time', valid: true });
  });

  it('uses the first of this month through today', () => {
    expect(resolveExportRange('month', '', '', now)).toEqual({
      start: '2026-12-01', end: '2026-12-05', label: 'This month', valid: true,
    });
  });

  it('covers the current and previous two months, across a year boundary', () => {
    expect(resolveExportRange('last3', '', '', new Date(2026, 0, 9))).toEqual({
      start: '2025-11-01', end: '2026-01-09', label: 'Last 3 months', valid: true,
    });
  });

  it('starts This year on January 1', () => {
    expect(resolveExportRange('year', '', '', now)).toEqual({
      start: '2026-01-01', end: '2026-12-05', label: 'This year', valid: true,
    });
  });

  it('keeps open-ended custom ranges valid', () => {
    expect(resolveExportRange('custom', '2026-06-01', '', now).valid).toBe(true);
    expect(resolveExportRange('custom', '', '2026-06-30', now).valid).toBe(true);
  });

  it('rejects an inverted custom range', () => {
    expect(resolveExportRange('custom', '2026-12-10', '2026-12-01', now).valid).toBe(false);
  });
});

describe('inExportRange', () => {
  const range = resolveExportRange('custom', '2026-12-01', '2026-12-05', now);

  it('is inclusive at both ends and ignores time-of-day', () => {
    expect(inExportRange('2026-12-01T00:00:00.000Z', range)).toBe(true);
    expect(inExportRange('2026-12-05', range)).toBe(true);
    expect(inExportRange('2026-11-30', range)).toBe(false);
    expect(inExportRange('2026-12-06', range)).toBe(false);
  });

  it('accepts everything for All time', () => {
    expect(inExportRange('1999-01-01', resolveExportRange('all', '', '', now))).toBe(true);
  });
});

describe('exportRangeSuffix', () => {
  it('is empty for All time and dated otherwise', () => {
    expect(exportRangeSuffix(resolveExportRange('all', '', '', now))).toBe('');
    expect(exportRangeSuffix(resolveExportRange('month', '', '', now))).toBe('_2026-12-01_to_2026-12-05');
  });
});
