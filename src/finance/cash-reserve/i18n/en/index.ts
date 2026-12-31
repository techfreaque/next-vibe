export const translations = {
  figureNames: {
    forecastDays: "Cash day by day",
    reserveStatus: "State of the cash reserve",
  },
  enums: {
    state: {
      ok: "Reserve holds",
      tight: "Reserve breaks in the horizon",
      short: "Under the reserve today",
    },
  },
  tags: {
    cash: "cash",
    reserve: "cash reserve",
  },
  reserve: {
    title: "Minimum cash reserve",
    titleShort: "Cash reserve",
    description:
      "How much money must stay in the bank, and whether the bills you plan to pay leave enough. Based on your bank balances, average running costs and the payment plan.",
    success: "Cash reserve calculated",
    show: "Calculate",
    editPolicy: "Change policy",
    openPlan: "Open payment plan",
    ok: "{{free}} can be spent without touching the reserve until {{date}}.",
    tight:
      "On {{date}} the balance falls under the reserve. Lowest point: {{lowest}}. Move or hold bills in the payment plan.",
    short:
      "The bank holds {{cash}}, the reserve needs {{required}}. Hold bills or bring in cash.",
    defaultPolicyTitle: "Standard policy",
    defaultPolicy:
      "One month of running costs, 10 % margin on planned bills, receivables not counted. Change the policy to match your business.",
    costBasis:
      "{{amount}} a month (last {{months}} months), reserve {{reserveMonths}} months",
    withBuffer: "{{amount}}, with margin {{buffered}}",
    counted: "{{amount}} due, {{counted}} counted",
    excluded:
      "Bills in {{currencies}} are not part of this calculation. Only the company currency counts.",
    belowReserve: "under reserve",
  },
  policy: {
    title: "Cash reserve policy",
    titleShort: "Policy",
    description:
      "How much cash the company keeps as a safety net. The larger of the floor amount and the months of running costs counts.",
    success: "Policy saved",
    submit: "Save policy",
    saved:
      "{{months}} months of running costs, at least {{minimum}}, {{days}} days ahead.",
    reserveSection: "Reserve",
    horizonSection: "Look ahead",
  },
  fields: {
    companyId: "Company",
    currency: "Currency",
    horizonEnd: "Looks ahead to",
    policy: "Policy",
    state: "State",
    cash: "Bank and cash today",
    cashAccounts: "Bank and cash accounts",
    monthlyCosts: "Running costs",
    costMonths: "Running costs per month",
    requiredReserve: "Required reserve",
    plannedPayments: "Planned bill payments",
    plannedPaymentsBuffered: "Planned payments with margin",
    heldBills: "Bills on hold (not counted)",
    receivablesDue: "Customer invoices due",
    receivablesCounted: "Customer payments counted",
    projectedCash: "Cash at the end",
    lowestBalance: "Lowest balance",
    lowestDate: "Lowest on",
    headroom: "Headroom",
    freeCash: "Free to spend",
    breachDate: "Falls under the reserve on",
    days: "Day by day",
    excludedCurrencies: "Other currencies",
    date: "Date",
    outflow: "Out",
    inflow: "In",
    balance: "Balance",
    account: "Account",
    reserveMonths: "Months of running costs",
    reserveMonthsHint:
      "How many months the company could pay its running costs with no income. 1 to 3 is common.",
    minimumAmount: "Floor amount",
    minimumAmountHint: "Never go under this, whatever the running costs are.",
    horizonDays: "Days ahead",
    horizonDaysHint:
      "How far the payment plan and customer invoices are looked at.",
    outflowBufferPercent: "Margin on bills (%)",
    outflowBufferPercentHint:
      "Extra on planned bill payments for costs not billed yet.",
    receivablesPercent: "Customer payments counted (%)",
    receivablesPercentHint:
      "Share of customer invoices due that you rely on. 0 means none.",
    averageMonths: "Months for the average",
    averageMonthsHint: "Complete months the running-cost average uses.",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are missing or invalid.",
    },
    network: {
      title: "Network error",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to continue.",
    },
    forbidden: {
      title: "No access",
      description:
        "You need accountant, admin or owner rights in this company to change the policy.",
    },
    notFound: {
      title: "Not found",
      description: "This company does not exist.",
    },
    server: {
      title: "Something went wrong",
      description: "The calculation failed. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something unexpected happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have changes that are not saved yet.",
    },
    conflict: {
      title: "Not possible right now",
      description: "The data changed. Reload and try again.",
    },
  },
};
