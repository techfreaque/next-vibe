/**
 * Names of the `{{placeholders}}` still standing in a rendered text, without
 * duplicates. A rendered mail must have none: each one is a value the text
 * needs and its caller did not pass.
 */
export function findUnfilledPlaceholders(text: string): string[] {
  return [
    ...new Set(
      [...text.matchAll(/\{\{\s*([\w.]+)\s*\}\}/gu)].map((match) => match[1]),
    ),
  ];
}
