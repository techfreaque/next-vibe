export const translations = {
  // Enum values (exact DB & API literals)
  UBL_XML: "E-invoice file",
  EMAIL_ATTACHMENT: "Email attachment",
  PDF_UPLOAD: "PDF upload",
  PHOTO_UPLOAD: "Photo upload",
  MANUAL_INTAKE: "Entered by hand",

  PENDING_REVIEW: "To check",
  NEEDS_CLARIFICATION: "Question open",
  APPROVED_TO_DRAFT: "Bill created",
  REJECTED: "Rejected",

  INVOICE: "Invoice",
  CREDIT_NOTE: "Credit note",
  RECEIPT: "Receipt",

  approve_to_draft: "Create draft bill",
  reject: "Reject",
  save_corrections: "Save changes",

  tags: {
    finance: "Finance",
    suppliers: "Suppliers",
    review: "Document review",
    ubl: "UBL e-invoice",
  },

  provenance: {
    ubl_xml: "From the e-invoice",
    vendor_directory_match: "From your contacts",
    manual_correction: "Corrected by hand",
    extracted_unverified: "Read automatically",
    missing: "Missing",
  },

  reasons: {
    missing_supplier_name: "Missing supplier name",
    missing_document_number: "Missing document number",
    missing_issue_date: "Missing issue date",
    missing_total_amount: "Missing total amount",
    missing_currency: "Missing currency",
    missing_lines: "Missing line items",
    line_sum_mismatch: "The lines do not add up to the net amount",
    tax_total_mismatch: "Net plus VAT is not the total",
    payable_total_mismatch: "The amount due is not the total",
    tax_subtotal_mismatch: "The VAT amounts do not add up",
    line_price_mismatch: "Quantity × price does not match the line",
    buyer_vat_mismatch: "The VAT number on it is not yours",
    unresolved_supplier: "Supplier is not in your contacts yet",
    possible_duplicate: "May already be in your bills",
    low_extraction_confidence: "Some fields were hard to read",
    invalid_date: "Invalid document date",
    invalid_amount: "Invalid monetary amount",
  },

  fields: {
    companyId: "Company",
    status: "Status",
    sourceChannel: "Received via",
    documentType: "Document type",
    sourceFilename: "Filename",
    sourceMimeType: "MIME type",
    ublXml: "Content of the XML file",
    ublXmlPlaceholder: "Paste the XML here",
    supplierName: "Supplier name",
    supplierVatNumber: "Supplier VAT number",
    supplierRegistrationNumber: "Supplier registration ID",
    supplierIban: "Supplier IBAN",
    matchedVendorId: "Matched supplier",
    documentNumber: "Document number",
    issueDate: "Issue date",
    dueDate: "Due date",
    currency: "Currency",
    subtotal: "Net amount",
    taxAmount: "VAT",
    totalAmount: "Total",
    extractedLines: "Lines",
    rawConfidenceHints: "How sure each field is",
    forceDuplicate: "Add it even if it is already here",
    reviewId: "Document",
    action: "Decision",
    expectedRevision: "Version",
    correctionReason: "Reason for the change",
    resolutionNote: "Note",
    search: "Search",
    limit: "Limit",
    problems: "What to check",
    datePlaceholder: "2026-12-31",
    lineDescription: "Item",
    quantity: "Quantity",
    unitPrice: "Unit price",
  },

  list: {
    page: "Page",
    title: "Supplier documents to check",
    titleShort: "To check",
    anyStatus: "Any status",
    anyChannel: "Any source",
    searchPlaceholder: "Supplier, number, file or amount",
    description:
      "Bills and receipts from suppliers that need a quick look before they become a bill.",
    emptyTitle: "Nothing to check",
    emptyDescription:
      "New supplier documents land here. Check them, then turn them into a bill with one click.",
    success: {
      title: "Review inbox loaded",
      description: "Loaded supplier document review items.",
    },
  },

  intake: {
    fromMail: "From the mail attachment",
    title: "Add an e-invoice",
    titleShort: "Add e-invoice",
    description:
      "Choose the e-invoice your supplier sent you. You check it before it becomes a bill.",
    chooseFile: "Choose e-invoice file",
    replaceFile: "Choose another file",
    fileHint: "XML (XRechnung, Peppol) or ZUGFeRD PDF. Or drag it here.",
    more: "No file? Type the details",
    submit: "Read document",
    submitting: "Reading the document...",
    back: "Back to the list",
    openReview: "Check now",
    reusedNotice: "You already added this file. Here it is.",
    success: {
      title: "Document added",
      description: "Check it now, or later under “To check”.",
    },
  },

  resolve: {
    documentTitle: "Supplier document",
    documentTitleShort: "Document",
    documentDescription: "A bill or receipt from a supplier, as we read it.",
    title: "Check document",
    titleShort: "Check",
    description: "Correct what is wrong, then turn it into a draft bill.",
    back: "Back to the list",
    problems: "Please check",
    duplicate: "This may already be one of your bills.",
    openDuplicate: "Open the other bill",
    creditNoteTitle: "This is a credit note, not a bill to pay.",
    creditNoteHint:
      "Record it as a credit note, then reject it here with a short note.",
    recordCreditNote: "Record credit note",
    linesSection: "Lines",
    noLines: "No lines were read. The bill gets one line with the total.",
    more: "More about the supplier",
    noteHint: "Needed when you reject.",
    approveButton: "Create draft bill",
    saveCorrectionsButton: "Save changes",
    rejectButton: "Reject",
    openCreatedBill: "Open bill",
    draftCreatedBanner:
      "The draft bill is ready. Nothing is booked until you approve it.",
    rejectedBanner: "Rejected. No bill was created.",
    correctionsSavedBanner: "Changes saved.",
    fieldConfidenceSection: "How this was read",
    confidenceLabel: "{{percent}}% sure",
    originalPayloadSection: "Original file",
    correctionsSection: "Changes",
    success: {
      title: "Done",
      description: "The document is up to date.",
    },
  },

  errors: {
    validation: {
      title: "Validation failed",
      description: "Check the submitted document fields and try again.",
    },
    network: {
      title: "Network error",
      description: "Could not reach the server.",
    },
    unauthorized: {
      title: "Authentication required",
      description: "Please sign in to continue.",
    },
    forbidden: {
      title: "Access denied",
      description: "You may not see this company's documents.",
    },
    notFound: {
      title: "Not found",
      description: "This document no longer exists.",
    },
    server: {
      title: "Server error",
      description: "The document could not be processed. Please try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved review changes.",
    },
    conflict: {
      title: "Conflict",
      description:
        "Someone changed this document in the meantime. Open it again.",
    },
    invalidXml:
      "This file is not a readable e-invoice. Ask your supplier to send it again. ({{detail}})",
    unreadableFile:
      "This file cannot be read. Choose an XML or PDF file up to 2 MB.",
    noInvoiceData:
      "This file carries no e-invoice data, only a picture or text. Ask your supplier for an XRechnung or ZUGFeRD invoice, or add it under supplier invoices.",
    missingPayload: "Choose a file or type the details.",
    missingResolutionNote: "Write a short note why you reject it.",
    missingApprovalFields:
      "For a bill we need supplier, issue date, currency and a total above zero.",
    invalidCurrency: "We do not support the currency {{currency}}.",
    revisionMismatch:
      "Someone changed this document in the meantime. Open it again.",
    alreadyResolved: "This document is already done.",
  },
};
