import { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { BottomSheet } from './BottomSheet';
import { DatePicker } from '../../components/ui/date-picker';
import { EXPORT_PRESETS, type ExportPreset } from '../utils/exportRange';
import styles from './ExportRangeSheet.module.css';

export interface ExportRangeSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onDownload: () => void;
  preset: ExportPreset;
  setPreset: (preset: ExportPreset) => void;
  customStart: string;
  setCustomStart: (value: string) => void;
  customEnd: string;
  setCustomEnd: (value: string) => void;
  valid: boolean;
}

const TITLE = 'Export period';

/** One chooser shared by the member, group, tag and other-ledger PDF buttons.
 *  Desktop uses the app modal; phones get the bottom-sheet counterpart. */
export function ExportRangeSheet(props: ExportRangeSheetProps) {
  const {
    isOpen, onClose, onDownload,
    preset, setPreset, customStart, setCustomStart, customEnd, setCustomEnd, valid,
  } = props;
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 1024);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const content = (
    <div className={styles.content} data-testid="export-range-sheet">
      <p className={styles.description}>Choose which dates to include in the PDF. Current search and filters still apply.</p>
      <div className={styles.chipRow} role="group" aria-label="Export period">
        {EXPORT_PRESETS.map((option) => (
          <button
            key={option.key}
            type="button"
            data-testid={`export-range-preset-${option.key}`}
            className={`${styles.chip} ${preset === option.key ? styles.chipActive : ''}`}
            aria-pressed={preset === option.key}
            onClick={() => setPreset(option.key)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {preset === 'custom' && (
        <div className={styles.dateRow}>
          {/* BUG-51: DatePicker must not sit inside a <label> — the implicit
              control double-toggles the popover. Caption spans are visual only. */}
          <div className={styles.dateField} data-testid="export-range-custom-start">
            <span className={styles.dateLabel}>From</span>
            <DatePicker value={customStart} onChange={setCustomStart} />
          </div>
          <div className={styles.dateField} data-testid="export-range-custom-end">
            <span className={styles.dateLabel}>To</span>
            <DatePicker value={customEnd} onChange={setCustomEnd} />
          </div>
        </div>
      )}
      {!valid && <p className={styles.error} role="alert">The end date must be on or after the start date.</p>}
    </div>
  );

  const footer = (
    <div className={styles.footer} data-testid="export-range-footer">
      <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
      <button
        type="button"
        className={styles.downloadBtn}
        data-testid="export-range-download"
        onClick={onDownload}
        disabled={!valid}
      >
        Download PDF
      </button>
    </div>
  );

  if (isDesktop) {
    return <Modal isOpen={isOpen} onClose={onClose} title={TITLE} footer={footer}>{content}</Modal>;
  }
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={TITLE}>
      {content}
      {footer}
    </BottomSheet>
  );
}
