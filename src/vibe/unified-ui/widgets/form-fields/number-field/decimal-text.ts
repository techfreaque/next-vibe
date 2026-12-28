/** The number behind an exact decimal text; NaN when it is not one. */
export function decimalTextValue(
  text: string | null | undefined,
): number | undefined {
  if (text === null || text === undefined || text.trim() === "") {
    return undefined;
  }
  return /^-?\d+(\.\d+)?$/u.test(text.trim()) ? Number(text) : Number.NaN;
}
