import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LedgerTable, LedgerSearch, MobileLedger, Modal, BottomSheet, TagChips } from '../../../presentation/components';
import type { LedgerRow } from '../../../presentation/components';
import { useOtherLedgerStore } from '../stores/useOtherLedgerStore';
import { useMemberStore } from '../../../presentation/stores/useMemberStore';
import { useTransactionStore } from '../../../presentation/stores/useTransactionStore';
import { useSettingsStore } from '../../../presentation/stores/useSettingsStore';
import { formatAmount, formatAmountParts } from '../../../presentation/utils/format';
import { shortDate, MONTHS } from '../../../presentation/constants/dates';
import { Highlight } from '../../../presentation/utils/highlight';
import { transactionTags } from '../../../core/domain/tags';
import { useDebouncedValue } from '../../../presentation/utils/useDebouncedValue';
import { AddEntryModal } from '../components/AddEntryModal';
import { RenameLedgerModal } from '../components/RenameLedgerModal';
import { openTransactionDetail } from '../../../presentation/utils/openTransactionDetail';
import { useExportRange } from '../../../presentation/hooks/useExportRange';
import { exportRangeSuffix, type ExportRange } from '../../../presentation/utils/exportRange';
import { rangedLedgerBalances } from '../otherLedgerPdfData';
import styles from './OtherLedgerDetail.module.css';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'debit', label: 'Debit' },
  { key: 'credit', label: 'Credit' },
  { key: 'linked', label: 'Linked' },
  { key: 'standalone', label: 'Standalone' },
];

const PAGE_SIZE = 10;

export function OtherLedgerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { ledgers, entriesByLedger, fetchLedgers, fetchEntries, deleteLedger } = useOtherLedgerStore();
  const members = useMemberStore((s) => s.members);
  const { locale, currency } = useSettingsStore((s) => s.settings);
  const [filter, setFilter] = useState('all');
  const [ledgerQuery, setLedgerQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [showDeleteLedgerConfirm, setShowDeleteLedgerConfirm] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024);
  const [displayLimit, setDisplayLimit] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => { fetchLedgers(); }, [fetchLedgers]);
  useEffect(() => { if (id) fetchEntries(id); }, [id, fetchEntries]);

  const ledger = useMemo(() => ledgers.find((l) => l.id === id), [ledgers, id]);
  const entries = useMemo(() => (id ? entriesByLedger[id] ?? [] : []), [id, entriesByLedger]);
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m.name])), [members]);

  // T-123: the linked transaction mirror — searched by the link's counterpart
  // text ("↔ Brac Bank transaction" matches when you type it), badge already
  // carries the visual cross-link.
  const transactions = useTransactionStore((s) => s.transactions);
  const linkedTxMap = useMemo(() => {
    const map = new Map<string, { description: string }>();
    for (const t of transactions) map.set(t.id, { description: t.description.toLowerCase() });
    return map;
  }, [transactions]);

  const debouncedQuery = useDebouncedValue(ledgerQuery, 200);

  const searchFiltered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.description.toLowerCase().includes(q) || e.date.includes(q) || String(e.debit).includes(q) || String(e.credit).includes(q)
      || (e.linkedTransactionId ? (linkedTxMap.get(e.linkedTransactionId)?.description ?? '').includes(q) : false));
  }, [entries, debouncedQuery, linkedTxMap]);

  const displayed = useMemo(
    () => (sortOrder === 'desc' ? searchFiltered.slice(-displayLimit) : searchFiltered.slice(0, displayLimit)),
    [searchFiltered, displayLimit, sortOrder],
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || displayLimit >= searchFiltered.length) return;
    const obs = new IntersectionObserver((ents) => { if (ents[0]?.isIntersecting) setDisplayLimit((p) => Math.min(p + PAGE_SIZE, searchFiltered.length)); }, { rootMargin: '200px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [displayLimit, searchFiltered.length]);

  const currentBalance = entries.length > 0 ? entries[entries.length - 1]!.balance : ledger?.openingBalance ?? 0;
  const owner = ledger ? (ledger.ownerType === 'member' ? memberMap.get(ledger.ownerMemberId ?? '') ?? 'Unknown' : ledger.ownerName ?? '—') : '—';

  const ledgerRows: LedgerRow[] = useMemo(() => {
    const rows = displayed.map((e) => {
      const isDebit = e.debit > 0;
      return {
        id: e.id,
        date: shortDate(e.date, locale),
        description: e.description,
        tags: transactionTags(e),
        account: '',
        debit: isDebit ? formatAmountParts(e.debit, locale, currency).amount : '—',
        credit: !isDebit ? formatAmountParts(e.credit, locale, currency).amount : '—',
        balance: formatAmountParts(e.balance, locale, currency).amount,
        currencyLabel: currency,
        type: isDebit ? 'expense' as const : 'income' as const,
        linked: !!e.linkedTransactionId,
      };
    });
    // Balances are stored chronological; display follows sortOrder (newest first by default).
    if (sortOrder === 'desc') rows.reverse();
    // T-123: link filter rides the same pill state — Linked/Standalone select on
    // the mirror instead of the side.
    if (filter === 'linked') return rows.filter((r) => r.linked === true);
    if (filter === 'standalone') return rows.filter((r) => r.linked !== true);
    if (filter === 'all') return rows;
    return rows.filter((r) => (filter === 'debit' ? r.debit !== '—' : r.credit !== '—'));
  }, [displayed, filter, locale, currency, sortOrder]);

  const mobileFiltered = useMemo(() => {
    let list = [...displayed];
    if (filter === 'linked') list = list.filter((e) => !!e.linkedTransactionId);
    else if (filter === 'standalone') list = list.filter((e) => !e.linkedTransactionId);
    else if (filter !== 'all') list = list.filter((e) => (filter === 'debit' ? e.debit > 0 : e.credit > 0));
    return list.sort((a, b) => (sortOrder === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  }, [displayed, filter, sortOrder]);

  // The PDF covers every row matching the search/tabs, not the 10-row page slice
  // `mobileFiltered` is built from — the same rule the other ledgers use.
  const exportBase = useMemo(() => {
    let list = [...searchFiltered];
    if (filter === 'linked') list = list.filter((e) => !!e.linkedTransactionId);
    else if (filter === 'standalone') list = list.filter((e) => !e.linkedTransactionId);
    else if (filter !== 'all') list = list.filter((e) => (filter === 'debit' ? e.debit > 0 : e.credit > 0));
    return list;
  }, [searchFiltered, filter]);

  const handleRowClick = useCallback((row: LedgerRow) => {
    if (row.id) setEditId(row.id);
  }, []);

  // T-121: the ↔ badge reverses the cross-link — ledger row to transaction detail.
  const handleLinkBadgeClick = useCallback((row: LedgerRow) => {
    const e = row.id ? displayed.find((x) => x.id === row.id) : null;
    if (e?.linkedTransactionId) void openTransactionDetail(e.linkedTransactionId);
  }, [displayed]);

  const downloadPdf = useCallback(async (range: ExportRange) => {
    if (!ledger) return;
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');
    const doc = new jsPDF();
    const pageW = doc.internal.pageSize.getWidth();

    const ranged = rangedLedgerBalances(entries, range, ledger.openingBalance ?? 0)
      .filter(({ entry }) => exportBase.some((e) => e.id === entry.id));
    if (ranged.length === 0) return;

    // One pure walk computes the opening balance and every exported row's
    // balance; the header shows the closing balance of that same walk.
    const rows = ranged.map(({ entry, balance }) => [
      shortDate(entry.date, locale),
      entry.description,
      entry.debit ? formatAmount(entry.debit, locale, currency) : '',
      entry.credit ? formatAmount(entry.credit, locale, currency) : '',
      formatAmount(balance, locale, currency),
    ]);
    const running = ranged[ranged.length - 1]!.balance;

    doc.setFontSize(16);
    doc.text(ledger.name, pageW / 2, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Owner: ${owner}`, 14, 28);
    const rangedExport = !!range.start || !!range.end;
    doc.text(rangedExport
      ? `Period: ${range.label}`
      : `Starting: ${shortDate(ledger.startingDate, locale)}`, 14, 36);
    doc.text(`Balance: ${formatAmount(running, locale, currency)}`, pageW - 14, 28, { align: 'right' });
    autoTable(doc, {
      head: [['Date', 'Description', 'Debit', 'Credit', 'Balance']],
      body: rows,
      startY: 44,
      styles: { fontSize: 8, overflow: 'linebreak' },
      headStyles: { fillColor: [99, 102, 241] },
    });
    doc.save(`other_ledger_${ledger.name}${exportRangeSuffix(range)}_${new Date().toISOString().slice(0, 10)}.pdf`);
  }, [ledger, owner, locale, currency, exportBase, entries]);

  const { openSheet, sheet } = useExportRange(downloadPdf);

  if (!ledger) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>Ledger not found <button className={styles.backBtn} onClick={() => navigate('/other-ledgers')}>Back</button></div>
      </div>
    );
  }

  const filteredForEmpty = filter === 'all' ? mobileFiltered : mobileFiltered;

  return (
    <div className={styles.container}>
      {!isDesktop ? (
        <div className={styles.heroCard}>
          <span className={styles.heroLabel}>Current Balance</span>
          <span className={styles.heroValue}>{formatAmount(currentBalance, locale, currency)}</span>
          <span className={styles.heroMeta}>{owner} · {entries.length} entries · Starting {shortDate(ledger.startingDate, locale)}</span>
        </div>
      ) : null}

      {isDesktop ? null : (
        /* M-04/M-06: anchored action bar — between the hero card and the list,
           right-aligned; never floats mid-screen. Icon buttons are 44x44 touch
           targets and rename is always visible (it was hover-revealed before). */
        <div className={styles.mobileToolbar}>
          <button className={styles.mobileAddBtn} onClick={() => setShowAdd(true)} aria-label="New entry"><span className={styles.mobileAddIcon}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" width="14" height="14"><path d="M8 3v10M3 8h10" /></svg></span>New Entry</button>
          <button className={styles.iconBtnMobile} onClick={() => setShowRename(true)} aria-label="Rename ledger" title="Rename ledger">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M11 2l3 3-8 8H3v-3l8-8z" /></svg>
          </button>
          <button
            className={`${styles.iconBtnMobile} ${styles.iconBtnDanger}`}
            aria-label="Delete ledger"
            onClick={() => setShowDeleteLedgerConfirm(true)}
            title="Delete ledger"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M3 4h10" /><path d="M5 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" /><path d="M6 7l0 5M10 7l0 5M4 4l0 8a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1L12 4" /></svg>
          </button>
        </div>
      )}

      {!isDesktop ? (
        <MobileLedger
          title={ledger.name}
          count={mobileFiltered.length}
          filterOptions={FILTER_TABS}
          activeFilter={filter}
          onFilterChange={setFilter}
          searchQuery={ledgerQuery}
          onSearchChange={setLedgerQuery}
          onDownloadPdf={openSheet}
          sentinel={<div ref={sentinelRef} className={styles.sentinel} />}
          empty={mobileFiltered.length === 0 ? (
            ledgerQuery ? (
              <div className={styles.empty}>{`No matches for "${ledgerQuery}"`}</div>
            ) : (
              /* M-04: composed empty state — icon + hint + one primary CTA. */
              <div className={styles.emptyState}>
                <span className={styles.emptyIcon}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="22" height="22"><path d="M9 3h6a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M10 7h4M10 11h4M10 15h4" /></svg>
                </span>
                <span className={styles.emptyTitle}>No entries yet</span>
                <span className={styles.emptyHint}>Add the first row to this register — debit on the left, credit on the right.</span>
                <button className={styles.emptyCta} onClick={() => setShowAdd(true)}>Add First Entry</button>
              </div>
            )
          ) : undefined}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
        >
          {mobileFiltered.map((e) => {
            const isDebit = e.debit > 0;
            const { amount: fmtAmt, currency: fmtCur } = formatAmountParts(isDebit ? e.debit : e.credit, locale, currency);
            return (
              <div key={e.id} className={styles.txRow} onClick={() => setEditId(e.id)}>
                <span className={styles.txType} data-type={isDebit ? 'debit' : 'credit'}>
                  <span className={styles.txDay}>{new Date(e.date).getDate()}</span>
                  <span className={styles.txMonth}>{MONTHS[new Date(e.date).getMonth()]}</span>
                </span>
                <span className={styles.txDesc}><Highlight text={e.description} query={ledgerQuery} /><TagChips tags={transactionTags(e)} /></span>
                {e.linkedTransactionId && (
                  <span
                    className={styles.linkBadge}
                    role="button"
                    tabIndex={0}
                    aria-label="Open linked transaction"
                    title="Open linked transaction"
                    onClick={(ev) => { ev.stopPropagation(); void openTransactionDetail(e.linkedTransactionId!); }}
                    onKeyDown={(ev) => { if (ev.key !== 'Enter' && ev.key !== ' ') return; ev.preventDefault(); ev.stopPropagation(); void openTransactionDetail(e.linkedTransactionId!); }}
                  >{'\u2194'}</span>
                )}
                <span className={styles.txAmount}>
                  <span className={`${styles.txArrow} ${isDebit ? styles.txArrowOut : styles.txArrowIn}`}>
                    {isDebit ? (
                      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 2v8M2 6l4 4 4-4" /></svg>
                    ) : (
                      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 10V2M2 6l4-4 4 4" /></svg>
                    )}
                  </span>
                  {fmtAmt}<small className={styles.txCurrency}>{fmtCur}</small>
                </span>
              </div>
            );
          })}
        </MobileLedger>
      ) : (        <>
          <div className={styles.header}>
            <div className={styles.titleBlock}>
              <div className={styles.titleRow}>
                <h1 className={styles.title}>{ledger.name}</h1>
                <button className={styles.renameBtn} onClick={() => setShowRename(true)} aria-label="Rename ledger" title="Rename ledger" tabIndex={0}>
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><path d="M11 2l3 3-8 8H3v-3l8-8z" /></svg>
                </button>
              </div>
              <span className={styles.subtitle}>{owner} · Starting {shortDate(ledger.startingDate, locale)} · {entries.length} entries · {formatAmount(currentBalance, locale, currency)}</span>
            </div>
            <div className={styles.actions}>
              <LedgerSearch value={ledgerQuery} onChange={setLedgerQuery} />
              <button className={styles.pdfBtn} onClick={openSheet} aria-label="Download PDF">
                <span className={styles.pdfBtnIcon}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                </span>
                <span className={styles.pdfBtnLabel}>Download PDF</span>
              </button>
              <button className={styles.addBtn} onClick={() => setShowAdd(true)} aria-label="New entry">
                <span className={styles.addBtnIcon}>
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" width="14" height="14"><path d="M8 3v10M3 8h10" /></svg>
                </span>
                <span className={styles.addBtnLabel}>New Entry</span>
              </button>
              <button
                className={styles.deleteBtn}
                aria-label="Delete ledger"
                onClick={() => setShowDeleteLedgerConfirm(true)}
                title="Delete ledger"
              >
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><path d="M3 4h10" /><path d="M5 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" /><path d="M6 7l0 5M10 7l0 5M4 4l0 8a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1L12 4" /></svg>
              </button>
            </div>
          </div>

          <div className={styles.filterBar} role="tablist" aria-label="Filter entries">
            {FILTER_TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={filter === t.key}
                className={`${styles.filterPill} ${filter === t.key ? styles.filterPillActive : ''}`}
                onClick={() => setFilter(t.key)}
              >
                <span className={styles.filterIcon}>
                  {t.key === 'all' ? (
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" width="14" height="14"><circle cx="8" cy="8" r="5.5" /><path d="M8 3v10M3 8h10" opacity="0.35" /></svg>
                  ) : t.key === 'debit' ? (
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" width="14" height="14"><circle cx="8" cy="8" r="5.5" /><path d="M8 5v6M5 8l3 3 3-3" /></svg>
                  ) : t.key === 'linked' ? (
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><path d="M2.5 8h2M11.5 8h2M4.5 5.5h4a2.5 2.5 0 0 1 0 5h-1.5" opacity="0.85" /></svg>
                  ) : t.key === 'standalone' ? (
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" width="14" height="14"><circle cx="8" cy="8" r="5.5" /><path d="M6.5 9.5l3-3M9.5 9.5l-3-3" /></svg>
                  ) : (
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" width="14" height="14"><circle cx="8" cy="8" r="5.5" /><path d="M8 11V5M11 8l-3-3-3 3" /></svg>
                  )}
                </span>
                {t.label}
              </button>
            ))}
          </div>
          <div className={styles.filterBar} role="group" aria-label="Sort order">
            <button
              type="button"
              className={`${styles.filterPill} ${sortOrder === 'desc' ? styles.filterPillActive : ''}`}
              onClick={() => setSortOrder('desc')}
              aria-pressed={sortOrder === 'desc'}
            >Newest first</button>
            <button
              type="button"
              className={`${styles.filterPill} ${sortOrder === 'asc' ? styles.filterPillActive : ''}`}
              onClick={() => setSortOrder('asc')}
              aria-pressed={sortOrder === 'asc'}
            >Oldest first</button>
          </div>

          <LedgerTable
            rows={ledgerRows}
            showBalance
            desktop
            onRowClick={handleRowClick}
            onLinkBadgeClick={handleLinkBadgeClick}
            sentinel={<div ref={sentinelRef} className={styles.sentinel} />}
            searchQuery={ledgerQuery}
          />

          {filteredForEmpty.length === 0 && <div className={styles.empty}>{ledgerQuery ? `No matches for "${ledgerQuery}"` : 'No entries yet.'}</div>}
        </>
      )}

      {showAdd && id && <AddEntryModal isOpen ledgerId={id} onClose={() => setShowAdd(false)} />}
      {editId && id && <AddEntryModal isOpen ledgerId={id} entryId={editId} onClose={() => setEditId(null)} />}
      {showRename && ledger && <RenameLedgerModal isOpen ledger={ledger} onClose={() => setShowRename(false)} />}
      {showDeleteLedgerConfirm && ledger && id && (() => {
        const handleDelete = async () => {
          await deleteLedger(id);
          setShowDeleteLedgerConfirm(false);
          navigate('/other-ledgers');
        };
        return isDesktop ? (
          <Modal isOpen onClose={() => setShowDeleteLedgerConfirm(false)} title="Delete Ledger" saveLabel="Delete" onSave={handleDelete}>
            <p className={styles.sheetDesc}>Are you sure you want to delete “{ledger.name}”? It will be moved to the Recycle Bin and can be restored within 30 days.</p>
          </Modal>
        ) : (
          <BottomSheet isOpen onClose={() => setShowDeleteLedgerConfirm(false)} title="Delete Ledger">
            <p className={styles.sheetDesc}>Are you sure you want to delete “{ledger.name}”? It will be moved to the Recycle Bin and can be restored within 30 days.</p>
            <div className={styles.sheetBtnRow}>
              <button onClick={() => setShowDeleteLedgerConfirm(false)} className={styles.sheetCancel}>Cancel</button>
              <button onClick={handleDelete} className={styles.sheetDelete}>Delete</button>
            </div>
          </BottomSheet>
        );
      })()}
      {sheet}
    </div>
  );
}
