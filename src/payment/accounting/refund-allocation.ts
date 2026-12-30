interface RefundAmounts {
  grossMinor: number;
  taxMinor: number;
}

export function allocateVerifiedRefund(
  original: RefundAmounts,
  used: RefundAmounts,
  grossMinor: number,
  explicitTaxMinor: number | null,
  /** The price included the VAT, so every part of it does too. */
  taxIncluded = false,
): RefundAmounts | undefined {
  const grossRemaining = original.grossMinor - used.grossMinor;
  const taxRemaining = original.taxMinor - used.taxMinor;
  const netRemaining = grossRemaining - taxRemaining;
  const taxMinor =
    explicitTaxMinor ??
    (taxRemaining === 0 || grossMinor === grossRemaining
      ? taxRemaining
      : taxIncluded
        ? Math.round((grossMinor * taxRemaining) / grossRemaining)
        : undefined);
  if (
    grossMinor <= 0 ||
    grossMinor > grossRemaining ||
    taxMinor === undefined ||
    taxMinor < 0 ||
    taxMinor > taxRemaining ||
    taxMinor > grossMinor ||
    grossMinor - taxMinor > netRemaining
  ) {
    return undefined;
  }
  return { grossMinor, taxMinor };
}
