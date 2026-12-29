/**
 * Accounts only the system books on. They stay in the chart and in reports,
 * but nobody is asked to choose one.
 */

/** Bridge between customer and supplier when both owe each other. Always ends at zero. */
export const OFFSET_CLEARING_ACCOUNT = {
  code: "OFFSET-CLR",
  name: "AR/AP Mutual Offset Clearing",
} as const;

export const TECHNICAL_ACCOUNT_CODES: string[] = [OFFSET_CLEARING_ACCOUNT.code];
