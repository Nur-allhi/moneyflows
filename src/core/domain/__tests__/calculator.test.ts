import { describe, expect, it } from 'vitest';
import {
  evaluateCalculation,
  isCalculation,
  resolveAmountInput,
  sanitizeCalculatorInput,
} from '../calculator';

describe('isCalculation', () => {
  it('only treats a leading = as an expression', () => {
    expect(isCalculation('=5+4')).toBe(true);
    expect(isCalculation('5+4')).toBe(false);
    expect(isCalculation('')).toBe(false);
  });
});

describe('evaluateCalculation', () => {
  it('adds a chain of numbers (the requested case)', () => {
    expect(evaluateCalculation('=5+4+1')).toBe(10);
  });

  it('respects operator precedence and brackets', () => {
    expect(evaluateCalculation('=2+3*4')).toBe(14);
    expect(evaluateCalculation('=(2+3)*4')).toBe(20);
    expect(evaluateCalculation('=10-2-3')).toBe(5);
    expect(evaluateCalculation('=12/2*3')).toBe(18);
  });

  it('handles decimals and rounds to money precision', () => {
    expect(evaluateCalculation('=0.5+0.25')).toBe(0.75);
    expect(evaluateCalculation('=10/3')).toBe(3.33);
    expect(evaluateCalculation('=0.1+0.2')).toBe(0.3);
  });

  it('allows spaces around operators', () => {
    expect(evaluateCalculation('= 5 + 4 ')).toBe(9);
  });

  it('refuses incomplete, malformed or impossible expressions', () => {
    expect(evaluateCalculation('=5+')).toBeNull();
    expect(evaluateCalculation('=')).toBeNull();
    expect(evaluateCalculation('=8/0')).toBeNull();
    expect(evaluateCalculation('=5..5')).toBeNull();
    expect(evaluateCalculation('=(5+4')).toBeNull();
    expect(evaluateCalculation('=5+abc')).toBeNull();
    expect(evaluateCalculation('=5*')).toBeNull();
  });

  it('does not evaluate plain numbers', () => {
    expect(evaluateCalculation('100')).toBeNull();
  });
});

describe('sanitizeCalculatorInput', () => {
  it('keeps ordinary number typing exactly as before', () => {
    expect(sanitizeCalculatorInput('1a2b3')).toBe('123');
    expect(sanitizeCalculatorInput('1,000')).toBe('1000');
    expect(sanitizeCalculatorInput('100.505')).toBe('100.50');
    expect(sanitizeCalculatorInput('-500')).toBe('500');
    expect(sanitizeCalculatorInput('.5')).toBe('0.5');
    expect(sanitizeCalculatorInput('12.')).toBe('12.');
  });

  it('allows operators only after a leading =', () => {
    expect(sanitizeCalculatorInput('=5+4*2/1-3(4)')).toBe('=5+4*2/1-3(4)');
    expect(sanitizeCalculatorInput('=5+4a')).toBe('=5+4');
    expect(sanitizeCalculatorInput('==5')).toBe('=5');
  });
});

describe('resolveAmountInput', () => {
  it('returns the result for a valid expression', () => {
    expect(resolveAmountInput('=5+4+1')).toBe('10');
    expect(resolveAmountInput('=10/3')).toBe('3.33');
  });

  it('returns the raw text unchanged for invalid expressions and plain numbers', () => {
    expect(resolveAmountInput('=5+')).toBe('=5+');
    expect(resolveAmountInput('=8/0')).toBe('=8/0');
    expect(resolveAmountInput('100.50')).toBe('100.50');
  });
});
