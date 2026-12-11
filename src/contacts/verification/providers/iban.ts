/**
 * Czech account numbers to IBAN (CZkk BBBB PPPPPP NNNNNNNNNN). Pure.
 */

function letterValue(char: string): string {
  const code = char.charCodeAt(0);
  return code >= 65 && code <= 90 ? String(code - 55) : char;
}

/** ISO 7064 mod 97 over a long numeric string. */
function mod97(digits: string): number {
  let remainder = 0;
  for (const digit of digits) {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder;
}

export function ibanFromBban(country: string, bban: string): string {
  const rearranged = `${bban}${country}00`
    .split("")
    .map((char) => letterValue(char))
    .join("");
  const check = 98 - mod97(rearranged);
  return `${country}${String(check).padStart(2, "0")}${bban}`;
}

/** Czech domestic account (prefix-number/bank code) to IBAN; null when malformed. */
export function czechAccountToIban(
  prefix: string | null | undefined,
  number: string,
  bankCode: string,
): string | null {
  const cleanPrefix = (prefix ?? "").trim();
  const cleanNumber = number.trim();
  const cleanBank = bankCode.trim();
  if (
    !/^\d{0,6}$/u.test(cleanPrefix) ||
    !/^\d{1,10}$/u.test(cleanNumber) ||
    !/^\d{4}$/u.test(cleanBank)
  ) {
    return null;
  }
  return ibanFromBban(
    "CZ",
    `${cleanBank}${cleanPrefix.padStart(6, "0")}${cleanNumber.padStart(10, "0")}`,
  );
}

/** True when the IBAN check digits are right. */
export function isValidIban(iban: string): boolean {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{8,30}$/u.test(iban)) {
    return false;
  }
  const rearranged = `${iban.slice(4)}${iban.slice(0, 4)}`
    .split("")
    .map((char) => letterValue(char))
    .join("");
  return mod97(rearranged) === 1;
}
