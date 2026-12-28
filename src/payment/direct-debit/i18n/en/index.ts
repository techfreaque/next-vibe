export const translations = {
  enums: {
    scheme: {
      core: "CORE (consumers and businesses)",
      b2b: "B2B (businesses only)",
    },
    mandateStatus: {
      active: "Active",
      revoked: "Revoked",
      expired: "Lapsed",
    },
    sequence: {
      first: "First collection",
      recurring: "Recurring",
    },
    itemStatus: {
      submitted: "Sent to bank",
      returned: "Returned",
    },
    mandateAction: {
      save: "Save mandate",
      revoke: "Revoke mandate",
    },
    skip: {
      noMandate: "No active mandate",
      mandateExpired: "Mandate lapsed: unused for 36 months",
      notEur: "Not in euro",
      preNotification: "Invoice too recent: the customer must be told in time",
      alreadySubmitted: "Already in a collection",
      nothingOpen: "Nothing open",
    },
  },
  tags: {
    directDebit: "direct debit",
    sepa: "SEPA",
  },
  overview: {
    title: "Direct debit",
    titleShort: "Direct debit",
    description:
      "Collect open invoices from customers who signed a SEPA mandate. Build the collection file here and upload it to your bank. The money is booked when the bank statement line is matched.",
    success: "Direct debit loaded",
    show: "Show",
    createCollection: "Create collection file",
    addMandate: "Add mandate",
    settings: "Creditor ID",
    notAvailableTitle: "Direct debit not available",
    setupTitle: "Setup missing",
    setupMessage:
      "Enter your SEPA creditor ID and your bank account (IBAN in the payment settings) before you can create a collection file.",
    rules:
      "Tell customers {{notice}} days ahead, file to the bank {{lead}} business day before, mandates lapse after {{months}} months unused.",
    change: "Change",
    revoke: "Revoke",
    markReturned: "Mark returned",
    nextTitle: "{{count}} invoices to collect on {{date}}, {{total}}",
    noMandates: "No mandates yet",
    openFile: "Open file",
    enterCreditorId: "Enter creditor ID",
    enterIban: "Add your bank account",
  },
  mandate: {
    title: "SEPA mandate",
    titleShort: "Mandate",
    description:
      "The customer's signed permission to collect from their account. Keep the signed form: the bank can ask for it.",
    success: "Mandate saved",
    submit: "Save mandate",
    revokeTitle: "Revoke mandate",
    revokeDescription:
      "No further collections under this mandate. Open invoices stay open.",
    revokeSubmit: "Revoke",
    errors: {
      notFound: "This mandate does not exist.",
      pickMandate: "Pick the mandate to revoke.",
      notActive: "This mandate is no longer active.",
      pickCustomer: "Pick the customer who signed the mandate.",
      customerNotFound: "This customer does not exist in the company.",
      badIban:
        "The IBAN is missing or wrong. Enter it here or on the customer's contact.",
      badBic: "The BIC is not valid. Leave it empty if you do not know it.",
      signedInFuture: "The signature date cannot be in the future.",
      referenceTaken:
        "Mandate reference {{reference}} is already used. Each mandate needs its own.",
      alreadyActive:
        "This customer already has an active mandate for this scheme. Change or revoke it instead.",
    },
    more: "Reference, account holder and note",
  },
  settings: {
    title: "SEPA creditor ID",
    titleShort: "Creditor ID",
    description:
      "Your creditor identifier from the national bank or tax office. It goes on every collection file.",
    success: "Saved",
    submit: "Save",
    ibanFrom: "Collections go to {{iban}} from the payment settings.",
    noIban:
      "No company IBAN yet. Add it in the payment settings, then create collection files.",
    errors: {
      badCreditorId:
        "This creditor ID is not valid. It starts with the country code and two check digits, for example DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "Collection file",
    titleShort: "Collection",
    description:
      "Takes every open invoice of customers with an active mandate, due by the collection date. Preview first, then switch preview off to create the file.",
    success: "Done",
    submit: "Calculate",
    download: "Download {{fileName}}",
    copy: "Copy XML",
    copied: "Copied",
    copyFailed: "Copy failed",
    created: "Collection {{number}} created",
    previewTitle: "Preview: no file created yet",
    summary: "{{count}} invoices, {{total}}",
    errors: {
      tooEarly:
        "The bank needs the file earlier. The first possible collection date is {{date}}.",
      noCreditorId: "Enter your SEPA creditor ID first.",
      noCompanyIban:
        "The company IBAN or BIC in the payment settings is missing or wrong.",
      nothingToCollect: "Nothing can be collected on {{date}}.",
      notFound: "This collection file does not exist in the company.",
    },
    create: "Create collection file",
    uploadHint:
      "{{count}} invoices, {{total}}. Download the file and upload it in your online banking.",
    nothing: "No invoice can be collected on this day",
    nothingHint:
      "An invoice needs a customer with an active mandate and must be due by the collection date.",
    leftOut: "Left out: {{count}}",
    intro:
      "Choose the day and the invoices. The file goes to your bank, which takes the money from your customers’ accounts.",
  },
  returned: {
    title: "Returned direct debit",
    titleShort: "Return",
    description:
      "The bank sent a collection back. Enter the reason code from the bank statement: the invoice is open again, and a closed account or missing mandate ends the mandate.",
    success: "Return recorded",
    submit: "Record return",
    done: "Return for {{invoice}} recorded",
    mandateRevoked:
      "The mandate was revoked: ask the customer for new bank details.",
    invoiceOpenAgain: "The invoice can go into the next collection.",
    revokeReason: "Returned by the bank ({{code}})",
    errors: {
      notFound: "This collection line does not exist.",
      alreadyReturned: "This collection is already marked as returned.",
    },
  },
  fields: {
    companyId: "Company",
    collectionDate: "Collection date",
    collectionDateHint:
      "Day the money is taken (YYYY-MM-DD). Empty means the first possible day.",
    datePlaceholder: "2026-12-31",
    profile: "Rules",
    rules: "Rules",
    creditorId: "Creditor ID",
    creditorIdHint:
      "Country code, check digits, business code and national ID.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Collects to",
    mandates: "Mandates",
    candidates: "Invoices for this date",
    collections: "Collection files",
    items: "Collected invoices",
    action: "Action",
    mandateId: "Mandate",
    mandateIdHint: "Empty creates a new mandate.",
    partnerId: "Customer",
    partnerIdHint: "The contact who signed the mandate.",
    scheme: "Scheme",
    schemeHint:
      "CORE works for everyone. B2B only for businesses, no refund right.",
    reference: "Mandate reference",
    referenceHint: "Printed on the signed form. Empty creates one.",
    signedOn: "Signed on",
    signedOnHint: "Date on the signed form (YYYY-MM-DD). Empty means today.",
    iban: "IBAN",
    ibanHint: "Empty takes the IBAN from the customer's contact.",
    bic: "BIC",
    debtorName: "Account holder",
    debtorNameHint: "Empty takes the customer's name.",
    revokeReason: "Reason",
    note: "Note",
    mandate: "Mandate",
    excludeInvoices: "Leave out",
    excludeInvoicesHint: "Invoice numbers to leave out, separated by commas.",
    preview: "Preview only",
    previewHint: "Shows the invoices without creating the file.",
    collectionNumber: "Collection",
    total: "Total",
    itemCount: "Invoices",
    included: "In the file",
    skipped: "Left out",
    fileName: "File",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Collection line",
    itemIdHint: "The collected invoice the bank returned.",
    reasonCode: "Reason code",
    reasonCodeHint:
      "Four characters from the bank statement, for example AM04 (no funds) or MD01 (no mandate).",
    reasonCodePlaceholder: "AM04",
    status: "Status",
    invoiceNumber: "Invoice",
    invoiceDate: "Invoice date",
    dueDate: "Due",
    amount: "Amount",
    mandateRevoked: "Mandate revoked",
    lastCollection: "Last collection",
    sequence: "Sequence",
    existingCollectionId: "Earlier collection",
    existingCollectionIdHint:
      "Returns the stored file of this collection instead of creating a new one.",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are missing or invalid.",
    },
    network: {
      title: "Network error",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to continue.",
    },
    forbidden: {
      title: "No access",
      description:
        "You need accountant, admin or owner rights in this company for direct debits.",
    },
    notFound: {
      title: "Not found",
      description: "This company does not exist.",
    },
    server: {
      title: "Something went wrong",
      description: "Nothing was saved. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something unexpected happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have changes that are not saved yet.",
    },
    conflict: {
      title: "Not possible right now",
      description: "The record changed. Reload and try again.",
    },
    notAvailable:
      "SEPA direct debit is not available for companies in {{country}}. It needs a company in a SEPA country and invoices in euro.",
  },
};
