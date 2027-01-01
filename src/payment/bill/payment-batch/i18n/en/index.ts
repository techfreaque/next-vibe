export const translations = {
  remind: {
    names: "Reminded",
    success: "Reminder",
    already: "They already got a reminder today.",
    sent: "Reminder sent to: {{names}}",
    description:
      "Everyone who can approve the run gets a notification in the app, once a day at most.",
    titleShort: "Remind",
    title: "Remind the approvers",
  },
  tags: {
    payment: "payment",
    bill: "bill",
    ap: "accounts-payable",
    paymentBatch: "payment-batch",
    sepa: "sepa",
  },
  disclaimer:
    "Upload the file in your online banking. Check IBANs and amounts there before you confirm.",
  enums: {
    batchStatus: {
      DRAFT: "Draft",
      PENDING_APPROVAL: "Pending approval",
      APPROVED: "Approved",
      EXPORTED: "Exported",
      CANCELLED: "Cancelled",
    },
    approvalAction: {
      approve: "Approve",
      reject: "Reject",
      cancel: "Cancel payment run",
    },
    exportFormat: {
      sepa_pain001: "Bank file for transfers (SEPA XML)",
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
    nothingToPay:
      "No approved bills in {{currency}} are planned up to {{date}}.",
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
      "The account to pay from is missing. Save your IBAN in the company under “Payment settings”.",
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
      suppliers: "Suppliers",
      totalCount: "Total batches",
      batches: "Payment batches",
      batchNumber: "Payment run",
      status: "Status",
      currency: "Currency",
      controlSum: "Total",
      itemCount: "Bills",
      requestedExecutionDate: "Pays on",
      debtorIban: "From account",
      revision: "Revision",
      createdAt: "Created",
    },
    widget: {
      prepareBatch: "New payment run",
      emptyTitle: "No payment runs yet",
      emptyMessage:
        "Choose the approved bills you want to pay and get one file for your bank.",
      itemsCount: "Bills: {{count}}",
      executionDate: "Pays on {{date}}",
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
        description: "IBAN of the account the money leaves from",
        placeholder: "From your company details",
      },
      debtorBic: {
        label: "Your BIC",
        description: "Optional paying bank SWIFT/BIC code",
        placeholder: "From your company details",
      },
      selectedBillIds: {
        description:
          "Only these bills, whatever their pay date. Empty takes everything planned up to the pay date.",
      },
      billIds: {
        label: "Approved bill IDs",
        description:
          "Optional list of approved bill IDs using stored bank details",
      },
      paymentCurrency: {
        label: "Currency",
        description:
          "One payment run per currency. Empty means the company currency.",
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
      skipped: "Left out",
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
      nextPayable:
        "No bill is due today. The next one is planned for {{date}}, so that day is already filled in.",
      summary: "Bills: {{count}} · {{amount}}",
      accountsMissing:
        "These bills have no bank account yet. Tick one and enter the IBAN.",
      payNext: "Pay the next one on {{date}} instead",
      plannedLater: "Planned for later: {{count}}",
      enterAccount:
        "{{supplier}} has no bank account saved. Enter the IBAN here for this run, or save it with the supplier.",
      bankDetails: "Bank details and reference",
      moreOptions: "Pay from another account, save as draft or only check",
      noOpenBills: "You have no open supplier bills.",
      back: "Back",
      billsSection: "Which bills do you want to pay?",
      selectCompanyFirst: "Choose a company to see its approved bills.",
      noDueDate: "No due date recorded",
      assignedRun: "Already in payment run {{batchNumber}}",
      creditorIban: "Supplier's IBAN",
      creditorBic: "Supplier's BIC",
      remittanceInfo: "Payment reference",
      submitButton: "Create payment run",
      dryRunTitle: "Everything is fine",
      dryRunMessage:
        "Bills: {{count}}, total {{total}}. Nothing is saved yet. Create the payment run below.",
      idempotentReplay: "Returned existing batch for this idempotency key.",
      viewBatch: "Open payment run",
      savedAccount: "Saved with the supplier",
      missingAccount: "Missing, enter it here",
    },
  },
  get: {
    title: "Payment run",
    titleShort: "Payment run",
    description:
      "Which bills are paid together, from which account, and who approved it.",
    success: {
      title: "Payment run loaded",
      description: "Payment run loaded",
    },
    fields: {
      batchId: {
        label: "Payment run",
        description: "The payment run you mean.",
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
      giveAccess: "Give a colleague access",
      soleApproverBody:
        "Nobody else in the company is an owner or admin. If a second person should check payments, give a colleague access.",
      soleApproverTitle: "You approve this run yourself",
      approvers: "Can approve: {{names}}.",
      currentOpenAmount: "Open balance now",
      balanceComparison: "Open when prepared: {{before}} · Open now: {{now}}",
      balanceWarning: "This run pays too much",
      balanceDifference:
        "{{bills}}: the run holds {{saved}}, but only {{open}} is still open. That is {{difference}} too much. Cancel this run and create it again with the open amounts.",
      createAgain: "Create again with open amounts",
      exportFormatHint: "File format: {{format}}.",
      sepaExportExplanation:
        "Import this bank file into online banking to enter several transfers at once.",
      exportAfterApproval: "Export is available after approval.",
      back: "Back",
      submit: "Show",
      reviewAndApprove: "Check and approve",
      exportFile: "Get the bank file",
      selfApprovalNoticeTitle: "Someone else has to approve",
      selfApprovalNoticeBody:
        "You created this run. Someone else checks it, then you get the file for the bank.",
      metricTotal: "Total",
      metricExecutionDate: "Pay on",
      metricRevision: "Version",
      detailsSection: "Payment",
      debtorName: "Account holder",
      debtorIban: "Payer account",
      debtorBic: "BIC",
      preparedBy: "Created by",
      approvedBy: "Approved by",
      approvalNote: "Note",
      exportedBy: "Bank file created by",
      exportSha256: "Checksum of the file",
      itemsSection: "Bills in this run",
      supplier: "Supplier",
      billNumber: "Bill",
      creditorIban: "Supplier's account",
      creditorBic: "Creditor BIC",
      remittanceInfo: "Reference",
      endToEndId: "End-to-End ID",
      amount: "Amount",
      openAtPrep: "Open at preparation",
    },
  },
  approve: {
    title: "Approve or reject a payment run",
    titleShort: "Approve",
    description:
      "Someone other than the person who created the run has to approve it.",
    success: {
      title: "Decision saved",
      description: "Decision saved",
    },
    fields: {
      batchId: {
        label: "Payment run",
        description: "The payment run you mean.",
      },
      action: {
        label: "Decision",
        description: "Rejecting or cancelling frees the bills for another run.",
      },
      expectedRevision: {
        label: "Version",
        description:
          "The version you looked at. If someone changed the run since, nothing is approved.",
      },
      note: {
        label: "Note",
        description: "Optional. Stays with the payment run.",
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
      selfApprovalAllowed:
        "Nobody else in the company can approve, so you approve your own run. Check amounts and accounts once more.",
      cancelledBody: "Nothing was paid. The bills are free for a new run.",
      cancelled: "{{batchNumber}} is cancelled",
      cancelReasonExample: "The amounts are no longer right",
      cancelReason: "Why you cancel",
      cancelFreesBody:
        "Nothing gets paid. You can put the bills into a new run afterwards.",
      cancelFrees: "These bills become free again",
      keepRun: "Keep the run",
      back: "Back",
      submitApprove: "Approve",
      submitReject: "Reject",
      submitCancel: "Cancel payment run",
      makerCheckerNotice:
        "Before approving, we check again that every bill is still open and approved.",
      whoCanApprove: "Who can approve?",
      selfApprovalBlocked:
        "You created this run, so someone else in the company has to approve it.",
      batchSummary: "{{batchNumber}} · Bills: {{count}} · {{total}}",
      viewBatch: "Back to the payment run",
      exportNow: "Get the bank file",
    },
  },
  export: {
    title: "Get the bank file",
    titleShort: "Get the bank file",
    description: "Get the file you upload in your online banking.",
    success: {
      title: "The file is ready",
      description:
        "Upload the file in your online banking. Check IBANs and amounts there before you confirm.",
    },
    fields: {
      batchId: {
        label: "Payment run",
        description: "The payment run you mean.",
      },
      format: {
        label: "File type",
        description:
          "SEPA XML is what banks accept for euro payments. CSV and JSON work for every currency.",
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
      itemCount: "Bills",
      controlSum: "Total",
      sha256: "SHA-256 digest",
      content: "File content",
      disclaimer: "Bank upload notice",
      exportedAt: "Exported at",
    },
    widget: {
      back: "Back",
      generateButton: "Create the file",
      downloadButton: "Download {{fileName}}",
      copyButton: "Copy file content",
      copiedButton: "Copied",
      copyFailedButton: "Copy failed",
      previewButton: "Show the file content",
      sha256Label: "Checksum of the file",
      fileNameLabel: "File name",
      formatLabel: "Format",
      disclaimerTitle: "Nothing is paid yet",
      nonEurNotice: "SEPA XML only works for payment runs in euro.",
      viewBatch: "Back to the payment run",
    },
  },
};
