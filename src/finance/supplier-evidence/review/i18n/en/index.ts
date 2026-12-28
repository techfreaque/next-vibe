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

  approve_to_draft: "Approve to draft bill",
  reject: "Reject document",
  save_corrections: "Save corrections",

  tags: {
    finance: "Finance",
    suppliers: "Suppliers",
    review: "Document review",
    ubl: "UBL e-invoice",
  },

  provenance: {
    ubl_xml: "UBL XML",
    vendor_directory_match: "Supplier directory",
    manual_correction: "Manual correction",
    extracted_unverified: "Unverified extraction",
    missing: "Missing",
  },

  reasons: {
    missing_supplier_name: "Missing supplier name",
    missing_document_number: "Missing document number",
    missing_issue_date: "Missing issue date",
    missing_total_amount: "Missing total amount",
    missing_currency: "Missing currency",
    missing_lines: "Missing line items",
    line_sum_mismatch: "Line sum does not match subtotal",
    tax_total_mismatch: "Subtotal + tax does not match total",
    payable_total_mismatch: "Payable total mismatch",
    tax_subtotal_mismatch: "Tax subtotals mismatch",
    line_price_mismatch: "Line quantity × unit price mismatch",
    buyer_vat_mismatch: "Buyer VAT ID does not match company",
    unresolved_supplier: "Supplier not matched in supplier directory",
    possible_duplicate: "Possible duplicate bill detected",
    low_extraction_confidence: "Low extraction confidence",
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
    ublXml: "UBL 2.1 XML payload",
    ublXmlPlaceholder:
      "Paste UBL 2.1 Invoice or CreditNote XML or upload a .xml file...",
    supplierName: "Supplier name",
    supplierVatNumber: "Supplier VAT number",
    supplierRegistrationNumber: "Supplier registration ID",
    supplierIban: "Supplier IBAN",
    matchedVendorId: "Matched supplier",
    documentNumber: "Document number",
    issueDate: "Issue date",
    dueDate: "Due date",
    currency: "Currency",
    subtotal: "Subtotal (net)",
    taxAmount: "Tax amount",
    totalAmount: "Total amount (gross)",
    extractedLines: "Line items (JSON)",
    rawConfidenceHints: "Extraction confidence hints (JSON)",
    forceDuplicate: "Allow duplicate intake",
    reviewId: "Review item",
    action: "Review action",
    expectedRevision: "Expected revision",
    correctionReason: "Correction reason",
    resolutionNote: "Resolution note",
    search: "Search",
    limit: "Limit",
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
    intakeAction: "Add document",
    reviewAction: "Check",
    openBill: "Open draft bill",
    refresh: "Apply filters",
    selectCompany: "Pick a company to see its documents to check.",
    emptyTitle: "Nothing to check",
    emptyDescription:
      "New supplier documents land here. Check them, then turn them into a bill with one click.",
    loading: "Loading review inbox...",
    confidenceLabel: "Confidence: {{percent}}%",
    duplicateAlert: "Possible duplicate of {{count}} existing bill(s)",
    revisionLabel: "Rev {{revision}}",
    sha256Label: "SHA-256: {{digest}}",
    stats: {
      pending: "To check",
      clarification: "Question open",
      approved: "Bill created",
      rejected: "Rejected",
    },
    success: {
      title: "Review inbox loaded",
      description: "Loaded supplier document review items.",
    },
  },

  intake: {
    title: "Add a supplier document",
    titleShort: "Add document",
    description:
      "Ingest an inbound UBL 2.1 XML e-invoice or an uncertain extracted supplier document into the accountant review inbox.",
    uploadXml: "Upload UBL .xml file",
    uploadReady: "Loaded {{filename}} ({{bytes}} bytes)",
    submit: "Queue for review",
    submitting: "Analyzing document...",
    back: "Back to inbox",
    openReview: "Open review item",
    reusedNotice:
      "Identical document (matching SHA-256) already queued — returning existing review item.",
    success: {
      title: "Document queued for review",
      description: "Document parsed, scored, and added to the review inbox.",
    },
  },

  resolve: {
    title: "Review & Resolve Supplier Document",
    titleShort: "Resolve Review",
    description:
      "Inspect per-field confidence, provenance, uncertainty warnings, and original XML before saving corrections, rejecting, or approving to a draft AP bill.",
    back: "Back to inbox",
    fieldConfidenceSection: "Per-field confidence & provenance",
    uncertaintySection: "Uncertainty warnings",
    duplicateSection: "Duplicate candidates",
    originalPayloadSection: "Original document payload",
    linesSection: "Extracted line items",
    correctionsSection: "Correction audit trail",
    editFieldsSection: "Verify or correct fields",
    approveButton: "Approve to draft bill",
    saveCorrectionsButton: "Save corrections",
    rejectButton: "Reject document",
    openCreatedBill: "Open draft bill",
    noLines: "No line items extracted.",
    noCorrections: "No field corrections recorded yet.",
    alreadyResolved: "This review item is already resolved ({{status}}).",
    draftCreatedBanner: "Draft AP bill created (never auto-posted to GL).",
    rejectedBanner: "Document rejected. No bill or ledger entry was created.",
    correctionsSavedBanner: "Field corrections saved (revision {{revision}}).",
    success: {
      title: "Review updated",
      description: "The review decision has been recorded.",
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
      description:
        "You do not have permission to access this company's document review inbox.",
    },
    notFound: {
      title: "Not found",
      description: "The requested review item was not found.",
    },
    server: {
      title: "Server error",
      description:
        "An unexpected error occurred while processing the document review.",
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
        "The review item was modified concurrently or already resolved.",
    },
    invalidXml: "Invalid or unsafe UBL XML payload: {{detail}}",
    missingPayload:
      "Provide either a UBL XML payload or structured document fields.",
    missingResolutionNote:
      "A resolution note is required when rejecting a document.",
    missingApprovalFields:
      "Supplier name, issue date, currency, and at least one valid line or positive total are required to approve into a draft bill.",
    invalidCurrency: "Unsupported currency code: {{currency}}",
    revisionMismatch:
      "The review item has been updated (expected revision {{expected}}, current revision {{current}}). Reload and try again.",
    alreadyResolved:
      "This review item has already been finalized and cannot be modified.",
  },
};
