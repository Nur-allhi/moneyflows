/**
 * Inline amount calculator.
 *
 * Typing `=` as the first character of a money field turns the rest of the
 * field into a small arithmetic expression. This module is intentionally
 * separate from `transactionRules`: the shared parser used on every save path
 * keeps its existing behaviour, and only a *resolved* numeric string reaches
 * it. No `eval` or `new Function` — the expression is parsed by hand.
 */
import { MAX_AMOUNT_DECIMALS, sanitizeAmountInput } from './transactionRules';

const CALC_CHARS = /^[0-9.+\-*/() ]*$/;
const MAX_EXPRESSION_LENGTH = 80;

type Token =
  | { kind: 'number'; value: number }
  | { kind: 'operator'; value: '+' | '-' | '*' | '/' }
  | { kind: 'paren'; value: '(' | ')' };

type Reader = {
  get: () => number;
  set: (position: number) => void;
};

/** True while the field is being used as an expression rather than a number. */
export function isCalculation(raw: string): boolean {
  return raw.startsWith('=');
}

/**
 * Evaluates `=5+4+1` to 10. Returns null for an incomplete expression, a bad
 * character, a malformed number, unbalanced brackets or division by zero.
 */
export function evaluateCalculation(raw: string): number | null {
  if (!isCalculation(raw)) return null;
  const source = raw.slice(1).trim();
  if (!source || source.length > MAX_EXPRESSION_LENGTH || !CALC_CHARS.test(source)) return null;

  const tokens = tokenize(source);
  if (!tokens || tokens.length === 0) return null;

  let position = 0;
  const reader: Reader = {
    get: () => position,
    set: (next) => { position = next; },
  };
  const value = parseExpression(tokens, reader);
  if (value === null || position !== tokens.length || !Number.isFinite(value)) return null;
  return roundToAmount(value);
}

/**
 * Accepts the calculator characters only once `=` is the first character.
 * Every other input goes through the unchanged amount sanitizer, so ordinary
 * number typing behaves exactly as before.
 */
export function sanitizeCalculatorInput(raw: string): string {
  if (!isCalculation(raw)) return sanitizeAmountInput(raw);
  const body = raw.slice(1).replace(/[^0-9.+\-*/() ]/g, '').slice(0, MAX_EXPRESSION_LENGTH);
  return `=${body}`;
}

/** The number a save should use: the result when valid, otherwise the raw text. */
export function resolveAmountInput(raw: string): string {
  const result = evaluateCalculation(raw);
  return result === null ? raw : String(result);
}

function tokenize(source: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    if (char === undefined) break;
    if (char === ' ') { i += 1; continue; }
    if ((char >= '0' && char <= '9') || char === '.') {
      let end = i;
      while (end < source.length) {
        const next = source[end];
        if (next === undefined || !((next >= '0' && next <= '9') || next === '.')) break;
        end += 1;
      }
      const value = Number(source.slice(i, end));
      if (!Number.isFinite(value)) return null;
      tokens.push({ kind: 'number', value });
      i = end;
      continue;
    }
    if (char === '+' || char === '-' || char === '*' || char === '/') {
      tokens.push({ kind: 'operator', value: char });
      i += 1;
      continue;
    }
    if (char === '(' || char === ')') {
      tokens.push({ kind: 'paren', value: char });
      i += 1;
      continue;
    }
    return null;
  }
  return tokens;
}

function parseExpression(tokens: Token[], reader: Reader): number | null {
  let left = parseTerm(tokens, reader);
  if (left === null) return null;
  while (reader.get() < tokens.length) {
    const token = tokens[reader.get()];
    if (!token || token.kind !== 'operator' || (token.value !== '+' && token.value !== '-')) break;
    reader.set(reader.get() + 1);
    const right = parseTerm(tokens, reader);
    if (right === null) return null;
    left = token.value === '+' ? left + right : left - right;
  }
  return left;
}

function parseTerm(tokens: Token[], reader: Reader): number | null {
  let left = parseFactor(tokens, reader);
  if (left === null) return null;
  while (reader.get() < tokens.length) {
    const token = tokens[reader.get()];
    if (!token || token.kind !== 'operator' || (token.value !== '*' && token.value !== '/')) break;
    reader.set(reader.get() + 1);
    const right = parseFactor(tokens, reader);
    if (right === null) return null;
    if (token.value === '/' && right === 0) return null;
    left = token.value === '*' ? left * right : left / right;
  }
  return left;
}

function parseFactor(tokens: Token[], reader: Reader): number | null {
  const token = tokens[reader.get()];
  if (!token) return null;
  if (token.kind === 'number') {
    reader.set(reader.get() + 1);
    return token.value;
  }
  if (token.kind === 'paren' && token.value === '(') {
    reader.set(reader.get() + 1);
    const value = parseExpression(tokens, reader);
    const close = tokens[reader.get()];
    if (value === null || !close || close.kind !== 'paren' || close.value !== ')') return null;
    reader.set(reader.get() + 1);
    return value;
  }
  return null;
}

function roundToAmount(value: number): number {
  const factor = 10 ** MAX_AMOUNT_DECIMALS;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}
