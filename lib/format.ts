/* Fixed-locale number formatting. A fixed locale avoids server/browser hydration mismatches. */
const numberFormat = new Intl.NumberFormat("en-US");

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}
