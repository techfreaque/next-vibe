export const translations = {
  remind: {
    names: "Reminded",
    success: "Reminder",
    already: "They already got a reminder today.",
    sent: "Reminder sent to: {{names}}",
    description:
      "Everyone who can approve the run gets a notification in the app, once a day at most.",
    titleShort: "Remind in the app",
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
      EXPORTED: "Bank file created",
      CANCELLED: "Cancelled",
      PAID: "Paid",
    },
    approvalAction: {
      approve: "Approve",
      reject: "Send back",
      cancel: "Cancel payment run",
      submit: "Send for approval",
      update: "Update the run",
      paid: "Enter as paid",
    },
    exportFormat: {
      sepa_pain001: "Bank file for transfers (SEPA XML)",
      csv: "CSV payment summary",
      json: "JSON payment summary",
    },
  },
  errors: {
    validation: {
      title: "Validation error",
      description: "Check the payment run fields and try again.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to manage payment runs.",
    },
    forbidden: {
      title: "Access denied",
      description: "You do not have permission for this payment run action.",
    },
    notFound: {
      title: "Not found",
      description: "Payment run or bill was not found.",
    },
    conflict: {
      title: "Conflict",
      description: "The payment run state prevents this action.",
    },
    server: {
      title: "Server error",
      description: "Could not process the payment run. Try again.",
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
      "Bill {{billId}} is listed more than once in this run.",
    billNotFound: "Bill {{billId}} was not found in this company.",
    mixedCurrencies: "Pay {{first}} and {{other}} bills in separate runs.",
    missingDebtorIban:
      "The account to pay from is missing. Save your IBAN in the company under “Payment settings”.",
    invalidDebtorIban:
      "Your IBAN {{iban}} is not valid. Please check it for a typo.",
    invalidDebtorBic: "Debtor BIC {{bic}} is invalid.",
    invalidCreditorIban:
      "The supplier's IBAN {{iban}} on bill {{billNumber}} is not valid. Please check it for a typo.",
    invalidCreditorBic:
      "Creditor BIC {{bic}} for bill {{billNumber}} is invalid.",
    selfApprovalForbidden:
      "You created this run, so someone else in the company has to approve it.",
    staleRevision:
      "Someone changed this run in the meantime. Load the page again and take another look.",
    invalidStatusTransition: "That does not work in this state: {{status}}.",
    exportRequiresApproved:
      "You get the bank file once the run is approved. Now it is: {{status}}.",
    sepaRequiresEur:
      "The bank file (SEPA) only works for euros. For {{currency}}, choose CSV or JSON.",
    invalidExecutionDate: "Choose the day the bank should send the money.",
    solveFirst: "Solve this first. {{bills}}",
    nothingLeft: "None of these bills can be paid any more. Cancel the run.",
    paidInFuture: "The bank cannot have paid on a day that has not come yet.",
    notBooked:
      "{{bill}} could not be entered as paid: {{reason}} Bills before it are entered. Press again to go on.",
  },
  list: {
    title: "Payment runs",
    titleShort: "Payment runs",
    description:
      "Pay several supplier bills with one bank file. A second person approves it first. If you work alone, you approve it yourself.",
    success: {
      title: "Payment runs loaded",
      description: "Payment runs retrieved successfully.",
    },
    fields: {
      billIds: {
        label: "Bills",
        description: "Only runs that are going to pay one of these bills",
      },
      companyId: {
        label: "Company",
        description: "Filter payment runs by company",
      },
      status: {
        label: "Status",
        description: "Filter payment runs by approval status",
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
        description: "Number of runs per page",
      },
    },
    response: {
      suppliers: "Suppliers",
      totalCount: "Total runs",
      batches: "Payment runs",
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
    search: {
      label: "Search",
      placeholder: "Supplier, bill or run number",
      description: "Finds runs by supplier, bill number or run number.",
    },
  },
  create: {
    title: "New payment run",
    titleShort: "New payment run",
    description:
      "Choose the bills you want to pay together. A second person approves the run. If you work alone, you approve it yourself. Then you download the bank file.",
    success: {
      title: "Payment run saved",
      description: "Nothing is paid yet. The run shows what comes next.",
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
        description: "Optional unique key to safely retry creating the run",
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
      batchId: {
        label: "Change this run",
        description:
          "Changes an existing run instead of adding a new one. An approved run then needs approval again.",
      },
    },
    response: {
      skipped: "Left out",
      id: "Run ID",
      batchNumber: "Run number",
      status: "Status",
      currency: "Currency",
      itemCount: "Items",
      controlSum: "Control sum",
      revision: "Revision",
      dryRun: "Dry run",
      idempotentReplay: "Existing run returned",
    },
    widget: {
      nextPayable:
        "No bill is due today. The next one is planned for {{date}}, so that day is already filled in.",
      summary: "Bills: {{count}} · {{amount}}",
      alsoPayable: "You can also pay: {{count}}",
      moreOptions: "Pay from another account",
      noOpenBills: "You have no open supplier bills.",
      back: "Back",
      billsSection: "Which bills do you want to pay?",
      selectCompanyFirst: "Choose a company to see its approved bills.",
      noDueDate: "No due date recorded",
      remittanceInfo: "Payment reference",
      submitButton: "Send for approval",
      dryRunTitle: "Everything is fine. Nothing is saved yet.",
      dryRunMessage: "Bills: {{count}}, total {{total}}.",
      idempotentReplay: "Returned existing run for this idempotency key.",
      viewBatch: "Open payment run",
      saveDraft: "Save as draft",
      checkOnly: "Only check",
      editTitle: "Change payment run",
      solveFirst: "Solve first: {{count}}",
      solveFirstHint: "These bills can join the run as soon as this is solved.",
      inRun: "Already in a payment run: {{count}}",
      purpose: "Change reference",
      tickedInRun:
        "Already in another payment run, so not in this one: {{count}}",
      tickedUnknown:
        "Ticked bills that cannot be paid here: {{count}}. They are paid, not approved yet or belong to another company.",
      tickedNone: "None of your ticked bills is left for this run.",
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
      id: "Run ID",
      batchNumber: "Run number",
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
      discount: "Discount",
      discountUntil: "Discount until",
      discountNote: "{{amount}} discount deducted, valid until {{date}}",
      balanceComparison: "Open when prepared: {{before}} · Open now: {{now}}",
      createAgain: "Create again with open amounts",
      exportFormatHint: "File format: {{format}}.",
      back: "Back",
      submit: "Show",
      reviewAndApprove: "Check and approve",
      exportFile: "Get the bank file",
      selfApprovalNoticeTitle: "Someone else has to approve",
      selfApprovalNoticeBody:
        "You created this run. Someone else checks it, then you get the file for the bank.",
      metricTotal: "Total",
      metricExecutionDate: "Pay on",
      detailsSection: "Payment",
      debtorName: "Account holder",
      debtorIban: "Payer account",
      debtorBic: "BIC",
      preparedBy: "Created by",
      approvedBy: "Approved by",
      approvalNote: "Note",
      exportedBy: "Bank file created by",
      itemsSection: "Bills in this run",
      supplier: "Supplier",
      billNumber: "Bill",
      creditorIban: "Supplier's account",
      creditorBic: "Creditor BIC",
      remittanceInfo: "Reference",
      endToEndId: "End-to-End ID",
      amount: "Amount",
      openAtPrep: "Open at preparation",
      edit: "Edit",
      cancel: "Cancel run",
      problemsTitle: "Solve this first",
      problemsBody:
        "No money leaves with this run until everything here is right.",
      updateHint:
        "Updating takes today's bank accounts and open amounts. Paid bills leave the run.",
      draftTitle: "This is a draft",
      draftBody: "Nobody has been asked to approve it yet.",
      returnedTitle: "{{name}} sent this run back",
      returnedBody: "Change what is needed, then send it again.",
      approveTitle: "This run waits for your approval",
      approveBody: "Compare amounts and bank accounts with the bills.",
      waitingTitle: "Waits for approval",
      approvedTitle: "Approved. Now get the file for your bank",
      approvedBody:
        "You upload it in your online banking. Money only moves when you confirm there.",
      exportedTitle: "Upload the file at your bank",
      exportedBody:
        "Once the bank has paid, enter the run as paid here. If you match your bank lines instead, it turns to paid by itself.",
      paidTitle: "All bills in this run are paid",
      cancelledTitle: "This run is cancelled",
      cancelledBody: "Its bills are free for a new run.",
      fileAgain: "Get the file again",
      returnedBy: "Sent back by",
      paidOn: "Paid on",
      paidTitleOn: "All bills in this run were paid by {{date}}",
      draftSoleBody:
        "You are the only one who can approve here, so you do both steps yourself: ask for approval, then check and approve.",
      cancelledSettled:
        "Every bill in it was settled another way, so there is nothing left to pay.",
    },
  },
  approve: {
    title: "Check and approve",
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
        description:
          "Sending back turns the run into a draft again. Cancelling frees its bills.",
      },
      expectedRevision: {
        label: "Version",
        description:
          "The version you looked at. If someone changed the run since, nothing is approved.",
      },
      note: {
        label: "Note",
        description: "Optional. Stays with the payment run.",
        placeholder: "What you checked, or what has to change",
      },
      paidOn: {
        label: "Paid on",
        description: "The day the bank sent the money.",
      },
    },
    response: {
      id: "Run ID",
      batchNumber: "Run number",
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
      submitReject: "Send back",
      submitCancel: "Cancel payment run",
      makerCheckerNotice:
        "Before approving, we check again that every bill is still open and approved.",
      whoCanApprove: "Who can approve?",
      selfApprovalBlocked:
        "You created this run, so someone else in the company has to approve it.",
      batchSummary: "{{batchNumber}} · Bills: {{count}} · {{total}}",
      viewBatch: "Back to the payment run",
      exportNow: "Get the bank file",
      paidBody:
        "Every bill in this run is booked as paid from your bank account.",
      cancelExported:
        "Only cancel if you never uploaded the file. If the bank has it, the money still goes out.",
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
      batchId: "Run ID",
      batchNumber: "Run number",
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
  payDay: {
    over: "{{day}} has passed. The bank pays today at the earliest.",
    moved: "{{day}} has passed, so this now says today.",
    short: "Day has passed",
  },
  fileAgain: {
    title: "This file was made before",
    body: "If the bank already has the file, do not upload it again. It would pay twice.",
  },
  inRun: {
    open: "This bill is in payment run {{batchNumber}}. To pay it another way, take it out of that run first.",
    atBank:
      "The bank already has the file of payment run {{batchNumber}} with this bill. Enter that run as paid. If the file was never uploaded, cancel the run first.",
    label: "In payment run {{batchNumber}}",
    lowers:
      "This bill is in payment run {{batchNumber}}. Once this is booked, the run pays only what is still open. A bill with nothing left to pay leaves the run.",
    approveAgain:
      "The run is already approved. Because its amount changes, somebody has to approve it again.",
    creditAtBank:
      "The bank file of payment run {{batchNumber}} already pays the full amount of this bill. The credit does not change that: it stays free for another bill of this supplier or a refund.",
    bank: "This bill is also in payment run {{batchNumber}}, and no bank has that run yet. The statement shows that this money has left. Once you save, the run pays only what is still open. A bill with nothing left to pay leaves the run.",
    bankPaid:
      "Payment run {{batchNumber}} pays this bill, and its bank file is out. This line is that payment.",
    add: "Put into a payment run",
  },
  problems: {
    otherRun: "Already in payment run {{batchNumber}}.",
    paid: "Already paid.",
    alreadyPaid: "Already paid according to the receipt.",
    held: "On hold.",
    notApproved: "The bill is not approved yet.",
    noAccount: "No bank account.",
    invalidAccount: "The IBAN is not valid.",
    ownAccount: "This is your own bank account.",
    sharedAccount: "Same bank account as {{names}}.",
    newAccount: "The supplier has a different bank account now.",
    unsavedAccount: "This bank account is not saved with the supplier.",
    unreviewedAccount: "The bank account changed and nobody has checked it.",
    discountOver:
      "The discount of {{discount}} ended on {{until}}. Update the run to pay the full amount.",
    tooMuch: "Pays {{tooMuch}} too much. Still open: {{open}}.",
    bankClosed: "Banks do not work on {{day}}. The money leaves on {{payBy}}.",
    late: "Due on {{due}}, but the run pays on {{day}}.",
    overdue: "Was due on {{due}}. The money leaves on {{day}} at the earliest.",
    discountMissed:
      "The discount of {{discount}} ends on {{until}}. This pay day misses it.",
    discountLost:
      "The discount of {{discount}} ended on {{until}}. The bill now costs the full amount.",
    discountUnused:
      "Pays the full amount although {{discount}} discount is still yours until {{until}}.",
    partOnly: "Pays {{amount}} of {{open}}. The rest stays open.",
    duplicate:
      "Looks like bill {{otherBill}}. Compare them so that you do not pay twice.",
    sharedConfirmed:
      "Same bank account as {{names}}. {{confirmedBy}} confirmed this on {{confirmedOn}}.",
    sharedConfirmedUnknown:
      "Same bank account as {{names}}. This was confirmed, but not by whom.",
    warnings: "Worth a look",
    lookAt: "Worth a look: {{count}}",
    lookAtNote: "You can still save the run. Nothing is saved yet.",
    leftOut:
      "Due bills that are not in this run: {{count}}. What is missing stands above.",
    accepted: "Confirmed by {{name}} on {{day}}.",
    acceptedNow: "Noted with your name.",
    solve: {
      accept: "That is right",
      day: "Change the day",
      payOn: "Pay on {{day}}",
      edit: "Change the payment",
      otherBill: "Open the other bill",
      addAccount: "Add bank account",
      account: "Check bank account",
      audit: "Check the change",
      bill: "Open bill",
      run: "Open the run",
      schedule: "Change payment",
      update: "Update the run",
    },
  },
};
