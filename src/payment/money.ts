/** Exact conversion for the two-decimal amounts stored in payment records. */
export function decimalToMinor(value: number | string): number | undefined {
  const digits = /^(0|[1-9]\d{0,7})(?:\.(\d{1,2}))?$/u.exec(String(value));
  if (!digits?.[1]) {
    return undefined;
  }
  return Number(digits[1]) * 100 + Number((digits[2] ?? "").padEnd(2, "0"));
}

/** Serialize integer minor units for a decimal column or a provider API. */
export function minorToDecimal(minor: number): string {
  const digits = String(Math.abs(minor)).padStart(3, "0");
  return `${minor < 0 ? "-" : ""}${digits.slice(0, -2)}.${digits.slice(-2)}`;
}
