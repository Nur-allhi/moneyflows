import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTransactionStore } from '../stores/useTransactionStore';
import { useMemberStore } from '../stores/useMemberStore';
import { useAccountStore } from '../stores/useAccountStore';
import { useTagStore } from '../stores/useTagStore';
import { formatAmount, formatAmountParts } from '../utils/format';
import { useSettingsStore } from '../stores/useSettingsStore';
import { Highlight } from '../utils/highlight';
import { useDebouncedValue } from '../utils/useDebouncedValue';
import { matchesTx } from '../utils/search';
import { transactionTags } from '../../core/domain/tags';
import { shortDate } from '../constants/dates';
import { useReplay } from '../hooks/useReplay';
import { LedgerSearch, LedgerTable, TagChips } from '../components';
import type { LedgerRow } from '../components';
import styles from './TagLedgerScreen.module.css';
import { downloadTagPdf } from './tagLedger/tagPdfExport';
import { createTagLedgerRowResolver } from '../utils/tagLedgerRow';
import { useExportRange } from '../hooks/useExportRange';
import { inExportRange, type ExportRange } from '../utils/exportRange';

const CREDIT_TYPES = new Set(['income', 'loan_repayment', 'repay', 'loan_received']);
const LOAN_TYPES = new Set(['lend', 'repay', 'loan_issue', 'loan_repayment', 'loan_received', 'loan_paidback']);

/** BUG-58: which viewport the register is drawn for — same 1024px breakpoint
 *  the other ledger screens use, so `desktop` matches across the app. */
const DESKTOP_QUERY = '(min-width: 1024px)';

/** BUG-58: the Member column is an extra 140px track, so it only appears once
 *  the register is wide enough to carry it. Below this the tag ledger falls back
 *  to the exact 6 columns the other registers use, which is the width at which
 *  they start to need all the room they can get. Measured: at 1280 the
 *  Description column still gets 112px, at 1100 the grid would overflow. */
const MEMBER_COL_QUERY = '(min-width: 1280px)';

function txHasTag(tx: { metadata?: Record<string, unknown> }, tag: string): boolean {
  const tags = tx.metadata?.tags;
  return Array.isArray(tags) && tags.includes(tag);
}

export function TagLedgerScreen() {
  const navigate = useNavigate();
  const { tag } = useParams<{ tag: string }>();
  const { locale, currency } = useSettingsStore((s) => s.settings);
  const knownTags = useTagStore((s) => s.tags);
  const addTag = useTagStore((s) => s.addTag);
  const removeTag = useTagStore((s) => s.removeTag);
  const renameTag = useTagStore((s) => s.renameTag);
  const updateTransaction = useTransactionStore((s) => s.updateTransaction);
  const { transactions, fetchTransactions } = useTransactionStore();
  const { members, fetchMembers } = useMemberStore();
  const { accounts, fetchAccounts } = useAccountStore();

  useEffect(() => {
    fetchTransactions();
    fetchMembers();
    fetchAccounts();
  }, [fetchTransactions, fetchMembers, fetchAccounts]);

  // create / rename UI state
  const [newName, setNewName] = useState('');
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [addTagKey, replayAddTag] = useReplay();
  const [renameKey, replayRename] = useReplay();
  const [pickedRename, setPickedRename] = useState<string | null>(null);
  const [saveKey, replaySave] = useReplay();
  const [cancelKey, replayCancel] = useReplay();
  const [noKey, replayNo] = useReplay();
  const [yesKey, replayYes] = useReplay();
  const [openKey, replayOpen] = useReplay();
  const [pickedOpen, setPickedOpen] = useState<string | null>(null);
  const [delKey, replayDel] = useReplay();
  const [pickedDel, setPickedDel] = useState<string | null>(null);
  const [backKey, replayBack] = useReplay();
  const [delEmptyKey, replayDelEmpty] = useReplay();
  const [tagSort, setTagSort] = useState<'most' | 'az' | 'za'>('most');
  const [pdfKey, replayPdf] = useReplay();

  /** Rewrites the tag inside every matching transaction's metadata. */
  const applyToTxs = async (tag: string, transform: (tags: string[]) => string[]) => {
    const affected = transactions.filter((tx) => txHasTag(tx, tag));
    for (const tx of affected) {
      const current = Array.isArray(tx.metadata?.tags) ? (tx.metadata.tags as string[]) : [];
      const next = transform(current.filter((t) => t.toLowerCase() === tag.toLowerCase() || t !== tag));
      const metadata = { ...tx.metadata };
      if (next.length > 0) metadata.tags = next;
      else delete metadata.tags;
      await updateTransaction(tx.id, { ...tx, metadata });
    }
  };

  const handleCreate = async () => {
    const clean = newName.trim();
    if (!clean) return;
    addTag(clean);
    setNewName('');
  };

  const handleRename = async (oldName: string) => {
    const clean = renameValue.trim();
    if (!clean || clean.toLowerCase() === oldName.toLowerCase()) {
      setRenaming(null);
      return;
    }
    await applyToTxs(oldName, () => [clean]);
    if (tag === oldName) navigate(`/tags/${encodeURIComponent(clean)}`);
    renameTag(oldName, clean);
    setRenaming(null);
  };

  const handleDelete = async (name: string) => {
    await applyToTxs(name, () => []);
    removeTag(name);
    setDeleting(null);
    if (tag === name) navigate('/tags');
  };

  const tagged = useMemo(
    () => (tag ? transactions.filter((tx) => txHasTag(tx, tag)) : []),
    [transactions, tag],
  );

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>();
    transactions.forEach((tx) => {
      if (!Array.isArray(tx.metadata?.tags)) return;
      (tx.metadata.tags as string[]).forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
    });
    knownTags.forEach((t) => { if (!counts.has(t)) counts.set(t, 0); });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [transactions, knownTags]);

  const orderedTagCards = useMemo(() => {
    if (tagSort === 'az') return [...tagCounts].sort((a, b) => a[0].localeCompare(b[0]) || b[1] - a[1]);
    if (tagSort === 'za') return [...tagCounts].sort((a, b) => b[0].localeCompare(a[0]) || b[1] - a[1]);
    return tagCounts;
  }, [tagCounts, tagSort]);

  const totalIn = tagged
    .filter((tx) => CREDIT_TYPES.has(tx.type))
    .reduce((s, tx) => s + tx.amount, 0);
  const totalOut = tagged
    .filter((tx) => !CREDIT_TYPES.has(tx.type))
    .reduce((s, tx) => s + tx.amount, 0);

  const sorted = [...tagged].sort((a, b) => b.date.localeCompare(a.date));

  const [ledgerQuery, setLedgerQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const debouncedLedgerQuery = useDebouncedValue(ledgerQuery, 200);
  const filteredSorted = useMemo(() => {
    const ordered = sortOrder === 'desc' ? sorted : [...sorted].reverse();
    if (!debouncedLedgerQuery.trim()) return ordered;
    const memberMap = new Map(members.map((m) => [m.id, { name: m.name }]));
    const accountMap = new Map(accounts.map((a) => [a.id, { name: a.name }]));
    return ordered.filter((tx) =>
      matchesTx(tx, debouncedLedgerQuery, {
        memberMap,
        accountMap,
        shortDateFn: (iso) => shortDate(iso, locale),
      }),
    );
  }, [sorted, sortOrder, debouncedLedgerQuery, members, accounts, locale]);

  // BUG-58: the register is now the shared LedgerTable, which needs `desktop`
  // decided in JS rather than by CSS — same pattern as the other ledger screens.
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);
  const [showMemberCol, setShowMemberCol] = useState(() => window.matchMedia(MEMBER_COL_QUERY).matches);
  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_QUERY);
    const memberMq = window.matchMedia(MEMBER_COL_QUERY);
    const onDesktop = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    const onMember = (e: MediaQueryListEvent) => setShowMemberCol(e.matches);
    desktopMq.addEventListener('change', onDesktop);
    memberMq.addEventListener('change', onMember);
    return () => {
      desktopMq.removeEventListener('change', onDesktop);
      memberMq.removeEventListener('change', onMember);
    };
  }, []);

  // BUG-65: the member shown is the owner of the account shown in that row,
  // not the primary member who happened to record the transaction. The PDF
  // export uses this same resolver, so screen and file always agree.
  const resolveRow = useMemo(
    () => createTagLedgerRowResolver(accounts, members, (tx) => CREDIT_TYPES.has(tx.type)),
    [accounts, members],
  );

  // No running balance here on purpose: a tag spans accounts, so a cumulative
  // balance over the filtered subset would be a number that exists nowhere.

  const downloadPdf = useCallback((range: ExportRange) => {
    const txs = filteredSorted.filter((tx) => inExportRange(tx.date, range));
    if (txs.length === 0 || !tag) return;
    void downloadTagPdf({
      tag,
      txs,
      resolve: resolveRow,
      isCredit: (tx) => CREDIT_TYPES.has(tx.type),
      locale,
      currency,
      range,
    });
  }, [filteredSorted, resolveRow, locale, currency, tag]);

  const { openSheet, sheet } = useExportRange(downloadPdf);

  if (!tag) {
    return (
      <div className={styles.page}>
        <h2 className={styles.heading}>Tags</h2>
        <div className={styles.createRow}>
          <input
            className={styles.createInput}
            value={newName}
            maxLength={30}
            placeholder="New tag name"
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { void handleCreate(); } }}
          />
          <button className={`${styles.addBtn} ${addTagKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayAddTag(); void handleCreate(); }} disabled={!newName.trim()}>
            <span className="anim-target" key={addTagKey}>Add tag</span>
          </button>
        </div>

        {tagCounts.length === 0 ? (
          <p className={styles.empty}>No tags yet — create one above or attach it while adding a transaction.</p>
        ) : (
          <>
            {tagCounts.length > 1 && (
              <div className={styles.tagSortRow}>
                <div className={styles.sortPills} role="group" aria-label="Sort tags">
                  <button
                    type="button"
                    className={`${styles.sortPill} ${tagSort === 'most' ? styles.sortPillActive : ''}`}
                    onClick={() => setTagSort('most')}
                    aria-pressed={tagSort === 'most'}
                  >Most used</button>
                  <button
                    type="button"
                    className={`${styles.sortPill} ${tagSort === 'az' ? styles.sortPillActive : ''}`}
                    onClick={() => setTagSort('az')}
                    aria-pressed={tagSort === 'az'}
                  >Name A–Z</button>
                  <button
                    type="button"
                    className={`${styles.sortPill} ${tagSort === 'za' ? styles.sortPillActive : ''}`}
                    onClick={() => setTagSort('za')}
                    aria-pressed={tagSort === 'za'}
                  >Z–A</button>
                </div>
              </div>
            )}
            <div className={styles.tagGrid}>
            {orderedTagCards.map(([name, count]) => (
              <div
                key={name}
                className={`${styles.tagCard} ${styles.tagCardClickable}`}
                onClick={() => {
                  if (renaming === name || deleting === name || count === 0) return;
                  navigate(`/tags/${encodeURIComponent(name)}`);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && renaming !== name && deleting !== name && count > 0) {
                    navigate(`/tags/${encodeURIComponent(name)}`);
                  }
                }}
              >
                {count > 0 && renaming !== name && deleting !== name && (
                  <button
                    className={`${styles.tagRenameBtn} ${pickedRename === name && renameKey > 0 ? 'anim-swap' : ''}`}
                    title="Rename tag"
                    aria-label={`Rename ${name}`}
                    onClick={(e) => { replayRename(); setPickedRename(name); e.stopPropagation(); setRenaming(name); setRenameValue(name); }}
                  >
                    <svg key={`${name}-${pickedRename === name ? renameKey : 0}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
                  </button>
                )}
                {renaming === name ? (
                  <div className={styles.renameRow}>
                    <input
                      className={styles.renameInput}
                      value={renameValue}
                      maxLength={30}
                      autoFocus
                      onChange={(e) => setRenameValue(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => { if (e.key === 'Enter') void handleRename(name); if (e.key === 'Escape') setRenaming(null); }}
                    />
                    <div className={styles.renameActions}>
                      <button className={`${styles.actBtn} ${saveKey > 0 ? 'anim-pop' : ''}`} aria-label="Save name" title="Save"
                        onClick={(e) => { replaySave(); e.stopPropagation(); void handleRename(name); }}>
                        <svg key={saveKey} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      </button>
                      <button className={`${styles.actBtn} ${cancelKey > 0 ? 'anim-twist' : ''}`} aria-label="Cancel" title="Cancel"
                        onClick={(e) => { replayCancel(); e.stopPropagation(); setRenaming(null); }}>
                        <svg key={cancelKey} width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg>
                      </button>
                    </div>
                  </div>
                ) : deleting === name ? (
                  <div className={styles.deleteRow}>
                    <span className={styles.deleteText}>
                      {count === 0
                        ? 'Delete this unused tag?'
                        : `Remove this tag from ${count} transaction${count === 1 ? '' : 's'}?`}
                    </span>
                    <div className={styles.deleteActions}>
                      <button className={`${styles.cancelBtn} ${noKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayNo(); setDeleting(null); }}><span className="anim-target" key={noKey}>No</span></button>
                      <button className={`${styles.confirmBtn} ${yesKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayYes(); void handleDelete(name); }}><span className="anim-target" key={yesKey}>Yes, remove</span></button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className={styles.tagName}>{name}</span>
                    <span className={styles.tagCount}>{count} transaction{count === 1 ? '' : 's'}</span>
                    <div className={styles.cardActions}>
                      <button
                        className={`${styles.openBtn} ${pickedOpen === name && openKey > 0 ? 'anim-pop' : ''}`}
                        onClick={(e) => { replayOpen(); setPickedOpen(name); e.stopPropagation(); navigate(`/tags/${encodeURIComponent(name)}`); }}
                        disabled={count === 0}
                      >
                        <span className="anim-target" key={`${name}-${pickedOpen === name ? openKey : 0}`}>Open ledger</span>
                      </button>
                      <button className={`${styles.actBtn} ${styles.actDanger} ${pickedDel === name && delKey > 0 ? 'anim-twist' : ''}`} title="Delete tag" aria-label={`Delete ${name}`}
                        onClick={(e) => { replayDel(); setPickedDel(name); e.stopPropagation(); setDeleting(name); }}>
                        <svg key={`${name}-${pickedDel === name ? delKey : 0}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="15" height="15"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
          </>
        )}
      </div>
    );
  }

  // BUG-58: same row shape the other registers feed LedgerTable. `debit`/`credit`
  // stay undefined on the empty side so the table prints its own em-dash.
  const ledgerRows: LedgerRow[] = filteredSorted.map((tx) => {
    const credit = CREDIT_TYPES.has(tx.type);
    const amount = formatAmountParts(tx.amount, locale, currency).amount;
    return {
      id: tx.id,
      date: shortDate(tx.date, locale),
      description: tx.description,
      tags: transactionTags(tx),
      member: resolveRow.memberName(tx),
      account: resolveRow.accountLabel(tx),
      debit: credit ? undefined : amount,
      credit: credit ? amount : undefined,
      currencyLabel: currency,
      type: LOAN_TYPES.has(tx.type) ? 'loan' : (tx.type as LedgerRow['type']),
    };
  });

  return (
    <div className={styles.page}>
      <button className={`${styles.backBtn} ${backKey > 0 ? 'anim-nudge' : ''}`} onClick={() => { replayBack(); navigate('/tags'); }}><span className="anim-target" key={backKey}>← All tags</span></button>
      <div className={styles.detailHeader}>
        <h2 className={styles.heading}>
          #{tag}
          <span className={styles.sub}> {tagged.length} transaction{tagged.length === 1 ? '' : 's'} · across all members</span>
        </h2>
        <button
          className={`${styles.pdfBtn} ${pdfKey > 0 ? 'anim-pop' : ''}`}
          onClick={() => { replayPdf(); openSheet(); }}
          title="Download PDF"
          aria-label="Download PDF"
          disabled={filteredSorted.length === 0}
        >
          <span className="anim-target" key={pdfKey}>
            <span className={styles.pdfBtnIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
            </span>
            <span className={styles.pdfBtnLabel}>Download PDF</span>
          </span>
        </button>
      </div>
      <div className={styles.totals}>
        <span>In +{formatAmount(totalIn, locale, currency)}</span>
        <span>Out −{formatAmount(totalOut, locale, currency)}</span>
      </div>
      <div className={styles.filterRow}>
        <LedgerSearch value={ledgerQuery} onChange={setLedgerQuery} />
        <div className={styles.sortPills} role="group" aria-label="Sort order">
          <button
            type="button"
            className={`${styles.sortPill} ${sortOrder === 'desc' ? styles.sortPillActive : ''}`}
            onClick={() => setSortOrder('desc')}
            aria-pressed={sortOrder === 'desc'}
          >Newest first</button>
          <button
            type="button"
            className={`${styles.sortPill} ${sortOrder === 'asc' ? styles.sortPillActive : ''}`}
            onClick={() => setSortOrder('asc')}
            aria-pressed={sortOrder === 'asc'}
          >Oldest first</button>
        </div>
      </div>
      {filteredSorted.length === 0 ? (
        <p className={styles.empty}>
          {sorted.length === 0 ? (
            <>
              No transactions carry this tag anymore.{' '}
              <button className={`${styles.deleteInline} ${delEmptyKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayDelEmpty(); void handleDelete(tag!); }}>
                <span className="anim-target" key={delEmptyKey}>Delete this empty tag</span>
              </button>
            </>
          ) : (
            <>No matches for &ldquo;{ledgerQuery}&rdquo;</>
          )}
        </p>
      ) : isDesktop ? (
        <LedgerTable
          rows={ledgerRows}
          desktop
          showBalance={false}
          showMember={showMemberCol}
          searchQuery={ledgerQuery}
        />
      ) : (
        /* Phones keep this plain, horizontally scrollable table: LedgerTable's
           `.noBalance` grid needs ~450px for Date+Type+Account+Debit+Credit and
           a phone gives ~302px here, so the shared grid would clip the money
           columns. The desktop register above is the one that has to match. */
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>Date</th><th>Member</th><th>Account</th><th>Description</th><th className={styles.amt}>Amount</th></tr>
            </thead>
            <tbody>
              {filteredSorted.map((tx) => {
                const credit = CREDIT_TYPES.has(tx.type);
                return (
                  <tr key={tx.id}>
                    <td>{shortDate(tx.date, locale)}</td>
                    <td><Highlight text={resolveRow.memberName(tx)} query={ledgerQuery} /></td>
                    <td><Highlight text={resolveRow.accountLabel(tx)} query={ledgerQuery} /></td>
                    <td><Highlight text={tx.description} query={ledgerQuery} /><TagChips tags={transactionTags(tx)} /></td>
                    <td className={`${styles.amt} ${credit ? styles.in : styles.out}`}>
                      {credit ? '+' : '−'}{formatAmount(tx.amount, locale, currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {sheet}
    </div>
  );
}
