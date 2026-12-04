import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode } from 'react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useAmountCalculator } from '../hooks/useAmountCalculator';
import { CalculationHint } from './CalculationHint';
import styles from './FormField.module.css';

interface FormFieldProps {
  label: string;
  error?: string;
  className?: string;
  children?: ReactNode;
}

export function FormField({ label, error, className = '', children }: FormFieldProps) {
  return (
    <div className={`${styles.group} ${className}`}>
      <span className={styles.label}>{label}</span>
      {children}
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function FormInput({ label, error, className = '', ...inputProps }: FormInputProps) {
  return (
    <FormField label={label} error={error} className={className}>
      <input className={styles.input} aria-label={inputProps.placeholder ? `${label} ${inputProps.placeholder}` : label} {...inputProps} />
    </FormField>
  );
}

interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function FormTextarea({ label, error, className = '', ...textareaProps }: FormTextareaProps) {
  return (
    <FormField label={label} error={error} className={className}>
      <textarea className={`${styles.input} ${styles.textarea}`} aria-label={textareaProps.placeholder ? `${label} ${textareaProps.placeholder}` : label} {...textareaProps} />
    </FormField>
  );
}

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
}

export function FormSelect({ label, error, className = '', children, ...selectProps }: FormSelectProps) {
  return (
    <FormField label={label} error={error} className={className}>
      <div className={styles.selectWrapper}>
        <select className={`${styles.input}`} aria-label={label} {...selectProps}>
          {children}
        </select>
      </div>
    </FormField>
  );
}

interface AmountInputProps {
  label: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  error?: string;
  className?: string;
}

export function AmountInput({ label, value, onChange, placeholder = '0.00', error, className = '' }: AmountInputProps) {
  const currency = useSettingsStore((s) => s.settings.currency);
  const current = value ?? '';
  const calc = useAmountCalculator({ value: current, onChange: (next) => onChange?.(next) });
  return (
    <FormField label={label} error={error} className={className}>
      <div className={styles.amountWrap}>
        <span className={styles.amountCurrency}>{currency}</span>
        <input
          className={styles.amountInput}
          type="text"
          inputMode={calc.expression ? 'text' : 'decimal'}
          placeholder={placeholder}
          aria-label={placeholder ? `${label} ${placeholder}` : label}
          value={current}
          onChange={(e) => calc.handleChange(e.target.value)}
          onBlur={calc.handleBlur}
          onKeyDown={(e) => { if (e.key === 'Enter') calc.commit(); }}
        />
      </div>
      {calc.expression && <CalculationHint preview={calc.preview} invalid={calc.invalid} />}
    </FormField>
  );
}
