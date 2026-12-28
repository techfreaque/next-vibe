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
    emptyItems: "Choose at least one bill.",
    duplicateBillInRequest:
      "Bill {{billId}} is listed more than once in this batch.",
    billNotFound: "Bill {{billId}} was not found in this company.",
    billNotApproved:
      "Bill {{billNumber}} has status {{status}} and must be APPROVED before inclusion in a payment batch.",
    mixedCurrencies: "Pay {{first}} and {{other}} bills in separate runs.",
    billZeroOpenAmount: "Bill {{billNumber}} is already paid in full.",
    amountExceedsOpen:
      "Requested amount {{requested}} for bill {{billNumber}} exceeds its open balance of {{open}}.",
    billInActiveBatch:
      "Bill {{billNumber}} is already in payment run {{batchNumber}}.",
    missingDebtorIban:
      "We do not know which account to pay from. Enter your IBAN here, or save it once in the payment settings.",
    invalidDebtorIban:
      "Your IBAN {{iban}} is not valid. Please check it for a typo.",
    invalidDebtorBic: "Debtor BIC {{bic}} is invalid.",
    missingCreditorIban: "Enter the supplier's IBAN for bill {{billNumber}}.",
    invalidCreditorIban:
      "The supplier's IBAN {{iban}} on bill {{billNumber}} is not valid. Please check it for a typo.",
    invalidCreditorBic:
      "Creditor BIC {{bic}} for bill {{billNumber}} is invalid.",
    selfApprovalForbidden:
      "You created this run, so someone else in the company has to approve it.",
    staleRevision:
      "Someone changed this run in the meantime (version {{expected}}, now {{current}}). Load the page again.",
    invalidStatusTransition:
      "Action {{action}} is not allowed while batch status is {{status}}.",
    billChangedSincePrep:
      "Bill {{billNumber}} is no longer eligible (status {{status}}, open balance {{open}}, batch amount {{amount}}).",
    exportRequiresApproved:
      "Payment batch must be approved before exporting (current status: {{status}}).",
    sepaRequiresEur:
      "The bank file (SEPA) only works for euros. For {{currency}}, choose CSV or JSON.",
    invalidExecutionDate: "Choose the day the bank should send the money.",
  },
  list: {
    title: "Payment runs",
    titleShort: "Payment runs",
    description:
      "Pay several supplier bills with one bank file. A second person approves it first.",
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
        placeholder: "All currencies",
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
      prepareBatch: "New payment run",
      emptyTitle: "No payment runs yet",
      emptyMessage:
        "Choose the approved bills you want to pay and get one file for your bank.",
      itemsCount: "{{count}} bills",
      executionDate: "Pays on {{date}}",
      pageInfo: "Page {{page}} of {{total}}",
      previous: "Previous",
      next: "Next",
      allCompanies: "All companies",
    },
  },
  create: {
    title: "New payment run",
    titleShort: "New payment run",
    description:
      "Choose the bills to pay together. A second person approves the run before you get the bank file.",
    success: {
      title: "Payment run saved",
      description: "Nothing is paid yet. Next, another person approves it.",
    },
    fields: {
      companyId: {
        label: "Company",
        description: "Company paying the selected supplier bills",
      },
      requestedExecutionDate: {
        label: "Pay on",
        description: "The day the bank should send the money.",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Account holder",
        description: "Account holder name (defaults to company bank profile)",
        placeholder: "From your company details",
      },
      debtorIban: {
        label: "Your IBAN",
        description: "Paying bank account IBAN (validated with Mod-97)",
        placeholder: "From your company details",
      },
      debtorBic: {
        label: "Your BIC",
        description: "Optional paying bank SWIFT/BIC code",
        placeholder: "From your company details",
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
        description:
          "Keep it for yourself for now, without asking for approval.",
      },
      dryRun: {
        label: "Only check, do not save",
        description:
          "Tells you whether all bills and account numbers are fine.",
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
      debtorSection: "Pay from another account",
      billsSection: "Which bills do you want to pay?",
      selectCompanyFirst: "Choose a company to see its approved bills.",
      noApprovedBills:
        "No approved bills to pay. Approve a supplier bill first.",
      selectBill: "Include",
      creditorIban: "Supplier's IBAN",
      creditorBic: "Supplier's BIC",
      remittanceInfo: "Payment reference",
      amount: "Payment amount",
      summaryTitle: "Total",
      selectedCount: "Bills",
      controlSum: "To pay",
      currencyLabel: "Batch currency",
      submitButton: "Create payment run",
      dryRunTitle: "Everything is fine",
      dryRunMessage:
        "Bills: {{count}}, total {{total}}. Nothing is saved yet. Create the payment run below.",
      idempotentReplay: "Returned existing batch for this idempotency key.",
      viewBatch: "Open payment run",
      prepareAnother: "Prepare another batch",
      billTotalLabel: "Bill total: {{amount}}",
      noGlMutationNotice:
        "Preparing a payment batch never alters AP bill balances or general ledger entries.",
      savedAccount: "Saved with the supplier",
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
    title: "Approve or reject a payment run",
    titleShort: "Approve",
    description:
      "Someone other than the person who created the run has to approve it.",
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
        label: "Version",
        description: "Optimistic concurrency revision number",
      },
      note: {
        label: "Review note",
        description:
          "Optional audit note explaining your approval or rejection",
        placeholder: "Verified supplier IBANs and invoice totals",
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
      submitApprove: "Approve",
      submitReject: "Reject",
      submitCancel: "Cancel payment run",
      makerCheckerNotice:
        "Before approving, we check again that every bill is still open and approved.",
      selfApprovalBlocked:
        "You created this run, so someone else in the company has to approve it.",
      batchSummary: "{{batchNumber}} · {{count}} bills · {{total}}",
      viewBatch: "Back to batch",
      exportNow: "Export payment file",
    },
  },
  export: {
    title: "Export payment file",
    titleShort: "Export file",
    description: "Get the file you upload in your online banking.",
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
