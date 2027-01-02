export const translations = {
  catalogUnits: {
    piece: "piece",
    box: "box",
    hour: "hour",
    pack: "pack",
    license: "license",
    month: "month",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "Position",
    section: "Section",
    unit: "Unit",
    noUnit: "No unit",
    shape: "Positions, units and sections",
    units: {
      H87: "pcs",
      HUR: "h",
      DAY: "day",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "set",
      LS: "lump sum",
      C62: "unit",
    },
    /** After a number: 1 day, 3 days. The other units never change. */
    counted: {
      DAY: { one: "day", few: "days", many: "days", other: "days" },
      HUR: { one: "h", few: "h", many: "h", other: "h" },
      SET: { one: "set", few: "sets", many: "sets", other: "sets" },
      C62: { one: "unit", few: "units", many: "units", other: "units" },
    },
    searchProduct: "Name or article number",
    noProduct: "No product found.",
    supplierPrice: "Supplier price",
    supplierPricesOnSave: "Supplier prices are filled in when you save",
    item: "Item or service",
    itemExample: "What is it?",
    quantity: "Quantity",
    unitPrice: "Price each before tax",
    discount: "Discount %",
    taxRate: "VAT",
    otherRate: "Other rate",
    total: "Total",
    net: "Net",
    add: "Add line",
    remove: "Remove line",
    empty: "No lines yet. You can also add them later.",
    invalid: {
      description: "Say what it is.",
      quantity: "The quantity must be above 0.",
      unitPrice: "Enter the price.",
      discount: "Check the discount.",
      taxRate: "Check the VAT rate.",
    },
    pick: "Choose a product",
    linked: "From the product list",
    unlink: "Unlink",
    listPrice: "List price",
    noListPrice: "No list price yet: type a price",
    pricesLoading: "Loading prices…",
    pricesOnSave: "List prices are filled in when you save",
  },

  // Product category
  category: "Products",

  // Enums
  enums: {
    productType: {
      service: "Service",
      physical: "Goods",
      digital: "Digital",
    },
  },

  // Product summary (single source of truth)
  summary:
    "We offer Free (no account: {{freeCredits}} credits/month, free account: {{freeCreditsSignedIn}}, account + newsletter: {{freeCreditsMax}}) and four monthly plans: {{subPrice}} for {{subCredits}} credits, {{plusPrice}} for {{plusCredits}}, {{proPrice}} for {{proCredits}} and {{ultraPrice}} for {{ultraCredits}}. Subscribers can top up any time with credit packs ({{packPrice}} for {{packCredits}} credits) that never expire.",

  // Free tier product
  free: {
    name: "Free tier",
    description: "Get started with free credits - no card required",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "{{subCredits}} credits per month with all {{modelCount}} chat models",
    longDescription:
      "Monthly subscription with {{subCredits}} credits for all {{modelCount}} chat models",
    price: "Monthly subscription pricing",
    cta: "Subscribe now",
    features: {
      credits: "{{subCredits}} credits per month",
      allModels: "All {{modelCount}} chat models",
      allFeatures: "All features included",
      cancel: "Cancel anytime",
    },
  },

  // Higher subscription tiers (credits and prices come from config)
  subscriptionPlus: {
    name: "Plus",
  },
  subscriptionPro: {
    name: "Pro",
  },
  subscriptionUltra: {
    name: "Ultra",
  },

  // Credit pack product
  creditPack: {
    name: "Credit pack",
    description:
      "Only available with an active subscription. Pack credits never expire.",
    longDescription:
      "Run low before your plan renews? Add a pack. Packs stack on top of your monthly credits and never expire.",
    features: {
      credits: "{{packCredits}} credits per pack",
      allModels: "All {{modelCount}} chat models included",
      allFeatures: "All features included",
      multiple: "Buy multiple packs",
      permanent: "Credits never expire",
    },
  },

  // Large credit pack: retired, no longer sold. Shown only on past purchases.
  creditPackLarge: {
    name: "Large Credit Pack (retired)",
    description: "No longer sold. Credits already bought stay valid.",
  },
};
