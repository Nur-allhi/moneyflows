import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { ExportRangeSheet } from '../components/ExportRangeSheet';
import { resolveExportRange, type ExportPreset, type ExportRange } from '../utils/exportRange';

/**
 * Holds the picker state for one ledger screen. The returned `sheet` can be
 * rendered anywhere in that screen; the callback receives the resolved range.
 */
export function useExportRange(onDownload: (range: ExportRange) => void): {
  openSheet: () => void;
  sheet: ReactNode;
} {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<ExportPreset>('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const range = useMemo(
    () => resolveExportRange(preset, customStart, customEnd),
    [preset, customStart, customEnd],
  );
  const openSheet = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const download = useCallback(() => {
    close();
    onDownload(range);
  }, [close, onDownload, range]);

  const sheet = (
    <ExportRangeSheet
      isOpen={open}
      onClose={close}
      onDownload={download}
      preset={preset}
      setPreset={setPreset}
      customStart={customStart}
      setCustomStart={setCustomStart}
      customEnd={customEnd}
      setCustomEnd={setCustomEnd}
      valid={range.valid}
    />
  );

  return { openSheet, sheet };
}
