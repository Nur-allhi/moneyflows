import { useRef } from 'react';
import { SegmentedTabs } from '../../components';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { handleFormFocus } from '../../utils/focus';
import { useReplay } from '../../hooks/useReplay';
import styles from '../TransactionFormModal.module.css';

interface Props {
  tab: string;
  setTab: (v: string) => void;
  tabs: { key: string; label: string }[];
  formFields: React.ReactNode;
  ledgerLink?: React.ReactNode | false;
  buttonLabel: string;
  handleSubmit: () => void;
  handleClose: () => void;
  closing: boolean;
  rawAmount: string;
  errors: Record<string, string>;
}

export function TransactionFormLayout(props: Props) {
  const { tab, setTab, tabs, formFields, ledgerLink, buttonLabel, handleSubmit, handleClose, closing, rawAmount, errors } = props;
  const [closeKey, replayClose] = useReplay();
  const [submitKey, replaySubmit] = useReplay();
  const [cancelKey, replayCancel] = useReplay();
  const [saveKey, replaySave] = useReplay();
  // Both layout trees mount; only the visible one becomes the trap root.
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const visibleDialog = (el: HTMLDivElement | null) => {
    if (el && el.getClientRects().length > 0) dialogRef.current = el;
  };
  useFocusTrap(dialogRef, true);
  return (
    <>
      <div className={`${styles.mobileLayout} ${closing ? styles.closing : ''}`}>
        <div className={styles.wizard} onClick={handleClose}>
          <div ref={visibleDialog} className={styles.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="New Transaction">
            <div className={styles.handle} />
            <div className={styles.header}>
              <h2>New Transaction</h2>
              <button className={`${styles.closeBtn} ${closeKey > 0 ? 'anim-twist' : ''}`} onClick={() => { replayClose(); handleClose(); }} aria-label="Close"><span className="anim-target" key={closeKey}>&times;</span></button>
            </div>
            <div className={styles.filterTabs}>
              <SegmentedTabs tabs={tabs} activeKey={tab} onChange={setTab} />
            </div>
            <div className={styles.formBody} onFocus={handleFormFocus}>
              {formFields}
              {ledgerLink}
              <button className={`${styles.submitBtn} ${submitKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replaySubmit(); handleSubmit(); }} disabled={!rawAmount || Object.keys(errors).length > 0}><span className="anim-target" key={submitKey}>{buttonLabel}</span></button>
            </div>
          </div>
        </div>
      </div>
      <div className={`${styles.desktopLayout} ${closing ? styles.closing : ''}`}>
        <div className={styles.desktopOverlay} onClick={handleClose} />
        <div ref={visibleDialog} className={styles.desktopModal} role="dialog" aria-modal="true" aria-label="New Transaction">
          <div className={styles.modalHeader}>
            <h2>New Transaction</h2>
            <button className={`${styles.closeBtn} ${closeKey > 0 ? 'anim-twist' : ''}`} onClick={() => { replayClose(); handleClose(); }} aria-label="Close"><span className="anim-target" key={closeKey}>&times;</span></button>
          </div>
          <div className={styles.modalBody}>
            <SegmentedTabs tabs={tabs} activeKey={tab} onChange={setTab} />
            {formFields}
            {ledgerLink}
          </div>
          <div className={styles.modalActions}>
            <button className={`${styles.cancelBtn} ${cancelKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replayCancel(); handleClose(); }}><span className="anim-target" key={cancelKey}>Cancel</span></button>
            <button className={`${styles.saveBtn} ${saveKey > 0 ? 'anim-pop' : ''}`} onClick={() => { replaySave(); handleSubmit(); }} disabled={!rawAmount || Object.keys(errors).length > 0}><span className="anim-target" key={saveKey}>{buttonLabel}</span></button>
          </div>
        </div>
      </div>
    </>
  );
}
