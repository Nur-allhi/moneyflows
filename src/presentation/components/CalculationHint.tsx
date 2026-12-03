import { useSettingsStore } from '../stores/useSettingsStore';
import { formatAmountParts } from '../utils/format';
import styles from './CalculationHint.module.css';

/** The non-destructive result preview shown under a money field in expression mode. */
export function CalculationHint({ preview, invalid }: { preview: number | null; invalid: boolean }) {
  const locale = useSettingsStore((s) => s.settings.locale);
  if (invalid) {
    return <span className={`${styles.hint} ${styles.invalid}`} role="status">Finish the calculation</span>;
  }
  if (preview === null) return null;
  return (
    <span className={styles.hint} role="status">
      <span className={styles.chip}>{`= ${formatAmountParts(preview, locale, '').amount}`}</span>
    </span>
  );
}
