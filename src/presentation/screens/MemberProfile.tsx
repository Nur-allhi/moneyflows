import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlassPanel } from '../components';
import { useReplay } from '../hooks/useReplay';
import { useExportRange } from '../hooks/useExportRange';
import type { ExportRange } from '../utils/exportRange';
import { useModalStore } from '../stores/useModalStore';
import { useTransactionStore } from '../stores/useTransactionStore';
import styles from './MemberProfile.module.css';
import { ProfileHero } from './memberProfile/ProfileHero';
import { AccountsSection } from './memberProfile/AccountsSection';
import { LedgerSection } from './memberProfile/LedgerSection';
import { useMemberData } from './memberProfile/useMemberData';
import { downloadMemberPdf } from './memberProfile/pdfExport';

export function MemberProfile() {
  const navigate = useNavigate();
  const [homeKey, replayHome] = useReplay();
  const { transactions } = useTransactionStore();
  const data = useMemberData();
  const {
    memberId, member, memberAccounts, selectedAccountId, setSelectedAccountId, accountsOpen, setAccountsOpen, displayLimit,
    isDesktop, ledgerFilter, setLedgerFilter, ledgerQuery, setLedgerQuery, tagFilter, setTagFilter, ledgerTagOptions,
    sortOrder, setSortOrder, focusTxId, clearFocusTx,
    totalBalance, totalIncome, totalExpenses, filteredTxs, searchFilteredAll, filteredLedger, selectedAcct, handleReachEnd,
    sortedTxs, locale, currency,
  } = data;

  const showBalance = !!selectedAccountId;
  const txCount = filteredTxs.length;

  const handleAccountClick = useCallback((acctId: string) => {
    setSelectedAccountId((prev: string | null) => prev === acctId ? null : acctId);
    setAccountsOpen(false);
  }, [setSelectedAccountId, setAccountsOpen]);

  const handleSelectAccount = useCallback((acctId: string | null) => setSelectedAccountId(acctId), [setSelectedAccountId]);

  const downloadPdf = useCallback((range: ExportRange) => {
    void downloadMemberPdf({ member, selectedAcct, selectedAccountId, memberAccounts, sortedTxs, ledgerFilter, ledgerQuery, locale, currency, showBalance, range });
  }, [member, selectedAcct, selectedAccountId, memberAccounts, sortedTxs, ledgerFilter, ledgerQuery, locale, currency, showBalance]);

  const { openSheet, sheet } = useExportRange(downloadPdf);

  const onRowClick = useCallback((row: { id?: string }) => {
    const tx = transactions.find((t) => t.id === row.id);
    if (tx) useModalStore.getState().open('transaction-detail', { transaction: tx });
  }, [transactions]);

  const onOpeningBalance = useCallback(() => {
    if (!selectedAccountId) return;
    useModalStore.getState().open('opening-balance', { accountId: selectedAccountId });
  }, [selectedAccountId]);

  if (!member) {
    return (
      <div className={styles.memberProfile}>
        <GlassPanel className={styles.notFound}><p>Member not found</p><button className={homeKey > 0 ? 'anim-pop' : ''} onClick={() => { replayHome(); navigate('/'); }}><span className="anim-target" key={homeKey}>Go home</span></button></GlassPanel>
      </div>
    );
  }

  return (
    <div className={styles.memberProfile}>
      <ProfileHero member={member} totalBalance={totalBalance} totalIncome={totalIncome} totalExpenses={totalExpenses} selectedAccountId={selectedAccountId} isDesktop={isDesktop} />
      <AccountsSection memberAccounts={memberAccounts} selectedAccountId={selectedAccountId} accountsOpen={accountsOpen} setAccountsOpen={setAccountsOpen} onAccountClick={handleAccountClick} isDesktop={isDesktop} memberId={memberId ?? ''} onSelectAccount={handleSelectAccount} />
      <LedgerSection
        isDesktop={isDesktop} memberAccounts={memberAccounts} selectedAccountId={selectedAccountId} setSelectedAccountId={setSelectedAccountId}
        filteredLedger={filteredLedger} filteredTxs={filteredTxs} searchFilteredAll={searchFilteredAll} ledgerFilter={ledgerFilter} setLedgerFilter={setLedgerFilter}
        ledgerQuery={ledgerQuery} setLedgerQuery={setLedgerQuery} tagFilter={tagFilter} setTagFilter={setTagFilter} ledgerTagOptions={ledgerTagOptions}
        sortOrder={sortOrder} setSortOrder={setSortOrder}
        showBalance={showBalance} displayLimit={displayLimit} onReachEnd={handleReachEnd} onRowClick={onRowClick as never} onOpeningBalance={onOpeningBalance}
        txCount={txCount} selectedAcct={selectedAcct} transactions={transactions} onOpenExport={openSheet}
        focusTxId={focusTxId} onFocusConsumed={clearFocusTx}
      />
      {sheet}
    </div>
  );
}
