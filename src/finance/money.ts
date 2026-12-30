/** Round numeric totals to the two decimal places used in reports and filings. */
export function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}
