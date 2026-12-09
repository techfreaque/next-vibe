/** Lower-case letters and digits only, so "C24 Bank" finds the ledger account "Bank C24". */
function bankKey(value: string): string {
  return value
    .toLocaleLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** The bank ledger account whose name already names this bank, if exactly one does. */
export function suggestLedgerAccount(
  accounts: readonly { id: string; name: string }[],
  bank: string,
): string | undefined {
  const words = bankKey(bank)
    .split(" ")
    .filter((word) => word.length >= 2 && word !== "bank");
  const hits = accounts.filter((row) => {
    const name = ` ${bankKey(row.name)} `;
    return (
      words.length > 0 && words.every((word) => name.includes(` ${word} `))
    );
  });
  return hits.length === 1 ? hits[0]?.id : undefined;
}

/** Next free numeric code after the company's bank accounts (1200 in a fresh chart). */
export function nextLedgerCode(codes: readonly string[]): string {
  const numbers = codes.flatMap((code) =>
    /^\d{1,10}$/u.test(code) ? [Number(code)] : [],
  );
  return numbers.length ? String(Math.max(...numbers) + 1) : "1200";
}
