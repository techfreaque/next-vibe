export const translations = {
  tags: {
    payment: "payment",
    bill: "bill",
    ap: "accounts-payable",
    paymentBatch: "payment-batch",
    sepa: "sepa",
  },
  disclaimer:
    "Payment file generated for manual upload to your bank. Verify IBANs and amounts in your bank portal before authorizing execution.",
  enums: {
    batchStatus: {
      DRAFT: "Draft",
      PENDING_APPROVAL: "Pending approval",
      APPROVED: "Approved",
      EXPORTED: "Exported",
      CANCELLED: "Cancelled",
    },
    approvalAction: {
      approve: "Approve batch",
      reject: "Reject batch",
      cancel: "Cancel batch",
    },
    exportFormat: {
      sepa_pain001: "SEPA pain.001.001.03 XML",
      csv: "CSV payment summary",
      json: "JSON payment summary",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "The payout account for bill {{billNumber}} changed. Check the supplier IBAN in Audit Checks before releasing this payment.",
    validation: {
      title: "Validation error",
      description: "Check the payment batch fields and try again.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to manage payment batches.",
    },
    forbidden: {
      title: "Access denied",
      description: "You do not have permission for this payment batch action.",
    },
    notFound: {
      title: "Not found",
      description: "Payment batch or bill was not found.",
    },
    conflict: {
      title: "Conflict",
      description: "The payment batch state prevents this action.",
    },
    server: {
      title: "Server error",
      description: "Could not process the payment batch. Try again.",
    },
    unknown: {
      title: "Unknown error",
      description: "An unexpected error occurred.",
    },
    network: {
      title: "Network error",
      description: "Check your connection and try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes.",
    },
    emptyItems: "Select at least one approved bill to prepare a payment batch.",
    duplicateBillInRequest:
      "Bill {{billId}} is listed more than once in this batch.",
    billNotFound: "Bill {{billId}} was not found in this company.",
    billNotApproved:
      "Bill {{billNumber}} has status {{status}} and must be APPROVED before inclusion in a payment batch.",
    mixedCurrencies:
      "All bills in a payment batch must share a single currency (found {{first}} and {{other}}).",
    billZeroOpenAmount:
      "Bill {{billNumber}} has no remaining open balance to pay.",
    amountExceedsOpen:
      "Requested amount {{requested}} for bill {{billNumber}} exceeds its open balance of {{open}}.",
    billInActiveBatch:
      "Bill {{billNumber}} is already included in active payment batch {{batchNumber}}.",
    missingDebtorIban:
      "Provide a debtor IBAN or configure company bank details first.",
    invalidDebtorIban:
      "Debtor IBAN {{iban}} is invalid (failed ISO 13616 Mod-97 check).",
    invalidDebtorBic: "Debtor BIC {{bic}} is invalid.",
    missingCreditorIban: "Provide a creditor IBAN for bill {{billNumber}}.",
    invalidCreditorIban:
      "Creditor IBAN {{iban}} for bill {{billNumber}} is invalid (failed ISO 13616 Mod-97 check).",
    invalidCreditorBic:
      "Creditor BIC {{bic}} for bill {{billNumber}} is invalid.",
    selfApprovalForbidden:
      "Maker-checker violation: the user who prepared this batch cannot approve or reject it. Another company admin must review it.",
    staleRevision:
      "This payment batch was modified by another request (expected revision {{expected}}, current revision {{current}}). Reload and try again.",
    invalidStatusTransition:
      "Action {{action}} is not allowed while batch status is {{status}}.",
    billChangedSincePrep:
      "Bill {{billNumber}} is no longer eligible (status {{status}}, open balance {{open}}, batch amount {{amount}}).",
    exportRequiresApproved:
      "Payment batch must be approved before exporting (current status: {{status}}).",
    sepaRequiresEur:
      "SEPA pain.001.001.03 export requires EUR currency (batch currency is {{currency}}). Use CSV or JSON export instead.",
    invalidExecutionDate:
      "Enter a valid requested execution date (YYYY-MM-DD).",
  },
  list: {
    title: "Payment batches",
    titleShort: "Payment batches",
    description:
      "Prepare, approve, and export supplier mass payment batches before bank upload.",
    success: {
      title: "Payment batches loaded",
      description: "Payment batches retrieved successfully.",
    },
    fields: {
      companyId: {
        label: "Company",
        description: "Filter payment batches by company",
      },
      status: {
        label: "Status",
        description: "Filter payment batches by approval status",
        placeholder: "All statuses",
      },
      currency: {
        label: "Currency",
        description: "Filter by 3-letter ISO currency code",
        placeholder: "EUR",
      },
      page: {
        label: "Page",
        description: "Page number",
      },
      pageSize: {
        label: "Page size",
        description: "Number of batches per page",
      },
    },
    response: {
      totalCount: "Total batches",
      batches: "Payment batches",
      batchNumber: "Batch number",
      status: "Status",
      currency: "Currency",
      controlSum: "Control sum",
      itemCount: "Items",
      requestedExecutionDate: "Execution date",
      debtorIban: "Debtor IBAN",
      revision: "Revision",
      createdAt: "Created",
    },
    widget: {
      allStatuses: "All",
      prepareBatch: "Prepare payment batch",
      emptyTitle: "No payment batches yet",
      emptyMessage:
        "Prepare a payment batch from approved supplier bills to run maker-checker approval and export a bank file.",
      itemsCount: "{{count}} bills",
      executionDate: "Executes {{date}}",
      pageInfo: "Page {{page}} of {{total}}",
      previous: "Previous",
      next: "Next",
      allCompanies: "All companies",
    },
  },
  create: {
    title: "Prepare payment batch",
    titleShort: "Prepare batch",
    description:
      "Group approved supplier bills into a single-currency payment batch for maker-checker approval.",
    success: {
      title: "Payment batch prepared",
      description:
        "Batch prepared for review. AP bill balances and GL entries are unchanged.",
    },
    fields: {
      companyId: {
        label: "Company",
        description: "Company paying the selected supplier bills",
      },
      requestedExecutionDate: {
        label: "Requested execution date",
        description: "Target bank execution date (YYYY-MM-DD)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Debtor name",
        description: "Account holder name (defaults to company bank profile)",
        placeholder: "Acme GmbH",
      },
      debtorIban: {
        label: "Debtor IBAN",
        description: "Paying bank account IBAN (validated with Mod-97)",
        placeholder: "DE89370400440532013000",
      },
      debtorBic: {
        label: "Debtor BIC",
        description: "Optional paying bank SWIFT/BIC code",
        placeholder: "COBADEFFXXX",
      },
      billIds: {
        label: "Approved bill IDs",
        description:
          "Optional list of approved bill IDs using stored bank details",
      },
      items: {
        label: "Payment instructions",
        description:
          "Approved supplier bills with creditor IBAN, optional BIC, amount, and remittance reference",
      },
      idempotencyKey: {
        label: "Idempotency key",
        description: "Optional unique key to safely retry batch creation",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "Save as draft",
        description: "Save in DRAFT status instead of submitting for approval",
      },
      dryRun: {
        label: "Dry run preview",
        description: "Validate all bills and IBANs without saving a batch",
      },
    },
    response: {
      id: "Batch ID",
      batchNumber: "Batch number",
      status: "Status",
      currency: "Currency",
      itemCount: "Items",
      controlSum: "Control sum",
      revision: "Revision",
      dryRun: "Dry run",
      idempotentReplay: "Existing batch returned",
    },
    widget: {
      back: "Back",
      debtorSection: "Debtor account & schedule",
      billsSection: "Select approved supplier bills",
      selectCompanyFirst:
        "Select a company first to load approved supplier bills.",
      noApprovedBills: "No approved supplier bills found for this company.",
      selectBill: "Include",
      creditorIban: "Creditor IBAN",
      creditorBic: "Creditor BIC (optional)",
      remittanceInfo: "Remittance info",
      amount: "Payment amount",
      summaryTitle: "Batch summary",
      selectedCount: "Selected bills",
      controlSum: "Control sum",
      currencyLabel: "Batch currency",
      submitButton: "Prepare batch for approval",
      dryRunTitle: "Dry-run validation passed",
      dryRunMessage:
        "{{count}} bills validated totaling {{total}}. No batch was saved.",
      idempotentReplay: "Returned existing batch for this idempotency key.",
      viewBatch: "Open payment batch",
      prepareAnother: "Prepare another batch",
      billTotalLabel: "Bill total: {{amount}}",
      noGlMutationNotice:
        "Preparing a payment batch never alters AP bill balances or general ledger entries.",
    },
  },
  get: {
    title: "Payment batch details",
    titleShort: "Batch details",
    description:
      "Inspect payment instructions, maker-checker approval status, and export history.",
    success: {
      title: "Payment batch loaded",
      description: "Payment batch details retrieved.",
    },
    fields: {
      batchId: {
        label: "Payment batch",
        description: "Payment batch identifier",
      },
    },
    response: {
      id: "Batch ID",
      batchNumber: "Batch number",
      status: "Status",
      currency: "Currency",
      debtorName: "Debtor name",
      debtorIban: "Debtor IBAN",
      debtorBic: "Debtor BIC",
      requestedExecutionDate: "Execution date",
      itemCount: "Items",
      controlSum: "Control sum",
      revision: "Revision",
      exportSha256: "Export SHA-256",
    },
    widget: {
      back: "Back",
      submit: "Load batch",
      reviewAndApprove: "Review & approve",
      exportFile: "Export payment file",
      selfApprovalNoticeTitle: "Maker-checker separation active",
      selfApprovalNoticeBody:
        "You prepared this batch. Another company admin or owner must review and approve it before export.",
      metricTotal: "Control sum",
      metricItems: "Instructions",
      metricExecutionDate: "Execution date",
      metricRevision: "Revision",
      detailsSection: "Batch details & audit trail",
      company: "Company",
      debtorName: "Debtor name",
      debtorIban: "Debtor IBAN",
      debtorBic: "Debtor BIC",
      preparedBy: "Prepared by (maker)",
      approvedBy: "Reviewed by (checker)",
      approvedAt: "Reviewed at",
      approvalNote: "Review note",
      exportedBy: "Exported by",
      exportedAt: "Exported at",
      exportSha256: "Export SHA-256",
      itemsSection: "Payment instructions",
      supplier: "Supplier",
      billNumber: "Bill number",
      creditorIban: "Creditor IBAN",
      creditorBic: "Creditor BIC",
      remittanceInfo: "Remittance info",
      endToEndId: "End-to-End ID",
      amount: "Amount",
      openAtPrep: "Open at preparation",
      notYetApproved: "Awaiting checker approval",
      notYetExported: "Not exported yet",
    },
  },
  approve: {
    title: "Review payment batch",
    titleShort: "Approve batch",
    description:
      "Maker-checker approval for a prepared payment batch. Requires a different company admin than the preparer.",
    success: {
      title: "Payment batch updated",
      description: "Batch approval decision recorded.",
    },
    fields: {
      batchId: {
        label: "Payment batch",
        description: "Payment batch identifier",
      },
      action: {
        label: "Decision",
        description: "Approve, reject, or cancel this payment batch",
      },
      expectedRevision: {
        label: "Expected revision",
        description: "Optimistic concurrency revision number",
      },
      note: {
        label: "Review note",
        description:
          "Optional audit note explaining your approval or rejection",
        placeholder: "Verified vendor IBANs and invoice totals",
      },
    },
    response: {
      id: "Batch ID",
      batchNumber: "Batch number",
      status: "Status",
      revision: "Revision",
      approvedByUserId: "Approved by",
      approvedAt: "Approved at",
      approvalNote: "Review note",
    },
    widget: {
      back: "Back",
      submitApprove: "Approve payment batch",
      submitReject: "Reject payment batch",
      submitCancel: "Cancel payment batch",
      makerCheckerNotice:
        "Approval re-verifies that every bill is still approved with sufficient open balance and records your user ID as checker.",
      selfApprovalBlocked:
        "You prepared this batch. Maker-checker rules prevent self-approval; ask another company admin to review it.",
      batchSummary: "{{batchNumber}} · {{count}} bills · {{total}}",
      viewBatch: "Back to batch",
      exportNow: "Export payment file",
    },
  },
  export: {
    title: "Export payment file",
    titleShort: "Export file",
    description:
      "Generate an ISO 20022 SEPA pain.001.001.03 XML (EUR) or structured CSV/JSON payment file for an approved batch.",
    success: {
      title: "Payment file generated",
      description: "Payment instruction file generated and digest recorded.",
    },
    fields: {
      batchId: {
        label: "Payment batch",
        description: "Approved payment batch identifier",
      },
      format: {
        label: "Export format",
        description:
          "SEPA pain.001.001.03 XML for EUR batches, or CSV/JSON summary for any currency",
      },
    },
    response: {
      batchId: "Batch ID",
      batchNumber: "Batch number",
      status: "Status",
      format: "Format",
      fileName: "File name",
      mimeType: "MIME type",
      currency: "Currency",
      itemCount: "Items",
      controlSum: "Control sum",
      sha256: "SHA-256 digest",
      content: "File content",
      disclaimer: "Bank upload notice",
      exportedAt: "Exported at",
    },
    widget: {
      back: "Back",
      generateButton: "Generate payment file",
      downloadButton: "Download {{fileName}}",
      copyButton: "Copy file content",
      copiedButton: "Copied",
      copyFailedButton: "Copy failed",
      previewButton: "Preview generated file",
      sha256Label: "SHA-256 digest",
      fileNameLabel: "File name",
      formatLabel: "Format",
      disclaimerTitle: "Manual bank upload required",
      nonEurNotice:
        "Non-EUR batches export as structured CSV or JSON payment instruction summaries.",
      viewBatch: "Back to batch",
    },
  },
};
