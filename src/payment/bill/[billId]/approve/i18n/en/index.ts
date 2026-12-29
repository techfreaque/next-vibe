export const translations = {
  vatReview: {
    action: "Review supplier VAT",
    useSupplierVat: "Use VAT charged by the supplier",
    help: "Choose whether VAT reporting uses the supplier’s VAT or calculates reverse charge from the bank payment. This review does not create an input VAT deduction.",
    reason: "Reason for the tax treatment",
    reasonRequired: "Enter a reason for this tax treatment.",
    unavailable:
      "This review requires an invoice with VAT linked to its posted bank payment.",
    save: "Save VAT review",
    saved: "VAT review saved.",
  },
  approvalIntent: "Bill action",
  statusChanged:
    "The bill status changed. Reopen the bill and review its current status.",
  approveNow: "Approve right away",
  approveNowHelp:
    "Books the draft in one step instead of only noting that it arrived.",
  receiveOnly: "Only mark as received",
  receiveBill: "Mark bill received",
  supplierDocument: {
    confirmMissing: "Confirm no supplier document is available",
    confirmSeparate: "Confirm this is a separate charge",
    missingHelp:
      "Check the bank evidence. Approval records the gross cost without deductible VAT.",
    required:
      "Link the supplier document or confirm that it is unavailable. A bank-only approval requires the verified gross amount and no VAT entry.",
    possibleDuplicate:
      "A bank draft or supplier document has matching details. Link the document or confirm this is a separate charge.",
  },
  threeWayMatch: {
    accept: "Accept the price difference to the purchase order",
    acceptHelp:
      "The bill price differs from the order price by more than 2%. Check it with the supplier first.",
    foreignLine:
      'Line "{{line}}" points to a purchase order line of another company or currency.',
    quantity:
      'Line "{{line}}" bills more than was received and not billed yet. Receive the goods first or lower the quantity.',
    price:
      'Line "{{line}}" deviates more than 2% from the order price. Confirm the price difference to approve.',
    missingRate:
      "No exchange rate for the bill currency on the bill date. Add a rate, then approve again.",
    priceDifferenceLine: "Price difference: {{line}}",
  },
  reverseCharge: {
    automatic:
      "This supplier is set up for 19% German reverse charge. Review the tax date and the EUR base when applicable.",
    eurBase:
      "Taxable base in EUR (§ 16(6) UStG rate for the service or advance)",
    taxDate: "VAT reporting date under § 13b, if different from the bill date",
    review:
      "Check the supplier country and enter the confirmed taxable base and rate if supplier tax appears on the invoice.",
    title: "Reverse charge (optional)",
    base: "Taxable base in bill currency",
    rate: "VAT rate (%)",
    help: "For a received German small-business bill, enter both values only after confirming that reverse charge applies. The charge is booked as a cost and VAT payable.",
    invalid:
      "Enter a confirmed base and rate on a received bill under the German small-business regime.",
    cost: "Non-deductible reverse-charge VAT",
  },
  existingBooking: {
    title: "Bank payment already booked",
    choice: "Bank payment of this invoice",
    choiceHelp:
      "Several booked bank payments fit this invoice. Pick the one it belongs to.",
    chooseRequired:
      "Several booked bank payments fit this invoice. Pick one, then approve again.",
    choiceUnavailable:
      "That bank payment no longer fits this invoice. Reload the bill and pick again.",
    onApproval:
      "Already paid on {{date}} ({{amount}}) and booked from the bank. Approving attaches this invoice to that booking as proof. Nothing gets booked twice.",
    linkedResult:
      "Invoice attached to the bank payment of {{date}} ({{amount}}). No new booking.",
    pick: "{{date}} · {{amount}} · {{counterparty}}",
  },
  tags: { payment: "payment", bill: "bill", ap: "accounts-payable" },
  enums: {
    billSettlement: {
      LEDGER: "Booked as a supplier bill",
      EXISTING_BOOKING: "Attached to the bank booking",
    },
    billStatus: {
      DRAFT: "Draft",
      RECEIVED: "Received",
      APPROVED: "Approved",
      PAID: "Paid",
      DISPUTED: "Disputed",
      VOIDED: "Voided",
    },
  },
  post: {
    title: "Approve bill",
    titleShort: "Approve bill",
    description: "Updates the status of a draft or received supplier bill.",
    billId: { label: "Bill ID", description: "The bill to approve" },
    errors: {
      existingPosting:
        "Reconcile the existing posting for this bill before approving it.",
      lineTotalsReview:
        "The lines differ from the recorded net, VAT or gross total. Review the original supplier document before approving.",
      billLines:
        "Add bill lines with a positive total and use active expense accounts from this company.",
      posting:
        "Check the bill totals, company currency, accounting period and posting accounts.",
      validation: { title: "Validation error", description: "Invalid bill ID" },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in to approve bills",
      },
      forbidden: {
        title: "Access denied",
        description: "Accountant or Admin role required",
      },
      conflict: {
        title: "Already approved",
        description: "Bill is already approved or paid",
      },
      server: {
        title: "Server error",
        description: "Could not approve the bill",
      },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      network: { title: "Network error", description: "Check your connection" },
      notFound: {
        title: "Bill not found",
        description: "This bill does not exist",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Bill approved",
      description: "Bill status advanced successfully",
    },
    response: {
      status: "New status",
      journalEntryId: "Journal entry ID",
    },
    widget: {
      back: "Back",
      submit: "Approve bill",
      confirmTitle: "Approve this bill?",
      confirmDescription:
        "The bill is booked as a cost and is then ready to pay. No money is sent.",
      confirmButton: "Yes, Approve",
      cancelButton: "Cancel",
      approved: "Bill status updated",
    },
  },
};
