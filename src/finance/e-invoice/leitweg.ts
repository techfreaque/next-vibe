/**
 * Leitweg-ID: the address German public bodies require as buyer reference
 * (BT-10). Form and check digits after the KoSIT "Leitweg-ID
 * Formatspezifikation": coarse address, optional fine address, two check
 * digits by ISO/IEC 7064 MOD 97-10.
 */

const LEITWEG_ID = /^\d{2,12}(?:-[A-Z0-9]{1,30})?-\d{2}$/iu;

/** Shaped like a Leitweg-ID, whether or not its check digits add up. */
export function looksLikeLeitwegId(value: string): boolean {
  return LEITWEG_ID.test(value.trim());
}

export function isLeitwegId(value: string): boolean {
  if (!looksLikeLeitwegId(value)) {
    return false;
  }
  let remainder = 0;
  for (const char of value.trim().replaceAll("-", "")) {
    // A letter counts as 10 to 35, so it adds two decimal digits.
    const number = Number.parseInt(char, 36);
    remainder = (remainder * (number > 9 ? 100 : 10) + number) % 97;
  }
  return remainder === 1;
}
