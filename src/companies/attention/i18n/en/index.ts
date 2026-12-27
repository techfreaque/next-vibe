/** Labels for a count: one, a few (Slavic plural) and many. */
const itemsOne = {
  overdueInvoices: "Overdue customer invoice",
  billsToApprove: "Supplier bill to approve",
  billsToPay: "Approved bill to pay",
  bankLinesToBook: "Bank line to book",
  documentsToReview: "Supplier document to review",
  mailBillsToReview: "Bill from the mailbox to check",
  expenseReportsToApprove: "Expense report to approve",
  draftJournalEntries: "Draft journal entry",
  taxFilingsDue: "Tax filing due",
  unresolvedErrors: "Unresolved error",
  openSupportTickets: "Support ticket waiting for a reply",
  subscriptionsCanceledToday: "Subscription cancelled today",
};

const items = {
  overdueInvoices: "Overdue customer invoices",
  billsToApprove: "Supplier bills to approve",
  billsToPay: "Approved bills to pay",
  bankLinesToBook: "Bank lines to book",
  documentsToReview: "Supplier documents to review",
  mailBillsToReview: "Bills from the mailbox to check",
  expenseReportsToApprove: "Expense reports to approve",
  draftJournalEntries: "Draft journal entries",
  taxFilingsDue: "Tax filings due",
  unresolvedErrors: "Unresolved errors",
  openSupportTickets: "Support tickets waiting for a reply",
  subscriptionsCanceledToday: "Subscriptions cancelled today",
};

export const translations = {
  title: "Needs attention",
  titleShort: "Attention",
  description:
    "Open work across your company: overdue invoices, bills to approve, bank lines to book and filings due.",
  tag: "attention",
  companyId: {
    label: "Company",
    description: "Company to check for open work",
  },
  response: {
    items: "Open items",
  },
  items,
  itemsFew: items,
  itemsOne,
  widget: {
    empty: "Nothing needs you right now.",
    nextDue: "Next due {{date}}",
    overdueSince: "Overdue since {{date}}",
    open: "Open",
    loading: "Checking open work…",
    selectCompany: "Pick a company to see its open work.",
  },
  success: {
    title: "Open work loaded",
    description: "Everything that needs attention",
  },
  errors: {
    unauthorized: { title: "Unauthorized", description: "Log in first" },
    validation: { title: "Invalid input", description: "Check the company" },
    forbidden: {
      title: "No access",
      description: "You are not a member of this company",
    },
    server: {
      title: "Server error",
      description: "Could not load open work",
    },
    unknown: {
      title: "Unknown error",
      description: "Something went wrong",
    },
    conflict: { title: "Conflict", description: "Data conflict" },
    network: {
      title: "Network error",
      description: "Could not reach the server",
    },
    notFound: { title: "Not found", description: "Company not found" },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes",
    },
  },
};
