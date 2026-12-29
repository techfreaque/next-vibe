export const translations = {
  category: "Sales",
  tags: {
    sales: "sales",
    pricelist: "pricelist",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company this pricelist belongs to.",
      placeholder: "Pick a company",
    },
    pricelistId: {
      label: "Pricelist",
      description: "The pricelist to open or change.",
    },
    itemId: {
      label: "Price rule",
      description: "The price rule to remove.",
    },
    name: {
      label: "Name",
      description: "For example Wholesale or VIP customers.",
      placeholder: "Wholesale",
    },
    currency: {
      label: "Currency",
      description:
        "Applies to quotes, orders and invoices in this currency only.",
      placeholder: "EUR",
    },
    isDefault: {
      label: "Company default",
      description:
        "Used for customers without their own pricelist. One default per currency.",
    },
    productId: {
      label: "Product",
      description: "Leave empty to apply the rule to every product.",
      placeholder: "All products",
    },
    minQuantity: {
      label: "From quantity",
      description: "The rule applies from this quantity per line.",
      placeholder: "1",
    },
    fixedPrice: {
      label: "Fixed unit price",
      description: "Net price per unit. Set either this or a discount.",
      placeholder: "80.00",
    },
    discountPercent: {
      label: "Discount on list price (%)",
      description: "Percent off the product's list price.",
      placeholder: "10",
    },
    validFrom: {
      label: "Valid from",
      description: "First day the rule applies. Empty = no start date.",
      placeholder: "Pick a date",
    },
    validTo: {
      label: "Valid until",
      description: "Last day the rule applies. Empty = no end date.",
      placeholder: "Pick a date",
    },
    sortOrder: {
      label: "Order",
      description: "Breaks ties between equal rules: lower first.",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "Name",
    currency: "Currency",
    isDefault: "Default",
    isActive: "Active",
    itemCount: "Rules",
    canWrite: "Can edit",
    items: "Price rules",
    product: "Product",
    allProducts: "All products",
    minQuantity: "From qty",
    price: "Price",
    validity: "Valid",
    always: "Always",
  },
  prices: {
    title: "What a customer pays",
    titleShort: "Check a price",
    description:
      "The price a quote, order or invoice line gets, with the customer's price list and quantity discounts.",
    customer: "Customer",
    customerHint: "Empty = the price without a customer.",
    items: "Products",
    itemsHint: "Product and quantity of each line.",
    quantity: "Quantity",
    none: "No price set",
  },
  list: {
    title: "Price lists",
    titleShort: "Price lists",
    description:
      "Customer and volume prices. New quote, order and invoice lines take the price from the customer's pricelist.",
    success: {
      title: "Pricelists loaded",
      description: "The company's pricelists are listed.",
    },
    widget: {
      add: "New price list",
      empty: "No price lists yet. Lines use the product list price.",
      defaultBadge: "Default",
    },
  },
  get: {
    title: "Pricelist",
    titleShort: "Pricelist",
    description: "The price rules of one pricelist.",
    success: {
      title: "Pricelist loaded",
      description: "The pricelist and its rules are shown.",
    },
    widget: {
      addItem: "Add price rule",
      edit: "Edit",
      archive: "Archive",
      remove: "Remove",
      noItems: "No price rules yet.",
      discount: "{{percent}}% off list price",
      fromTo: "{{from}} to {{to}}",
      from: "from {{date}}",
      until: "until {{date}}",
      archived: "Archived",
    },
  },
  create: {
    title: "New pricelist",
    titleShort: "New pricelist",
    description: "Name it and pick the currency. Add price rules next.",
    success: {
      title: "Pricelist created",
      description: "Add price rules, then assign it to customers.",
    },
    widget: {
      openPricelist: "Open pricelist",
    },
  },
  update: {
    title: "Edit pricelist",
    titleShort: "Edit",
    description: "Rename it or make it the company default.",
    success: {
      title: "Pricelist saved",
      description: "New lines use the changed pricelist.",
    },
  },
  archive: {
    title: "Archive pricelist",
    titleShort: "Archive",
    description: "Stop using this pricelist for new lines.",
    success: {
      title: "Pricelist archived",
      description: "New lines use the list price or the company default.",
    },
    widget: {
      consequence:
        "Existing quotes, orders and invoices keep their prices. Customers on this pricelist fall back to the company default.",
    },
  },
  itemAdd: {
    title: "Add price rule",
    titleShort: "Add rule",
    description:
      "A fixed price or a discount on the list price, for one product or all.",
    success: {
      title: "Price rule added",
      description: "New lines use it from now on.",
    },
  },
  itemRemove: {
    title: "Remove price rule",
    titleShort: "Remove rule",
    description: "Delete this rule from the pricelist.",
    success: {
      title: "Price rule removed",
      description: "Existing documents keep their prices.",
    },
    widget: {
      consequence: "Existing quotes, orders and invoices keep their prices.",
    },
  },
  widget: {
    back: "Back",
    cancel: "Cancel",
    create: "Create",
    save: "Save",
  },
  errors: {
    noCompany: "You are not a member of any company yet.",
    pricelistNotFound: "This pricelist does not exist in this company.",
    itemNotFound: "This price rule does not exist in this pricelist.",
    priceOrDiscount: "Set either a fixed price or a discount, not both.",
    validity: "The end date must not be before the start date.",
    productNotFound: "This product does not exist in this company.",
    archived: "Archived pricelists cannot be changed.",
    invalidCurrency: "This currency is not supported.",
    validation: {
      title: "Check your input",
      description: "Some values are missing or out of range.",
    },
    network: {
      title: "Network error",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to manage pricelists.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company cannot change pricelists.",
    },
    notFound: {
      title: "Not found",
      description: "This pricelist does not exist in this company.",
    },
    server: {
      title: "Server error",
      description: "The pricelist could not be processed.",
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
      description: "The pricelist was changed meanwhile. Reload and retry.",
    },
  },
};
