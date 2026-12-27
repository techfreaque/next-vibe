export const WORKSPACE_ATTENTION_ALIAS = "workspace-attention" as const;

/** Every to-do the attention list can show, in display order. */
export const ATTENTION_ITEM_KEYS = [
  "overdueInvoices",
  "billsToApprove",
  "billsToPay",
  "bankLinesToBook",
  "documentsToReview",
  "mailBillsToReview",
  "expenseReportsToApprove",
  "draftJournalEntries",
  "taxFilingsDue",
  "unresolvedErrors",
  "openSupportTickets",
  "subscriptionsCanceledToday",
  "failedPayments",
] as const;

export type AttentionItemKey = (typeof ATTENTION_ITEM_KEYS)[number];

/** Tools an attention item opens. */
export const ATTENTION_TARGET_ALIASES = [
  "payment-invoice-list",
  "payment-bill-list",
  "bank-statement-lines",
  "supplier-document-review-inbox",
  "mail-bill-reviews",
  "expense-reports",
  "coa-journal-list",
  "tax-calendar",
  "error-logs",
  "support-tickets-admin",
  "subscription-admin-list",
  "payment-processor",
] as const;
