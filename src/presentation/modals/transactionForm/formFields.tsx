import { DatePicker } from '../../../components/ui/date-picker';
import { AlertTriangle } from 'lucide-react';
import { FormTextarea } from '../../components';
import { CalculationHint } from '../../components/CalculationHint';
import { useAmountCalculator } from '../../hooks/useAmountCalculator';
import { useReplay } from '../../hooks/useReplay';
import styles from '../TransactionFormModal.module.css';
import type { Account } from '../../../core/domain/Account';

interface Props {
  tab: string;
  loanAction: string;
  setLoanAction: (v: 'lend' | 'repay') => void;
  rawAmount: string;
  displayAmount: string;
  onAmountChange: (value: string) => void;
  onAmountKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  currency: string;
  errors: Record<string, string>;
  date: string;
  setDate: (v: string) => void;
  source: string;
  destination: string;
  setPickerField: (v: 'source' | 'destination' | null) => void;
  setPickerMember: (v: string | null) => void;
  accountLabel: (id: string) => string;
  accounts: Account[];
  description: string;
  setDescription: (v: string) => void;
  clearError: (f: string) => void;
  tagName: string;
  setShowTagPicker: (v: boolean) => void;
  insufficientWarning: { available: number; deficit: number } | null;
  locale: string;
  formatAmount: (n: number, l: string, c: string) => string;
}

export function FormFields(props: Props & {
  insufficientWarning: { available: number; deficit: number } | null;
  handleClose: () => void;
  formatAmount: (n: number, l: string, c: string) => string;
  locale: string;
  setShowBorrowerPicker: (v: boolean) => void;
  selectedBorrowerId: string;
  repayStackOptions: { borrowerId: string; label: string }[];
  showLenderChoice: boolean;
  repayLenderOptions: { lenderId: string; label: string }[];
  selectedLenderId: string;
  setShowLenderPicker: (v: boolean) => void;
  txError: string | null;
}) {
  const { tab, loanAction, setLoanAction, displayAmount, onAmountChange, onAmountKeyDown, currency, errors, date, setDate, source, destination, setPickerField, setPickerMember, accountLabel, accounts, description, setDescription, clearError, tagName, setShowTagPicker, insufficientWarning, handleClose, formatAmount, locale, setShowBorrowerPicker, selectedBorrowerId, repayStackOptions, showLenderChoice, repayLenderOptions, selectedLenderId, setShowLenderPicker, txError } = props as Props & { insufficientWarning: { available: number; deficit: number } | null; handleClose: () => void; formatAmount: (n: number, l: string, c: string) => string; locale: string; setShowBorrowerPicker: (v: boolean) => void; selectedBorrowerId: string; repayStackOptions: { borrowerId: string; label: string }[]; showLenderChoice: boolean; repayLenderOptions: { lenderId: string; label: string }[]; selectedLenderId: string; setShowLenderPicker: (v: boolean) => void; txError: string | null };
  const [lendKey, replayLend] = useReplay();
  const [repayKey, replayRepay] = useReplay();
  const [addTxKey, replayAddTx] = useReplay();
  const [cpKey, replayCp] = useReplay();
  const [lenderKey, replayLender] = useReplay();
  const [creditKey, replayCredit] = useReplay();
  const [paidToKey, replayPaidTo] = useReplay();
  const [sourceKey, replaySource] = useReplay();
  const [destKey, replayDest] = useReplay();
  const [tagKey, replayTag] = useReplay();
  const amountCalc = useAmountCalculator({ value: displayAmount, onChange: onAmountChange });
  const renderAccountValue = (id: string) => {
    const account = accounts.find((x) => x.id === id);
    return (
      <>
        <span className={styles.pickerValue}>{accountLabel(id)}</span>
        {account && <span className={styles.pickerBalance}>{formatAmount(account.balance, locale, currency)}</span>}
        <span className={styles.pickerArrow}>{'\u25BE'}</span>
      </>
    );
  };
  return (
    <>
      {tab === 'loan' && (
        <div className={styles.loanTypeStrip}>
          <button className={`${styles.loanTypeBtn} ${loanAction === 'lend' ? styles.loanTypeActive : ''} ${lendKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayLend(); setLoanAction('lend'); }}><span className="anim-target" key={lendKey}>Lend Money</span></button>
          <button className={`${styles.loanTypeBtn} ${loanAction === 'repay' ? styles.loanTypeActive : ''} ${repayKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayRepay(); setLoanAction('repay'); }}><span className="anim-target" key={repayKey}>Record Repayment</span></button>
        </div>
      )}
      <div className={`${styles.amountRow} ${errors.amount ? styles.fieldError : ''}`}>
        <span className={styles.amountCurrency}>{currency}</span>
        <input className={styles.amountInput} type="text" inputMode={amountCalc.expression ? 'text' : 'decimal'} enterKeyHint="next" placeholder="0" value={displayAmount} onChange={(e) => amountCalc.handleChange(e.target.value)} onBlur={amountCalc.handleBlur} onKeyDown={(e) => { if (e.key === 'Enter') amountCalc.commit(); onAmountKeyDown(e); }} />
      </div>
      {amountCalc.expression && <CalculationHint preview={amountCalc.preview} invalid={amountCalc.invalid} />}
      {errors.amount && <span className={styles.errorText}>{errors.amount}</span>}
      {insufficientWarning && (
        <div className={styles.insufficientWarning}>
          <span className={styles.warningIcon}><AlertTriangle size={14} strokeWidth={1.8} aria-hidden="true" /></span>
          <div className={styles.warningBody}>
            <span className={styles.warningTitle}>Low balance</span>
            <span className={styles.warningText}>Only {formatAmount(insufficientWarning.available, locale, currency)} available. Account will go negative by {formatAmount(insufficientWarning.deficit, locale, currency)} if you proceed.</span>
            <button className={`${styles.addTxBtn} ${addTxKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayAddTx(); handleClose(); }}><span className="anim-target" key={addTxKey}>+ Add Transaction</span></button>
          </div>
        </div>
      )}
      <div className={styles.fieldGroup}>
        <span className={styles.fieldLabel}>Date</span>
        <DatePicker value={date} onChange={setDate} />
      </div>
      {tab === 'loan' && loanAction === 'repay' ? (
        <>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Counterparty</span>
            <button type="button" className={`${styles.pickerTrigger} ${cpKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayCp(); setShowBorrowerPicker(true); }}>
              <span className="anim-target" key={cpKey}>{selectedBorrowerId ? <><span className={styles.pickerValue}>{repayStackOptions.find((o) => o.borrowerId === selectedBorrowerId)?.label ?? 'Select counterparty'}</span><span className={styles.pickerArrow}>{'\u25BE'}</span></> : <span className={styles.pickerPlaceholder}>Select counterparty</span>}</span>
            </button>
          </div>
          <div className={`${styles.slideField} ${styles.slideOpen}`}>
            <div className={styles.slideInner}>
              {showLenderChoice ? (
                <>
                  <div className={styles.fieldGroup}>
                    <span className={styles.fieldLabel}>Paying Off</span>
                    <button type="button" className={`${styles.pickerTrigger} ${errors.destination ? styles.fieldError : ''} ${lenderKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayLender(); setShowLenderPicker(true); }}>
                      <span className="anim-target" key={lenderKey}>{selectedLenderId ? <><span className={styles.pickerValue}>{repayLenderOptions.find((o) => o.lenderId === selectedLenderId)?.label ?? 'Select lender'}</span><span className={styles.pickerArrow}>{'\u25BE'}</span></> : <span className={styles.pickerPlaceholder}>Select lender</span>}</span>
                    </button>
                    {errors.destination && <span className={styles.errorText}>{errors.destination}</span>}
                  </div>
                  <div className={styles.fieldGroup}>
                    <span className={styles.fieldLabel}>Credit To</span>
                    <button type="button" className={`${styles.pickerTrigger} ${creditKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayCredit(); setPickerField('destination'); setPickerMember(null); }}>
                      <span className="anim-target" key={creditKey}>{destination ? renderAccountValue(destination) : <span className={styles.pickerPlaceholder}>Select account</span>}</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className={styles.fieldGroup}>
                  <span className={styles.fieldLabel}>Paid To</span>
                  <button type="button" className={`${styles.pickerTrigger} ${errors.destination ? styles.fieldError : ''} ${paidToKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayPaidTo(); setPickerField('destination'); setPickerMember(null); }}>
                    <span className="anim-target" key={paidToKey}>{destination ? renderAccountValue(destination) : <span className={styles.pickerPlaceholder}>Select account</span>}</span>
                  </button>
                  {errors.destination && <span className={styles.errorText}>{errors.destination}</span>}
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className={`${styles.slideField} ${styles.slideOpen}`}>
            <div className={styles.slideInner}>
              <div className={styles.fieldGroup}>
                <span className={styles.fieldLabel}>{tab === 'loan' && loanAction === 'lend' ? 'Lender Account' : 'Source Account'}</span>
                <button type="button" className={`${styles.pickerTrigger} ${errors.source ? styles.fieldError : ''} ${sourceKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replaySource(); setPickerField('source'); setPickerMember(null); }}>
                  <span className="anim-target" key={sourceKey}>{source ? renderAccountValue(source) : <span className={styles.pickerPlaceholder}>Select account</span>}</span>
                </button>
                {errors.source && <span className={styles.errorText}>{errors.source}</span>}
              </div>
            </div>
          </div>
          <div className={`${styles.slideField} ${tab === 'loan' || tab === 'transfer' ? styles.slideOpen : ''}`}>
            <div className={styles.slideInner}>
              <div className={styles.fieldGroup}>
                <span className={styles.fieldLabel}>{tab === 'loan' && loanAction === 'lend' ? 'Borrower Account' : 'Destination Account'}</span>
                <button type="button" className={`${styles.pickerTrigger} ${errors.destination ? styles.fieldError : ''} ${destKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayDest(); setPickerField('destination'); setPickerMember(null); }}>
                  <span className="anim-target" key={destKey}>{destination ? renderAccountValue(destination) : <span className={styles.pickerPlaceholder}>Select account</span>}</span>
                </button>
                {errors.destination && <span className={styles.errorText}>{errors.destination}</span>}
              </div>
            </div>
          </div>
        </>
      )}
      <FormTextarea label="Description" placeholder="What's this for?" value={description} maxLength={200} id="tx-description" onChange={(e) => { setDescription(e.target.value); clearError('description'); }} />
      {errors.description && <span className={styles.errorText}>{errors.description}</span>}
      {tab !== 'loan' && (
        <div className={styles.fieldGroup}>
          <span className={styles.fieldLabel}>Tag (optional)</span>
          <button type="button" className={`${styles.pickerTrigger} ${tagName ? styles.pickerHasValue : ''} ${tagKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayTag(); setShowTagPicker(true); }}>
            <span className="anim-target" key={tagKey}>{tagName ? <><span className={styles.pickerValue}>{tagName}</span><span className={styles.pickerArrow}>{'\u25BE'}</span></> : <span className={styles.pickerPlaceholder}>Select tag (optional)</span>}</span>
          </button>
        </div>
      )}
      {txError && <span className={styles.errorText}>{txError}</span>}
    </>
  );
}
