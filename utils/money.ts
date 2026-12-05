// Convert displayed decimal USD amounts into integer cents for comparisons.
export function cents(value: string): number {
  const normalized = value.trim().replace(/[$,]/g, '');
  if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) throw new Error('Invalid monetary amount');
  const negative = normalized.startsWith('-');
  const [whole, fraction = ''] = normalized.replace(/^-/, '').split('.');
  const result = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(result)) throw new Error('Amount out of range');
  return negative ? -result : result;
}
