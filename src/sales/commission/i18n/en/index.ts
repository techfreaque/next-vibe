export const translations = {
  tags: {
    sales: "Sales",
    commission: "Commission",
  },
  enums: {
    basis: {
      invoiced: "When invoiced",
      paid: "When paid",
    },
    source: {
      opportunity: "CRM deal owner",
      salesOrder: "Sales order creator",
      none: "No salesperson",
    },
    action: {
      save: "Save plan",
      remove: "Remove plan",
    },
  },
  report: {
    title: "Sales commissions",
    titleShort: "Commissions",
    description:
      "What each salesperson earned in a period: net sales from invoices, minus credit notes for returns, times their commission rate.",
    submit: "Calculate commissions",
    success: "Commissions calculated",
    howItWorks:
      "The salesperson is the owner of the CRM deal, else whoever created the sales order. Credit notes reduce the original seller's commission in the month they are issued. Amounts are net of VAT.",
    ownOnly: "You see your own commission only.",
    unattributedNote:
      "{{count}} invoices have no salesperson. Create them from a CRM deal or a sales order to assign one.",
    withoutPlanNote:
      "{{count}} salespeople have no commission plan and no company default. Their commission shows as 0.",
    noSales: "No invoices or credit notes in this period.",
    unattributed: "No salesperson",
    noPlan: "No plan",
    creditNote: "credit note",
  },
  plan: {
    title: "Commission plan",
    titleShort: "Plan",
    description:
      "Set the commission rate for a salesperson, or the company default for everyone without their own plan.",
    submit: "Save",
    success: "Commission plans updated",
    companyDefault: "Company default",
    noPlans: "No commission plans yet.",
    everyone: "Everyone without their own rate",
  },
  fields: {
    currency: "Currency",
    invoiceCount: "Invoice count",
    creditNoteCount: "Credit note count",
    plan: "Commission plan",
    companyId: "Company",
    from: "From",
    fromHelp: "Empty: first day of this month.",
    to: "To",
    reportCompanyName: "Company",
    ownOnly: "Own commission only",
    salespeople: "Commission by salesperson",
    totals: "Total",
    unattributedCount: "Invoices without salesperson",
    withoutPlanCount: "Salespeople without plan",
    documents: "Invoices and credit notes",
    salesperson: "Salesperson",
    salespersonUserId: "Salesperson (user ID)",
    salespersonHelp:
      "A member of this company. Empty: the company default for everyone without their own plan.",
    action: "Action",
    ratePercent: "Rate",
    ratePercentHelp: "Percent of net sales (excl. VAT), 0 to 100.",
    basis: "Earned",
    basisHelp:
      "When invoiced: counts in the month of the invoice date. When paid: counts in the month the invoice is paid in full.",
    plans: "Commission plans",
    updatedAt: "Last change",
    invoicedNet: "Invoiced (net)",
    creditedNet: "Credit notes (net)",
    commissionBase: "Commission base",
    commission: "Commission",
    invoiceNumber: "Number",
    invoiceDate: "Date",
    paidDate: "Paid",
    source: "Assigned by",
    net: "Net",
  },
  errors: {
    validation: {
      title: "Check the input",
      description: "Some values are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The request did not reach the server. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to see commissions.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company does not allow this.",
    },
    notFound: {
      title: "Not found",
      description: "The company does not exist here.",
    },
    server: {
      title: "Server error",
      description: "The calculation failed. Try again later.",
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
      title: "Conflict",
      description:
        "Someone changed this at the same time. Reload and try again.",
    },
    invalidRange: "The end date is before the start date.",
    rateRequired: "Enter a rate to save a plan.",
    notMember: "This person is not an active member of the company.",
  },
};
