import { useRef, useState, useCallback, useMemo, useLayoutEffect } from 'react';
import { ROW_HEIGHT, DESKTOP_ROW_HEIGHT, OVERSCAN, ANIMATION_DURATION } from '../constants/config';
import { Highlight } from '../utils/highlight';
import { TagChips } from './TagChips';
import styles from './LedgerTable.module.css';

export interface LedgerRow {
  id?: string;
  date: string;
  description: string;
  account?: string;
  debit?: string;
  credit?: string;
  balance?: string;
  currencyLabel?: string;
  type?: 'income' | 'expense' | 'transfer' | 'loan';
  typeLabel?: string;
  /** BUG-58: shown only when the table is given `showMember` (desktop only). */
  member?: string;
  /** T-121: row mirrors a real transaction — shows the ↔ badge. */
  linked?: boolean;
  /** T-178: user-defined tags shown as pills inside the Description cell. */
  tags?: string[];
}

interface LedgerTableProps {
  rows: LedgerRow[];
  className?: string;
  onRowClick?: (row: LedgerRow, index: number) => void;
  desktop?: boolean;
  showBalance?: boolean;
  /** T-180: adds an Account column beside Balance. The group ledger opts in;
   *  every other caller keeps the exact column set it has today. */
  showAccount?: boolean;
  /**
   * BUG-58: adds a Member column between Description and Account. Opt-in, so
   * every existing caller keeps its exact column set. Desktop only — the
   * non-desktop grid has no room for a 7th track, so `desktop` also gates it.
   */
  showMember?: boolean;
  fillHeight?: boolean;
  sentinel?: React.ReactNode;
  searchQuery?: string;
  /** T-121: click on a row's ↔ badge (cross-navigation to the linked transaction). */
  onLinkBadgeClick?: (row: LedgerRow) => void;
  /** T-177: opt-in highlight for the row "Open in Ledger" navigated to. */
  focusedRowId?: string | null;
}

const typeClassMap: Record<string, string | undefined> = {
  expense: styles.expense,
  income: styles.income,
  transfer: styles.transfer,
};

export function LedgerTable({ rows, className = '', onRowClick, desktop = false, showBalance = true, showAccount = false, showMember = false, fillHeight = false, sentinel, searchQuery = '', onLinkBadgeClick, focusedRowId }: LedgerTableProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [bodyHeight, setBodyHeight] = useState(desktop ? 360 : 340);
  const [animMaxH, setAnimMaxH] = useState<number | null>(null);
  const prevRowsLenRef = useRef(rows.length);
  const capturedHeightRef = useRef(0);
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showMemberCol = showMember && desktop;
  const showAccountCol = showAccount || !showBalance;
  const containerClass = `${styles.container} ${desktop ? styles.desktop : ''} ${showBalance ? '' : styles.noBalance} ${showAccountCol ? styles.showAccount : ''} ${showMemberCol ? styles.showMember : ''} ${fillHeight ? styles.fillHeight : ''} ${className}`;
  const itemHeight = desktop ? DESKTOP_ROW_HEIGHT : ROW_HEIGHT;
  const containerHeight = fillHeight ? bodyHeight : (desktop ? 360 : 340);
  const focusClass = (id?: string) => (focusedRowId && id === focusedRowId ? ' anim-focus-row' : '');

  useLayoutEffect(() => {
    if (!fillHeight) return;
    const el = bodyRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      if (entries[0]) setBodyHeight(entries[0].contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fillHeight]);

  if (!fillHeight && bodyRef.current && rows.length !== prevRowsLenRef.current) {
    capturedHeightRef.current = bodyRef.current.scrollHeight;
  }
  prevRowsLenRef.current = rows.length;

  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (fillHeight || !el) return;
    const oldH = capturedHeightRef.current;
    const newH = el.scrollHeight;
    if (!oldH || oldH === newH) return;
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    setAnimMaxH(oldH);
    requestAnimationFrame(() => { setAnimMaxH(newH); });
    animTimerRef.current = setTimeout(() => { setAnimMaxH(null); animTimerRef.current = null; }, ANIMATION_DURATION);
    return () => { if (animTimerRef.current) { clearTimeout(animTimerRef.current); animTimerRef.current = null; } };
  }, [rows.length, fillHeight]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const visibleRange = useMemo(() => {
    if (!fillHeight) return { start: 0, end: rows.length };
    const start = Math.max(0, Math.floor(scrollTop / itemHeight) - OVERSCAN);
    const visibleCount = Math.ceil(containerHeight / itemHeight) + 2 * OVERSCAN;
    const end = Math.min(rows.length, start + visibleCount);
    return { start, end };
  }, [scrollTop, itemHeight, containerHeight, rows.length, fillHeight]);

  const totalHeight = rows.length * itemHeight;
  const offsetY = visibleRange.start * itemHeight;

  return (
    <div className={containerClass}>
      <div className={styles.header}>
        <span className={styles.centerLabel}>Date</span>
        <span className={styles.centerLabel}>Type</span>
        <span>Description</span>
        {showMemberCol && <span className={styles.centerLabel}>Member</span>}
        {showAccountCol && <span className={styles.centerLabel}>Account</span>}
        <span className={styles.centerLabel}>Debit</span>
        <span className={styles.centerLabel}>Credit</span>
        {showBalance && <span className={styles.centerLabel}>Balance</span>}
      </div>
      <div
        ref={bodyRef}
        className={styles.body}
        style={
          fillHeight
            ? { '--body-max-height': '1fr' } as React.CSSProperties
            : animMaxH !== null
              ? { maxHeight: animMaxH, overflow: 'hidden', transition: 'max-height 0.35s ease' } as React.CSSProperties
              : undefined
        }
        onScroll={fillHeight && rows.length > 0 ? handleScroll : undefined}
      >
        {rows.length === 0 ? (
          <div className={styles.empty}>No entries found</div>
        ) : fillHeight ? (
          <>
            <div className={styles.virtualContainer} style={{ '--total-height': `${totalHeight}px` } as React.CSSProperties}>
              {rows.slice(visibleRange.start, visibleRange.end).map((row, i) => {
                const actualIndex = visibleRange.start + i;
                return (
                  <div
                    key={`${row.date}-${row.description}-${actualIndex}`}
                    className={`${styles.row} ${styles.virtualRow}${focusClass(row.id)}`} data-tx-id={row.id} style={{ '--row-top': `${offsetY + i * itemHeight}px`, '--row-height': `${itemHeight}px` } as React.CSSProperties}
                    onClick={() => onRowClick?.(row, actualIndex)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onRowClick?.(row, actualIndex); } }}
                    role={onRowClick ? 'button' : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                  >
                    <span className={styles.date}>{row.date}</span>
                    <span className={`${styles.typeCell} ${row.type ? (typeClassMap[row.type] ?? '') : ''}`}>
                      {row.typeLabel ?? row.type ?? '\u2014'}
                    </span>
                    <span className={styles.desc}>
                      <Highlight text={row.description} query={searchQuery} />
                      <TagChips tags={row.tags ?? []} />
                      {row.linked && (
                        <span
                          className={styles.linkBadge}
                          role="button"
                          tabIndex={0}
                          aria-label="Open linked transaction"
                          title="Open linked transaction"
                          onClick={(e) => { e.stopPropagation(); onLinkBadgeClick?.(row); }}
                          onKeyDown={(e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); onLinkBadgeClick?.(row); }}
                        >{'\u2194'}</span>
                      )}
                    </span>
                    {showMemberCol && <span className={styles.member}>{row.member ? <Highlight text={row.member} query={searchQuery} /> : '\u2014'}</span>}
                    {showAccountCol && <span className={styles.account} title={row.account}>{row.account ? <Highlight text={row.account} query={searchQuery} /> : '\u2014'}</span>}
                    <span className={styles.debit}>{row.debit ? <>{row.debit}{row.currencyLabel && <small className={styles.currencyLabel}>{row.currencyLabel}</small>}</> : '\u2014'}</span>
                    <span className={styles.credit}>{row.credit ? <>{row.credit}{row.currencyLabel && <small className={styles.currencyLabel}>{row.currencyLabel}</small>}</> : '\u2014'}</span>
                    {showBalance && <span className={styles.balance}>{row.balance ? <>{row.balance}{row.currencyLabel && <small className={styles.currencyLabel}>{row.currencyLabel}</small>}</> : '\u2014'}</span>}
                  </div>
                );
              })}
            </div>
            {sentinel}
          </>
        ) : (
          <>
            {rows.map((row, i) => (
              <div
                key={`${row.date}-${row.description}-${i}`}
                className={`${styles.row}${focusClass(row.id)}`}
                data-tx-id={row.id}
                onClick={() => onRowClick?.(row, i)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onRowClick?.(row, i); } }}
                role={onRowClick ? 'button' : undefined}
                tabIndex={onRowClick ? 0 : undefined}
              >
                <span className={styles.date}>{row.date}</span>
                <span className={`${styles.typeCell} ${row.type ? (typeClassMap[row.type] ?? '') : ''}`}>
                  {row.typeLabel ?? row.type ?? '\u2014'}
                </span>
                <span className={styles.desc}>
                  <Highlight text={row.description} query={searchQuery} />
                  <TagChips tags={row.tags ?? []} />
                  {row.linked && (
                    <span
                      className={styles.linkBadge}
                      role="button"
                      tabIndex={0}
                      aria-label="Open linked transaction"
                      title="Open linked transaction"
                      onClick={(e) => { e.stopPropagation(); onLinkBadgeClick?.(row); }}
                      onKeyDown={(e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); onLinkBadgeClick?.(row); }}
                    >{'\u2194'}</span>
                  )}
                </span>
                {showMemberCol && <span className={styles.member}>{row.member ? <Highlight text={row.member} query={searchQuery} /> : '\u2014'}</span>}
                {showAccountCol && <span className={styles.account} title={row.account}>{row.account ? <Highlight text={row.account} query={searchQuery} /> : '\u2014'}</span>}
                <span className={styles.debit}>{row.debit ? <>{row.debit}{row.currencyLabel && <small className={styles.currencyLabel}>{row.currencyLabel}</small>}</> : '\u2014'}</span>
                <span className={styles.credit}>{row.credit ? <>{row.credit}{row.currencyLabel && <small className={styles.currencyLabel}>{row.currencyLabel}</small>}</> : '\u2014'}</span>
                {showBalance && <span className={styles.balance}>{row.balance ? <>{row.balance}{row.currencyLabel && <small className={styles.currencyLabel}>{row.currencyLabel}</small>}</> : '\u2014'}</span>}
              </div>
            ))}
            {sentinel}
          </>
        )}
      </div>
    </div>
  );
}