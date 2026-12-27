export const translations = {
  title: "Upload supplier invoice",
  titleShort: "Upload bill",
  description:
    "Choose a PDF or a photo of the bill. Review the details before saving a draft.",
  tags: {
    finance: "finance",
    suppliers: "suppliers",
  },
  success: {
    title: "Invoice read",
    description: "Check the fields and the matching payment.",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company that received the invoice.",
    },
    vendorId: {
      label: "Supplier",
      description: "The supplier who sent the invoice.",
    },
    file: {
      label: "Bill file",
      description:
        "PDF, JPG or PNG. PDFs with text can fill in some fields. Enter the details from a photo yourself.",
    },
    filename: {
      label: "File name",
      description: "Name the original is stored under.",
    },
    debitAccountId: {
      label: "Book to account",
      description:
        "Expense account for this bill, or the prepaid balance account for top-ups. Empty uses the account of the supplier's mail sender.",
    },
    dryRun: {
      label: "Only read, do not save",
      description:
        "Shows what was read and the matching payment without saving a bill.",
    },
    reference: {
      label: "Invoice number",
      description: "Correct it if the reading was wrong.",
    },
    date: {
      label: "Invoice date",
      description: "Date printed on the invoice.",
    },
    currency: {
      label: "Currency",
      description: "Currency of the invoice.",
    },
    grossAmount: {
      label: "Total incl. tax",
      description:
        "What the supplier billed, tax included, with a dot for decimals, e.g. 119.00.",
    },
    taxAmount: {
      label: "Tax",
      description: "Tax shown on the invoice. 0 if it shows none.",
    },
    bankDraftBillId: {
      label: "Payment already booked",
      description:
        "A bill created from the bank payment that still waits for this invoice.",
    },
  },
  response: {
    extracted: "Read from the PDF",
    outcome: "Result",
    issue: "Reading problem",
    missing: "Still missing",
    billId: "Bill",
    archivedOriginalId: "Stored original",
    bankMatches: "Matching bank payments",
  },
  enums: {
    outcome: {
      preview: "Preview",
      created: "Draft bill saved",
      linked: "Linked to the bank payment",
      existing: "Already recorded",
      needsFields: "Fields missing",
    },
    issue: {
      missingFields: "Not every field could be read. Fill in the rest.",
      conflictingDocuments:
        "The PDF holds conflicting amounts or more than one document.",
      unreadable: "Enter or check the details against the original.",
      incomplete: "The PDF has more than five pages. Check the amounts.",
    },
    missing: {
      reference: "Invoice number",
      date: "Invoice date",
      currency: "Currency",
      grossAmount: "Total",
      taxAmount: "Tax",
      debitAccountId: "Account",
    },
    matchKind: {
      exact: "Same amount",
      fx: "Same amount after currency conversion",
      bankDraft: "Booked from the bank, waiting for this invoice",
    },
  },
  widget: {
    dropHint:
      "Drop a PDF, JPG or PNG here. Dates and amounts are read from PDFs with text. From a photo, you type them in.",
    otherFile: "Choose another file",
    choose: "Choose the bill",
    submitPreview: "Read the bill",
    submitSave: "Save draft bill",
    noMatches:
      "No open bank payment of this supplier fits the amount and date yet.",
    openBill: "Open bill",
    openBankLine: "Reconcile payment",
    daysAfter: "{{days}} days after the invoice",
    daysBefore: "{{days}} days before the invoice",
    sameDay: "Same day as the invoice",
    back: "Back",
    missingHint: "Fill in the missing fields and read again.",
    readTitle: "What the invoice says",
    paymentTitle: "Bank payment",
  },
  errors: {
    validation: {
      title: "Check the invoice",
      description: "One or more fields are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to upload supplier invoices.",
    },
    forbidden: {
      title: "No access",
      description: "You need to manage this company's documents to do this.",
    },
    notFound: {
      title: "Not found",
      description:
        "The supplier, account or bill does not exist in this company.",
    },
    server: {
      title: "Server error",
      description: "The invoice could not be processed. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Conflicts with a bill",
      description:
        "A bill with this number already exists with other amounts, or a payment from the bank waits for it. Pick that payment.",
    },
    notPdf: "Choose a PDF, JPG or PNG of the bill.",
    tooLarge: "The PDF is larger than 2 MB.",
    vendorNotFound:
      "This supplier does not exist or belongs to another company.",
    accountUnusable:
      "Choose an active expense account, or a prepaid balance account for top-ups.",
  },
  billDescription: "Supplier invoice uploaded as PDF",
};
