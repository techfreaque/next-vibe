export const translations = {
  figureNames: {
    openRepaymentsByEmployee: "Owed to each employee",
    openRepaymentsTotal: "Owed to employees",
  },
  category: "Expenses and travel",
  tags: {
    expenses: "Expenses",
  },
  enums: {
    reportStatus: {
      draft: "Draft",
      submitted: "Submitted",
      approved: "Approved",
      refused: "Refused",
      posted: "Posted",
      paid: "Reimbursed",
      cancelled: "Cancelled",
    },
    paidBy: {
      employee: "Employee (reimburse)",
      company: "Company",
    },
    reportScope: {
      openRepayments: "Still to pay back",
      all: "All reports",
      mine: "My reports",
      toApprove: "Waiting for you",
      toPost: "To post",
      toReimburse: "To reimburse",
    },
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company the expense reports belong to.",
    },
    reportId: {
      label: "Expense report",
      description: "The expense report to open.",
    },
    lineId: {
      label: "Expense line",
      description: "The line to remove.",
    },
    employeeId: {
      label: "Employee",
      description:
        "Who spent the money. Leave empty to file the report for yourself.",
      placeholder: "Pick an employee",
    },
    employeeFilter: {
      description: "Only reports of this employee.",
    },
    title: {
      label: "Title",
      description: "What the expenses were for, e.g. a trip or a month.",
      placeholder: "Trade fair Munich, March",
    },
    currency: {
      label: "Currency",
      description:
        "Currency of the receipts. Defaults to the company currency.",
      placeholder: "Company currency",
    },
    expenseDate: {
      label: "Date",
      description: "Date on the receipt.",
    },
    description: {
      label: "Description",
      description: "What was bought, e.g. train ticket Berlin to Munich.",
      placeholder: "Train ticket Berlin to Munich",
    },
    merchant: {
      label: "Merchant",
      description: "Who was paid: the shop, airline or restaurant.",
      placeholder: "Deutsche Bahn",
    },
    accountId: {
      label: "Expense account",
      description:
        "Account the cost is booked to (travel, meals, office). Empty = general operating expenses.",
      placeholder: "Pick an expense account",
    },
    amount: {
      label: "Amount (gross)",
      description: "Total on the receipt, VAT included.",
    },
    taxRate: {
      label: "VAT rate %",
      description:
        "VAT rate on the receipt, e.g. 19 or 7. 0 when there is none.",
    },
    paidBy: {
      label: "Paid by",
      description:
        "Employee = paid privately and reimbursed. Company = paid with the company card or cash.",
    },
    dimensionId: {
      label: "Cost centre or project",
      description: "Dimension the cost is reported under.",
      placeholder: "Pick a dimension",
    },
    projectId: {
      label: "Project",
      description: "Project to charge the cost to.",
    },
    refusedReason: {
      label: "Reason",
      description: "Why the report goes back to the employee.",
      placeholder: "The hotel receipt is missing.",
    },
    postingDate: {
      label: "Posting date",
      description: "Date of the journal entry. Defaults to today.",
    },
    companyPaidAccountId: {
      label: "Paid from account",
      description:
        "Company card, bank or cash account the company-paid lines were paid from.",
      placeholder: "Pick the card or bank account",
    },
    bankAccountId: {
      label: "Pay from",
      description:
        "Bank or cash account the money leaves from. Empty = main bank.",
      placeholder: "Pick a bank account",
    },
    paidAt: {
      label: "Payment date",
      description: "Date the employee is paid. Defaults to today.",
    },
    scope: {
      label: "View",
      description: "Which reports to show.",
    },
    status: {
      label: "Status",
      description: "Only reports in this status.",
    },
    search: {
      label: "Search",
      description: "Number, title or employee.",
      placeholder: "Search number, title or employee",
    },
    page: {
      label: "Page",
      description: "Page of the list.",
    },
    pageSize: {
      label: "Per page",
      description: "Reports per page.",
    },
  },
  response: {
    openAmount: "Still owed",
    id: "ID",
    count: "Reports",
    currentPage: "Page",
    pageSizeApplied: "Per page",
    pageCount: "Pages",
    selectedCompanyId: "Company",
    canCreate: "Can create an expense report",
    canRecordBills: "Can record supplier bills",
    canManageEmployees: "Can manage employees",
    canWrite: "Can write",
    reportNumber: "Number",
    title: "Title",
    employeeName: "Employee",
    status: "Status",
    currency: "Currency",
    total: "Total",
    taxAmount: "VAT",
    netAmount: "Net",
    reimbursableTotal: "To reimburse",
    companyPaidTotal: "Paid by the company",
    firstExpenseDate: "Date",
    lineCount: "Lines",
    submittedAt: "Submitted",
    approvedAt: "Approved",
    refusedReason: "Refusal reason",
    journalEntryNumber: "Journal entry",
    postedAt: "Posted",
    paymentJournalEntryNumber: "Payment entry",
    paidAt: "Reimbursed",
    createdAt: "Created",
    receiptCount: "Receipts",
    receiptsRequired: "Receipts required",
    lines: "Expense lines",
    report: "Expense report",
    canEdit: "Can edit",
    canSubmit: "Can submit",
    canDecide: "Can decide",
    canPost: "Can post",
    canReimburse: "Can reimburse",
    canCancel: "Can cancel",
  },
  create: {
    title: "New expense report",
    titleShort: "New report",
    description:
      "Start an expense report for yourself or, as owner, admin or accountant, for an employee.",
    success: {
      title: "Report created",
      description: "Add the expense lines and attach the receipts.",
    },
    widget: {
      send: "Send for approval",
      receiptRequired: "Add a photo or PDF of the receipt.",
      forWhom: "Who paid?",
      forMe: "Me",
      receipt: "Receipt",
      more: "More",
      titleHelp: "Enter what you paid for.",
      amountHelp: "Enter an amount of at least 0.01.",
      taxHelp: "Enter a tax rate from 0 to 100%.",
      receiptTooLarge: "Choose a smaller file.",
      receiptUnreadable: "Choose a readable photo or PDF.",
      savedAmount: "Saved {{amount}} as a draft",
      trip: "Business trip",
      saveReceipt: "Save receipt",
      savedForTrip:
        "The receipt is saved with the trip. It is paid out together with the allowance once you settle the trip.",
      savedReady: "Your receipt is attached. Send the claim for approval.",
      savedNeedsAmount:
        "Your receipt is attached. Add the amount before you send the claim.",
      savedNeedsReceipt: "Attach the receipt before you send the claim.",
      submit: "Save draft",
      tripTitle: "Add a receipt to the trip",
    },
  },
  list: {
    title: "Expense reports",
    titleShort: "Expense reports",
    description:
      "Expense reports by status: yours, those waiting for your approval and those to post or reimburse.",
    success: {
      title: "Reports loaded",
      description: "Expense reports are shown.",
    },
  },
  get: {
    title: "Expense report",
    titleShort: "Report",
    description:
      "One expense report with its lines, receipts, approval and journal entries.",
    success: {
      title: "Report loaded",
      description: "The expense report is shown.",
    },
  },
  update: {
    title: "Edit expense report",
    titleShort: "Edit",
    description: "Change the title or currency while the report is a draft.",
    success: {
      title: "Report saved",
      description: "The changes are saved.",
    },
    widget: {
      submit: "Save",
    },
  },
  lineAdd: {
    title: "Add expense",
    titleShort: "Add expense",
    description:
      "Add one receipt to the report: date, what it was, gross amount, VAT rate and who paid.",
    success: {
      title: "Expense added",
      description: "The report totals are updated.",
    },
    widget: {
      submit: "Add expense",
    },
  },
  lineRemove: {
    title: "Remove expense",
    titleShort: "Remove",
    description: "Remove one line from a draft or refused report.",
    success: {
      title: "Expense removed",
      description: "The report totals are updated.",
    },
    widget: {
      chooseExpense: "Open the report and choose the expense to remove.",
      consequence: "The line is deleted and the totals are recalculated.",
      submit: "Remove line",
    },
  },
  submit: {
    title: "Submit for approval",
    titleShort: "Submit",
    description:
      "Send the report to the manager. Lines are locked until it is approved or refused.",
    success: {
      title: "Report submitted",
      description: "Your claim is waiting for approval.",
    },
    widget: {
      consequence:
        "Send this claim for review. You can edit it again if it is returned.",
      submit: "Submit",
    },
  },
  approve: {
    title: "Approve report",
    titleShort: "Approve",
    description:
      "Approve a submitted report. Only the employee's manager, an owner or an admin can, never the employee.",
    success: {
      title: "Report approved",
      description: "Accounting can now post it.",
    },
    widget: {
      approvedFor: "{{amount}} for {{name}} is approved.",
      consequence:
        "The amounts are confirmed. Accounting books the report next.",
      submit: "Approve",
    },
  },
  refuse: {
    title: "Refuse report",
    titleShort: "Refuse",
    description:
      "Send a submitted report back to the employee with a reason. They can fix it and submit again.",
    success: {
      title: "Report refused",
      description: "The employee sees the reason and can fix the report.",
    },
    widget: {
      consequence: "The report goes back to the employee with your reason.",
      submit: "Refuse",
    },
  },
  post: {
    title: "Post to the ledger",
    titleShort: "Post",
    description:
      "Book an approved report: costs and input VAT to debit, the employee and the company card to credit.",
    success: {
      title: "Report posted",
      description: "The journal entry is booked.",
    },
    widget: {
      consequence:
        "One balanced journal entry is booked. Lines paid by the employee become a payable to them.",
      companyPaidHint:
        "Some lines were paid by the company. Pick the card, bank or cash account.",
      submit: "Post",
    },
  },
  reimburse: {
    title: "Reimburse employee",
    titleShort: "Reimburse",
    description:
      "Pay the employee back: the payable is cleared against the bank.",
    success: {
      title: "Employee reimbursed",
      description: "The report is closed.",
    },
    widget: {
      consequence:
        "Books employee payable to bank for the amount to reimburse and closes the report.",
      submit: "Reimburse",
    },
  },
  cancel: {
    title: "Cancel report",
    titleShort: "Cancel",
    description:
      "Cancel a report that is not posted yet. A posted report is corrected with a reversal entry.",
    success: {
      title: "Report cancelled",
      description: "The report stays in the list as cancelled.",
    },
    widget: {
      consequence: "The report is closed and nothing is booked.",
      submit: "Cancel report",
    },
  },
  repayment: {
    mark: "Mark as paid",
    explain:
      "Use this after you have paid the amount shown. This records the payment date. You can enter it in the books separately.",
    marked: "Marked as paid",
    markedDescription: "The payment has been recorded.",
    markedAmount: "{{amount}} for {{name}} is marked as paid.",
    changed:
      "The amount owed changed. Open the list again and check the new amount.",
    book: "Record payment in the books",
  },
  widget: {
    unnamedApprover:
      "Someone with company approval access can review this. Ask your company who handles expenses.",
    approvers: "Who can approve this?",
    approverNames: "Can approve: {{names}}.",
    noApprover:
      "Nobody else can approve this claim yet. Ask your company to give another person permission to approve expenses.",
    manageApprovers: "Manage company access",
    approvalQueue:
      "This queue shows claims you can approve. Find your own claims in “{{mine}}”.",
    back: "Back",
    loading: "Loading expense reports…",
    retry: "Try again",
    noCompany: "Create or join a company first.",
    newReport: "New report",
    allReports: "All reports",
    openReport: "Open report",
    empty: "No expense reports yet.",
    reimbursementTitle: "Employee reimbursements",
    useBillsHint:
      "Use Bills to record receipts and invoices for your business purchases.",
    addEmployeeHint:
      "Add an active employee before filing a reimbursement claim.",
    linkEmployeeHint:
      "Ask your company administrator to link your login to an active employee before filing a claim.",
    recordBill: "Record a supplier bill",
    openEmployees: "Open Employees",
    emptyHint: "Start a report, add the receipts and submit it.",
    nothingToApprove: "Nothing waiting for your approval.",
    nothingToPost: "No approved reports to post.",
    nothingToReimburse: "Nobody is waiting for money.",
    select: "Open report",
    edit: "Edit",
    addLine: "Add expense",
    removeLine: "Remove",
    submit: "Submit",
    approve: "Approve",
    refuse: "Refuse",
    post: "Post",
    reimburse: "Reimburse",
    cancel: "Cancel report",
    openJournal: "Journal entry",
    openPayment: "Payment entry",
    openEmployee: "Employee",
    details: "Report",
    amounts: "Amounts",
    accounting: "Accounting",
    noLines: "No expenses yet. Add the first receipt.",
    noValue: "Not set",
    colDate: "Date",
    colDescription: "Description",
    colAccount: "Account",
    colPaidBy: "Paid by",
    colTax: "VAT",
    colAmount: "Amount",
    refusedTitle: "Refused",
    receiptsMissing:
      "Attach at least one receipt under Files before you submit.",
    blocked: "This step is not possible for this report now.",
  },
  errors: {
    validation: {
      title: "Check the input",
      description: "Some fields are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in",
      description: "Sign in to work with expense reports.",
    },
    forbidden: {
      title: "Not allowed",
      description: "Your company role does not allow this.",
    },
    notFound: {
      title: "Not found",
      description: "This expense report does not exist or is not yours to see.",
    },
    server: {
      title: "Server error",
      description: "Something went wrong on our side. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something unexpected happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Not possible now",
      description: "The report changed in the meantime. Reload and try again.",
    },
    notSelfService: "You can only work on your own expense reports.",
    selfApproval: "You cannot approve or refuse your own expense report.",
    notApprover:
      "Only the employee's manager, an owner or an admin can decide on this report.",
    notFinance: "Only an owner, admin or accountant can do this.",
    wrongStatus: "The report is {{status}}. This step is not possible now.",
    notEditable:
      "Lines can only change while the report is a draft or refused.",
    noLines: "Add at least one expense first.",
    receiptMissing: "Attach at least one receipt before you submit.",
    refuseReason: "Say why you refuse the report.",
    noEmployee:
      "Pick the employee who spent the money. To file for yourself, have an admin link your login to you in Employees.",
    employeeInvalid: "This employee does not work for the company.",
    accountInvalid: "Pick an active expense account of this company.",
    dimensionInvalid: "Pick an active dimension of this company.",
    projectInvalid: "Pick a project of this company.",
    lineNotFound: "This line is not on the report.",
    companyPaidAccountRequired:
      "Some lines were paid by the company. Pick the card, bank or cash account they were paid from.",
    companyPaidAccountInvalid:
      "Pick a bank, cash or short-term debt account of this company.",
    employeePayableMissing:
      'No account for employee payables. Create a liability account with the subtype "Payables to employees (expenses)" (EMPLOYEE_PAYABLE) or set it on an existing one.',
    postingReversed:
      "The posting of this report was reversed. Post the report again before you pay it.",
    paidBeforePosting:
      "The payment date is before the posting date {{date}}. Pick {{date}} or later.",
    periodClosed:
      "No open accounting period for {{date}}. Open the period or pick another date.",
    posting:
      "The journal entry could not be booked. Check the accounts and, for foreign currency, the exchange rate.",
    nothingToReimburse: "Nothing to reimburse: the company paid every line.",
    bankAccountInvalid: "Pick an active bank or cash account of this company.",
    tripCurrency:
      "Receipts of this trip are in {{currency}}. Enter the amount your card was charged in {{currency}}.",
  },
  trip: {
    belongs: "Receipts of the trip to {{destination}}",
    sentTogether:
      "They wait here until the trip is settled. Then the allowance joins them and everything is sent in together.",
    open: "Open the trip",
    back: "Back to the trip",
    perDiem: "Daily allowance for the trip",
    mileage: "Mileage for the own car",
  },
};
