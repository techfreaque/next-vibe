export const translations = {
  search: "Search by supplier, email, number or amount",
  page: "Page",
  noMatches: "No receipts match your search.",
  taxPending:
    "Supplier tax is unknown. Confirm the documented amount before receiving or posting this bill.",
  confirmTax: "Confirm supplier tax",
  confirmTaxHint: "Enter zero only if the supplier document confirms zero tax.",
  title: "Supplier bills from email",
  description: "Review invoices and receipts and open linked supplier bills.",
  tag: "Email invoices",
  company: "Company",
  selectCompany: "Select a company",
  empty: "There are no receipts to review.",
  vendor: "Supplier",
  reference: "Document number",
  date: "Document date",
  currency: "Currency",
  gross: "Gross amount",
  tax: "Tax amount",
  ready: "Ready to record",
  review: "Needs review",
  posted: "Bill linked",
  missingFields: "Could not identify all required fields",
  conflictingDocuments:
    "The document details conflict with another document or bill.",
  unsupportedContent: "Attachment is unsupported or incomplete",
  aiReviewRequested: "Assisted review requested",
  evidence: "View evidence",
  file: "File",
  approve: "Save bill draft",
  approveTitle: "Review receipt",
  manual:
    "Enter the supplier document number, date, currency and totals from the attachment.",
  openBill: "Open bill",
  createBill: "Record bill",
  back: "Back",
  syncTitle: "Read supplier mailbox",
  syncDescription:
    "Scan the configured folder and draft bills from trusted, complete documents.",
  previewScan: "Preview mailbox",
  applyScan: "Scan and save drafts",
  newDraftCount: "New draft candidates",
  existingCount: "Already linked or recorded",
  dryRun: "Preview only",
  limit: "Maximum messages",
  scanned: "Scanned",
  readyCount: "Draft candidates",
  linkedCount: "Bills linked",
  reviewCount: "Needs review",
  persisted: "Saved",
  skipped: "Skipped",
  flagged: "Flagged",
  attachmentDescription:
    "Download the original supplier invoice or receipt attached to a reviewed email.",
  attachmentTitle: "Download evidence",
  download: "Download",
  errors: {
    disabled: "Bill mailbox is disabled for this session.",
    configuration: "Check the mailbox and supplier bindings.",
    read: "Could not complete the mailbox request.",
    forbidden: "You do not have access to this company’s evidence.",
    fields: "Enter the missing document fields.",
    conflict: "The receipt was changed or conflicts with a supplier bill.",
    conflictReasons: {
      billDeleted: "The bill created from this receipt was deleted.",
      taxMismatch: "The confirmed tax differs from the tax on the booked bill.",
      noBillYet:
        "This receipt has no bill yet. Approve it first, then confirm the tax.",
      needsReview: "This receipt needs review before it can become a bill.",
    },
  },
  success: {
    title: "Mailbox request completed",
    description: "The result is ready to review.",
  },
  billDescription: "Supplier invoice received by email",
  fileIndex: "File number",
  reasonsTitle: "Why mail intake did not run",
  noticesTitle: "Worth checking",
  blocked: "Mail intake is blocked. {{reasons}}",
  reasons: {
    notProduction:
      "Mail intake only reads the mailbox on the production server.",
    intakeDisabled:
      "Mail intake is switched off on this server (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "The mailbox login is missing (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing: "No user is set to run mail intake (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch:
      "Mail intake runs as one configured user, and that is not you.",
    noBindings:
      "No supplier has a mail sender yet. Add one on the supplier page.",
    noCostBindings:
      "No provider supplier has a mail sender with a cost document type.",
    noAutoDraft:
      "Scheduled runs only read senders set to draft bills automatically. None is.",
    invalidBindings:
      "Some mail senders were skipped: inactive supplier, unusable account or incomplete automatic draft settings.",
    loginFailed: "Could not sign in to the mailbox.",
    folderMissing:
      "The bills folder was not found in the mailbox (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "The mailbox search failed.",
    readFailed: "Reading the mailbox stopped with an error.",
    previewOnly:
      "Scheduled runs only preview until unattended saving is on (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
