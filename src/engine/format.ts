interface CompactUnit {
  readonly threshold: number;
  readonly suffix: string;
}

const COMPACT_UNITS: readonly CompactUnit[] = [
  { threshold: 1e15, suffix: 'Q' },
  { threshold: 1e12, suffix: 'T' },
  { threshold: 1e9, suffix: 'B' },
  { threshold: 1e6, suffix: 'M' },
  { threshold: 1e3, suffix: 'K' },
];

const ONE_THOUSAND = 1e3;
const THREE_DIGITS = 100;
const TWO_DIGITS = 10;
const PERCENT = 100;
/** Two decimals at most, everywhere: a tester asked for it, and more never helped anyone read a number. */
const MAX_DECIMALS = 2;
/** Past 999Q there's no name players know: 9.33e43, like a calculator, and never JavaScript's 9.330462839736682e+28. */
const SCIENTIFIC_FROM = 1e18;
/** The smallest share a percent shows; below it, "<0.01%". */
const SMALLEST_PERCENT = 0.01;

function formatWithSignificantDigits(value: number): string {
  const decimals = value >= THREE_DIGITS ? 0 : value >= TWO_DIGITS ? 1 : 2;
  return value.toFixed(decimals);
}

function formatBelowThousand(value: number): string {
  const isWhole = Number.isInteger(value) || value >= THREE_DIGITS;
  return isWhole ? Math.floor(value).toString() : formatWithSignificantDigits(value);
}

function formatScientific(value: number): string {
  const [mantissa = '0', exponent = '0'] = value.toExponential(MAX_DECIMALS).split('e+');
  // 1e18, not 1.00e18: the trailing zeros say nothing.
  return `${Number(mantissa)}e${exponent}`;
}

function formatWithUnit(value: number): string {
  const unit = COMPACT_UNITS.find((candidate) => Math.abs(value) >= candidate.threshold);
  return unit === undefined ? formatBelowThousand(value) : `${formatWithSignificantDigits(value / unit.threshold)}${unit.suffix}`;
}

export function formatCompactNumber(value: number): string {
  return Math.abs(value) >= SCIENTIFIC_FROM ? formatScientific(value) : formatWithUnit(value);
}

function formatSmallMoney(value: number): string {
  const isWhole = Number.isInteger(value) || value >= THREE_DIGITS;
  return isWhole ? Math.floor(value).toString() : value.toFixed(2);
}

/** Money below zero (a fine bigger than the bank) reads "-$1.2B", not "$-1.2B". */
export function formatMoney(value: number): string {
  const size = Math.abs(value);
  const amount = size >= ONE_THOUSAND ? formatCompactNumber(size) : formatSmallMoney(size);
  return `${value < 0 ? '-' : ''}$${amount}`;
}

function formatSmallPercent(percent: number): string {
  return Math.abs(percent) < SMALLEST_PERCENT ? `<${SMALLEST_PERCENT}%` : `${Number(percent.toFixed(MAX_DECIMALS))}%`;
}

/** Whole percents, except under one: a 0.15% share still does something, so it says 0.15%, never 0%. */
export function formatPercent(share: number): string {
  const percent = share * PERCENT;
  const isWhole = Math.abs(percent) >= 1 || percent === 0;
  return isWhole ? `${Math.round(percent)}%` : formatSmallPercent(percent);
}

/** Visitors per 1,000: what a visitor pays is a fraction of a cent, so it's told the ad industry's way, per thousand. */
const PER_THOUSAND = 1_000;

export function formatPerThousandVisitors(amountPerVisitor: number): string {
  return `${formatMoney(amountPerVisitor * PER_THOUSAND)} per 1,000 visitors`;
}

export function formatWholeNumber(value: number): string {
  return Math.floor(value).toLocaleString('en-US');
}
