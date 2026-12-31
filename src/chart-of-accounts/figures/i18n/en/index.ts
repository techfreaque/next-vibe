import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/en";

export const translations = {
  figureNames: {
    receivablesAgingTotal: "Open receivables in total",
    cashDesks: "Cash in each till",
  },
  tags: {
    accounting: "Accounting",
  },
  get: {
    title: "Accounting figures",
    titleShort: "Figures",
    description:
      "Cash and bank balance, profit and the state of the books, as numbers for dashboards.",
    fields: {
      companyId: {
        label: "Company",
        description: "Company to load the dashboard for",
      },
      range: "Period",
      figures: "Only these figures",
    },
    figures: {
      ratioHistory: {
        ratios: "Financial ratios over time",
        amounts: "Amounts behind the financial ratios",
        periodKind: "Compare by",
        periods: "Periods",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "Currency",
        dimension: "Cost centre or project",
        revenue: "Revenue in recent months",
        expenses: "Expenses in recent months",
        result: "Profit in recent months",
        summary: "Where revenue, expenses and profit are heading",
        monthly: "Revenue, expenses and profit by month",
        movers: "Biggest changes: last 3 months against the 3 before",
      },
      cashBalance: {
        label: "Cash and bank",
        description: "Posted balance of all cash and bank accounts today",
        lastPosted: "Last posted cash/bank entry {{timestamp}}",
      },
      profit: {
        label: "Profit",
        description: "Income less costs from posted entries, up to today",
      },
      income: {
        label: "Income",
        description: "Posted income up to today",
      },
      costs: {
        label: "Costs",
        description: "Posted costs up to today",
      },
      topCosts: {
        label: "Where the money went",
        description: "The largest costs of the month, most expensive first",
        name: "Kind of cost",
      },
      resultByMonth: {
        label: "Income and costs by month",
        description: "Posted income, costs and profit per month",
      },
      receivablesByAge: {
        customer: "Open receivables by customer",
        label: "Open invoices by age",
        description: "What customers owe, by days overdue",
        age: "Overdue",
        amount: "Amount",
      },
      payablesByAge: {
        approved: "Bills approved and unpaid",
        received: "Bills awaiting approval",
        disputed: "Disputed bills",
        label: "Unpaid bills by age",
        description: "Approved supplier bills, by days overdue",
      },
      cashIn30Days: {
        label: "Cash in 30 days",
        description: "Cash and bank today plus what is due in and out",
      },
      forecastDetails: {
        startingCash: "Starting cash",
        horizons: "Cash forecast by horizon",
        buckets: "Cash flows by time bucket",
        warnings: "Cash forecast warnings",
      },
      cashForecast: {
        label: "Expected cash",
        description: "Cash and bank today and in 30, 60 and 90 days",
        date: "Date",
        cash: "Cash",
      },
      planAndActual: {
        label: "Plan and actual",
        description: "Income, costs and profit of the active budget",
      },
      budgetVariance: {
        budget: "Budget",
        accounts: "Plan and actual by account",
        months: "Plan and actual by month",
        alerts: "Accounts that are off plan",
      },
      cashFlow: {
        label: "Cash flow",
        description: "Money in and out by business, investments and financing",
        operating: "Day-to-day business",
        investing: "Investments",
        financing: "Financing",
        other: "Not assigned",
        change: "Change in cash",
      },
      auditFindings: {
        label: "Audit findings",
        description:
          "Entries and payments the audit checks flagged and nobody has reviewed",
      },
      expensesToApprove: {
        label: "Expenses to approve",
        description: "Expense reports waiting for your decision",
        link: "Expense reports",
      },
      expensesToReimburse: {
        label: "Expenses to pay back",
        description:
          "Booked expense reports the employee has not been paid for",
      },
      debtLeft: {
        label: "Debt left",
        description:
          "What is still to repay on loans and leases, without interest",
      },
      nextInstalments: {
        label: "Next loan payments",
        description: "The next payment of each loan and lease",
        loan: "Loan",
        due: "Due",
      },
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "Cash conversion cycle (CCC)",
        financialLiquidity: "Liquidity & working capital",
        financialProfitability: "Profitability & margins",
        financialDebt: "Debt & coverage",
        financialEfficiency: "Efficiency & cash conversion cycle",
        financialDupont: "DuPont 3-factor ROE decomposition",
        financialVerticalPnl:
          "Vertical analysis — Profit & Loss (% of revenue)",
        financialVerticalBalance:
          "Vertical analysis — Balance Sheet (% of total assets)",
        financialRisk: "Draft financial health & risk scores",
      },
      quickRatio: {
        label: "Quick ratio",
        description:
          "Cash and receivables against what is due soon. Below 1 is tight",
      },
      grossMargin: {
        label: "Gross margin",
        description: "Share of sales left after the cost of goods",
      },
      netMargin: {
        label: "Net margin",
        description: "Share of sales left as profit",
      },
      equityRatio: {
        label: "Equity ratio",
        description: "Share of the assets the company owns itself",
      },
      books: {
        label: "State of the books",
        description: "The period that is open today and entries not posted yet",
        currentPeriod: "Current Period",
        noPeriod: "No open period",
        noPeriodHint:
          "Open an accounting period before posting journal entries.",
        reviewPeriods: "Review & close",
        drafts: "Draft entries",
      },
      openBankLines: {
        label: "Open bank lines",
        description:
          "Bank transactions not yet linked to an entry in the books",
      },
      cashDesks: {
        label: "Cash in the till",
        description: "What the cash book says is in each till now",
        desk: "Till",
      },
      ledgerForecast: {
        historyMonths: "Months of history",
        horizonMonths: "Months ahead",
        currency: "Currency",
        dimension: "Cost centre or project",
        revenue: "Forecast revenue",
        expenses: "Forecast expenses",
        result: "Forecast profit",
        months: "Forecast by month",
        history: "Months the profit forecast is based on",
        notes: "Notes on the profit forecast",
      },
      resultForecast: {
        label: "Expected profit by month",
        description:
          "Income, costs and profit of the next six months, from the booked months before",
      },
      breakEven: {
        status: "Break-even: state",
        summary: "Break-even and contribution margin",
        accounts: "Fixed and variable costs by account",
        unitsSold: "Units sold",
        label: "Sales to break even",
        description:
          "What has to be sold in the period before a profit is left",
      },
      safetyMargin: {
        label: "Safety margin",
        description: "How far sales can fall before the period makes a loss",
      },
      resultByDimension: {
        label: "Profit by cost centre",
        description:
          "Income and costs of each cost centre, department or project",
        name: "Cost centre",
      },
      openingCash: { label: "Opening cash & equivalents" },
      closingCash: { label: "Closing cash & equivalents" },
      equityIncome: { label: "Current period profit / (loss)" },
      capitalMovements: { label: "Capital movements (net)" },
      dividends: { label: "Dividends & distributions" },
      equity: {
        label: "Equity",
        description:
          "What belongs to the owners at the end of the period, against its start",
      },
      currentRatio: {
        label: "Current ratio",
        description:
          "Everything due in soon, stock included, against what is due out soon",
      },
      debtToEquity: {
        label: "Debt to equity",
        description: "What the company owes for each unit it owns itself",
      },
      daysToCollect: {
        label: "Days until customers pay",
        description: "Average time from the invoice to the money",
      },
      returnOnEquity: {
        label: "Return on equity",
        description: "Profit as a share of what the owners have in the company",
      },
      marginsByMonth: {
        label: "Margins by month",
        description:
          "Gross margin, net margin and equity ratio of the last twelve months",
        month: "Month",
      },
      postingProblems: {
        label: "Posting problems",
        description:
          "Documents without a booking and bookings that do not fit their document",
        missingLines: "Missing journal lines",
        invalidLegs: "Invalid journal lines",
        invoiceLink: "Invoice posting links",
        billLink: "Bill posting links",
      },
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Login required",
      },
      validation: {
        title: "Validation error",
        description: "Check your inputs",
      },
      forbidden: {
        title: "Forbidden",
        description: "No access to this company",
      },
      server: {
        title: "Server error",
        description: "Could not load dashboard",
      },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict",
      },
      network: {
        title: "Network error",
        description: "Could not reach the server",
      },
      notFound: {
        title: "Not found",
        description: "Company not found",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Dashboard data loaded",
    },
  },
};
