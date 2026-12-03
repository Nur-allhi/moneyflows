import { useCallback, useEffect, useState } from 'react';
import {
  evaluateCalculation,
  isCalculation,
  resolveAmountInput,
  sanitizeCalculatorInput,
} from '../../core/domain/calculator';
import { CALCULATION_DELAY_MS } from '../constants/config';

/**
 * Shared behaviour for every money field: after a short pause an `=...`
 * expression shows a result chip, and leaving the field turns the result into
 * the field's value. The text itself is never replaced while typing, so an
 * operator typed after a preview simply continues the expression.
 */
export function useAmountCalculator({
  value,
  onChange,
  delayMs = CALCULATION_DELAY_MS,
}: {
  value: string;
  onChange: (value: string) => void;
  delayMs?: number;
}) {
  const [preview, setPreview] = useState<number | null>(null);
  const [invalid, setInvalid] = useState(false);
  const expression = isCalculation(value);

  useEffect(() => {
    if (!isCalculation(value)) {
      setPreview(null);
      setInvalid(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const result = evaluateCalculation(value);
      setPreview(result);
      setInvalid(result === null);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  const handleChange = useCallback((raw: string) => {
    onChange(sanitizeCalculatorInput(raw));
  }, [onChange]);

  const commit = useCallback(() => {
    if (!isCalculation(value)) return;
    const resolved = resolveAmountInput(value);
    setPreview(null);
    setInvalid(false);
    if (resolved !== value) onChange(resolved);
  }, [value, onChange]);

  const handleBlur = useCallback(() => { commit(); }, [commit]);

  return { preview, invalid, expression, handleChange, handleBlur, commit };
}
