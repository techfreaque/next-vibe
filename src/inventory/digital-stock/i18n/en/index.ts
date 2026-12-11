export const translations = {
  category: "Inventory",
  tags: {
    inventory: "inventory",
    digital: "digital stock",
  },
  get: {
    title: "Digital stock",
    titleShort: "Digital stock",
    description:
      "Prepaid credit at every AI provider, counted as stock: balance, value, reorder point and each month's top-ups and usage. Plus the plans and packs you sell, with units sold.",
    success: "Digital stock loaded",
    back: "Back",
    pickCompany: "Pick a company to see its digital stock.",
    walletsSection: "Provider credit on hand",
    walletsHint:
      "Balances come from the hourly provider readings. Reorder point = the low-balance alert floor.",
    walletsEmpty:
      "No provider wallets for this company. Wallets appear once a provider is bound to it in Finance.",
    movementsSection: "Movements per month",
    movementsHint:
      "Measured months add up the hourly readings and end on the counted balance. Estimated months take their refills from top-up bills and bank lines. The first reading is the stocktake: usage our log missed is spread over those months by their refills.",
    allProviders: "All providers",
    productsSection: "Digital products",
    productsHint:
      "Digital items in the catalog. Plans and credit packs are written there from the pricing config. Units sold count paid invoice lines in the year.",
    productsEmpty: "No digital products in this company's catalog.",
    tieHint:
      "Provider credit on hand is worth {{value}}. The prepaid account in the ledger holds {{ledger}}: {{gap}} of credit on hand is booked as expense.",
    tieOk: "The prepaid account in the ledger matches the credit on hand.",
    autoTopUp: "Auto top-up",
    retired: "Retired",
    noValue: "Plan credits, no cash value",
    creditsUnit: "credits",
  },
  fields: {
    companyId: "Company",
    year: "Year",
    currency: "Currency",
    walletValue: "Credit on hand",
    prepaidLedgerBalance: "Prepaid in ledger",
    unbookedPrepaid: "Not yet in ledger",
    lowCount: "Low or empty",
    wallets: "Wallets",
    movements: "Movements",
    products: "Products",
    provider: "Provider",
    balance: "Balance",
    value: "Value",
    reorderPoint: "Reorder point",
    status: "Status",
    lastReading: "Last reading",
    receipts: "Top-ups",
    issues: "Usage",
    month: "Month",
    opening: "Opening",
    adjustments: "Counting adjustment",
    closing: "Closing",
    closingValue: "Closing value",
    basis: "Source",
    product: "Product",
    sku: "SKU",
    interval: "Billing",
    prices: "Prices",
    unitsSold: "Units sold",
    revenue: "Invoiced",
    lastSold: "Last sale",
  },
  status: {
    ok: "In stock",
    low: "Low",
    out: "Empty",
    unknown: "No reading",
  },
  basis: {
    measured: "Measured",
    estimated: "Estimated",
  },
  interval: {
    MONTHLY: "Monthly",
    YEARLY: "Yearly",
    oneTime: "One-time",
  },
  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the company and year.",
    },
    unauthorized: {
      title: "Sign-in required",
      description: "Sign in to see digital stock.",
    },
    forbidden: {
      title: "Access denied",
      description: "You cannot see this company's stock.",
    },
    notFound: {
      title: "Not found",
      description: "This company does not exist or is inactive.",
    },
    conflict: {
      title: "Conflict",
      description: "Data changed, load again.",
    },
    server: {
      title: "Server error",
      description: "Digital stock could not be derived.",
    },
    network: {
      title: "Network error",
      description: "The request did not reach the server.",
    },
    unknown: {
      title: "Unknown error",
      description: "Something unexpected failed.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
  },
};
