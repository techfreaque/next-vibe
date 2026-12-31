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
      submitted: "Waiting for the money",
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
    addMandate: "Add mandate",
    notAvailableTitle: "Direct debit not available",
    setupTitle: "Setup missing",
    setupMessage:
      "The bank only takes a collection file with your creditor ID and your bank account.",
    rules:
      "Tell customers {{notice}} days ahead. Business days the bank needs the file in advance: {{lead}}. A mandate lapses after {{months}} months without use.",
    markReturned: "Mark returned",
    enterCreditorId: "Enter creditor ID",
    enterIban: "Add your bank account",
    empty: "No collection files yet",
    emptyHint:
      "A customer signs a mandate, you enter it here. Then one file collects all their due invoices.",
    readyFor: "Ready to collect on {{date}}",
    nothingReady: "Nothing right now",
    setupOthers:
      "The creditor ID or the bank account is missing. An owner or admin of the company can enter both.",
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
    loaded: "Mandate loaded",
    recordDescription:
      "One mandate with its bank details, its state and everything collected with it.",
    change: "Change",
    changeTitle: "Change mandate",
    signAgain: "Add new mandate",
    lapsedTitle: "This mandate has lapsed",
    lapsedHint:
      "Nothing was collected with it for too long. Ask the customer to sign a new one.",
    revokedOn: "Revoked on {{date}}",
    nothingCollected: "Nothing collected yet",
    nothingCollectedHint:
      "The customer’s due invoices go into the next collection file.",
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
    download: "Download file",
    copy: "Copy XML",
    copied: "Copied",
    copyFailed: "Copy failed",
    created: "Collection {{number}} created",
    previewTitle: "Preview: no file created yet",
    summary: "Invoices: {{count}} · {{total}}",
    errors: {
      tooEarly:
        "The bank needs the file earlier. The first possible collection date is {{date}}.",
      noCreditorId: "Enter your SEPA creditor ID first.",
      noCompanyIban:
        "The company IBAN or BIC in the payment settings is missing or wrong.",
      nothingToCollect: "Nothing can be collected on {{date}}.",
      notFound: "This collection file does not exist.",
    },
    create: "Create collection file",
    uploadHint:
      "Download it and upload it in your online banking. Until then no money moves.",
    nothing: "No invoice can be collected on this day",
    nothingHint:
      "An invoice needs a customer with an active mandate and must be due by the collection date.",
    leftOut: "Left out: {{count}}",
    intro:
      "Choose the day and the invoices. The file goes to your bank, which takes the money from your customers’ accounts.",
    loaded: "Collection file loaded",
    recordDescription:
      "One collection file with its invoices. Download it for the bank and record what the bank sends back.",
    uploadTitle: "This file goes to your bank",
    moneyReceived: "Money received",
  },
  returned: {
    title: "Returned direct debit",
    titleShort: "Return",
    description:
      "The bank sent a direct debit back. Choose the reason from the bank statement.",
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
    question: "What does the bank say?",
    endsMandate:
      "With this reason the mandate ends. The customer has to sign a new one.",
    pickTitle: "Which invoice came back?",
    pickHint:
      "Open the collection file and press “Mark returned” next to the invoice.",
    stillPaid:
      "The invoice is still marked as paid. Undo the payment there, then it can be collected again.",
    reasons: {
      am04: "Not enough money in the account",
      md06: "Customer asked for the money back",
      ms02: "Customer refused the debit",
      ac04: "Account closed",
      md01: "No valid mandate",
      ac01: "Wrong IBAN",
      ac06: "Account blocked",
      ac13: "Private account, not allowed for B2B",
      md07: "Account holder has died",
      ms03: "Bank gives no reason",
      sl01: "Customer’s bank blocks direct debits from you",
    },
  },
  fields: {
    companyId: "Company",
    collectionDate: "Collection date",
    collectionDateHint:
      "Day the money is taken (YYYY-MM-DD). Empty means the first possible day.",
    datePlaceholder: "2026-12-31",
    rules: "Rules",
    creditorId: "Creditor ID",
    creditorIdHint:
      "Country code, check digits, business code and national ID.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Collects to",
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
      "Four characters from the bank statement, if it shows another reason.",
    reasonCodePlaceholder: "AM04",
    status: "Status",
    invoiceNumber: "Invoice",
    dueDate: "Due",
    amount: "Amount",
    mandateRevoked: "Mandate revoked",
    lastCollection: "Last collection",
    sequence: "Sequence",
    createdAt: "Created on",
    currency: "Currency",
    returnedCount: "Returned",
    revokedOn: "Revoked on",
    withReturns: "With returns",
    withReturnsHint: "Only files from which the bank sent something back.",
    collectionIdHint: "The collection file that holds the invoice.",
    invoicePaid: "Invoice paid",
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
    noCountry:
      "This company has no country yet. Enter it in the company details: direct debit works in every SEPA country.",
  },
  mandates: {
    title: "Mandates",
    description:
      "The customers who let you collect from their account, and whether their permission still holds.",
    success: "Mandates loaded",
    empty: "No mandates yet",
    emptyHint:
      "Let the customer sign the mandate form, then enter the date and the IBAN here.",
  },
};
