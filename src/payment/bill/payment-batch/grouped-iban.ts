/** An IBAN in groups of four, as on a bank card. */
export function groupedIban(iban: string): string {
  return iban.replaceAll(/\s/g, "").replaceAll(/(.{4})(?=.)/g, "$1 ");
}
