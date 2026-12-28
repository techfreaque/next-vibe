export const translations = {
  title: "Clean stored logs",
  description:
    "Remove typed text, tokens and credentials from error rows and lead links that were stored before the log filter knew them. Shows counts only.",
  failed: "The stored rows could not be cleaned.",
  complete: "Batch finished.",
  part: "What to clean",
  errorRows: "Error rows",
  leadLinks: "Lead links",
  dryRun: "Dry run",
  dryRunHelp: "Count what would change, but change nothing.",
  cursor: "Continue at",
  cursorHelp:
    "Paste the next cursor of the last batch. Leave blank for the first one.",
  scanLimit: "Rows per batch",
  checked: "Rows checked",
  typedValues: "Rows with text quoted by an error",
  links: "Rows with a private link or credential",
  changed: "Rows cleaned",
  changedMeanwhile: "Rows changed or deleted meanwhile",
  failedRows: "Rows that failed",
  stopped: "Stopped early because of",
  nextCursor: "Next cursor",
};
