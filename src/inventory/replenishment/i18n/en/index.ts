export const translations = {
  tags: {
    inventory: "inventory",
    replenishment: "replenishment",
    reorderRule: "reorder rule",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company whose stock you replenish.",
      placeholder: "Select a company",
    },
    warehouseId: {
      label: "Warehouse",
      description: "The warehouse the goods are ordered for.",
      placeholder: "Select a warehouse",
    },
    productId: {
      label: "Product",
      description: "The product the rule applies to.",
      placeholder: "Select a product",
    },
    vendorId: {
      label: "Supplier",
      description: "Show only products ordered from this vendor.",
      placeholder: "Select a supplier",
    },
    noVendor: {
      label: "No supplier",
      description: "Show only products without a usable supplier price.",
    },
    search: {
      label: "Search",
      description: "Product name, SKU or warehouse.",
      placeholder: "Search products",
    },
    reorderPoint: {
      label: "Minimum stock",
      description:
        "Reorder when the forecast (on hand minus reserved plus on order) drops below this. Empty removes the rule.",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "Order quantity",
      description:
        "How much to order at least. Replenishment orders more if the gap to the minimum is bigger.",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "Rows to order",
      description:
        "The report rows to order. Empty orders every row that has a vendor.",
    },
  },
  response: {
    id: "ID",
    productName: "Product",
    sku: "SKU",
    warehouseName: "Warehouse",
    onHand: "On hand",
    reserved: "Reserved",
    onOrder: "Ordered or in transit",
    projected: "After deliveries",
    reorderPoint: "Minimum",
    reorderQuantity: "Order quantity",
    suggestedQuantity: "To order",
    vendorName: "Supplier",
    unitPrice: "Unit price",
    currency: "Currency",
    leadTimeDays: "Lead time (days)",
    expectedDate: "Expected arrival",
    noVendor: "No supplier",
    canWrite: "Can edit",
    hasRule: "Rule set",
  },
  report: {
    title: "What to reorder",
    titleShort: "What to reorder",
    description:
      "Products running below their minimum, how much to order and from whom.",
    success: {
      title: "Replenishment loaded",
      description: "These products need ordering.",
    },
    widget: {
      configuredQuantity: "Configured order quantity: {{quantity}}",
      orderAll: "Order all",
      order: "Order",
      empty:
        "Nothing to reorder. Every product with a rule is above its minimum.",
      noVendor: "No supplier",
      noCompany: "You are not a member of any company yet.",
      onOrderNote:
        "This list covers products with a minimum stock level. Open orders, drafts and incoming transfers count.",
      presetNoVendor: "Without supplier",
      rules: "Reorder rules",
      vendorPrices: "Supplier prices",
      leadTime: "{{days}} days",
      addPrice: "Add supplier price",
    },
  },
  order: {
    title: "Order these products",
    titleShort: "Order",
    description: "You get one draft order per supplier and warehouse.",
    consequence:
      "Draft orders are not sent. Review and send them from Purchasing.",
    success: {
      title: "Draft purchase orders created",
      description: "Next: review and send in Purchasing.",
    },
    response: {
      orders: "Draft purchase orders",
      poId: "Purchase order",
      poNumber: "Order number",
      vendorName: "Supplier",
      warehouseName: "Warehouse",
      lineCount: "products",
      total: "Total",
      currency: "Currency",
      withoutVendor: "Not ordered: no supplier",
    },
    widget: {
      net: "{{amount}} before tax",
      gross: "{{amount}} in total",
      createdOne: "One draft order is ready",
      created: "Draft orders created: {{count}}",
      none: "Nothing to order. Every product with a rule is covered.",
      open: "Open",
      skipped: "Skipped, add a supplier price first:",
      submit: "Create draft orders",
      submitOne: "Create draft order",
      products: {
        one: "{{count}} product",
        few: "{{count}} products",
        many: "{{count}} products",
        other: "{{count}} products",
      },
    },
  },
  reorderRuleList: {
    title: "Reorder rules",
    titleShort: "Reorder rules",
    description:
      "Minimum stock and order quantity per product and warehouse. Replenishment proposes orders from these rules.",
    success: {
      title: "Reorder rules loaded",
      description: "The reorder rules are up to date.",
    },
    widget: {
      add: "Add rule",
      edit: "Edit",
      remove: "Remove",
      empty:
        "No reorder rules yet. Add one so replenishment knows when to order.",
      noCompany: "You are not a member of any company yet.",
      below: "Below minimum",
    },
  },
  reorderRuleSet: {
    title: "Set reorder rule",
    titleShort: "Reorder rule",
    description:
      "Set the minimum stock and the order quantity of a product in a warehouse.",
    success: {
      title: "Reorder rule saved",
      description: "Replenishment uses the new minimum and order quantity.",
    },
  },
  widget: {
    back: "Back",
    cancel: "Cancel",
    save: "Save rule",
  },
  errors: {
    validation: {
      title: "Check the input",
      description: "One or more fields are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to manage replenishment.",
    },
    forbidden: {
      title: "No access",
      description:
        "You need write access to this company's inventory to do this.",
    },
    notFound: {
      title: "Not found",
      description: "This record does not exist or belongs to another company.",
    },
    server: {
      title: "Server error",
      description: "The request failed. Try again.",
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
      description: "The data changed in the meantime. Reload and try again.",
    },
    noVendor:
      "No supplier price for: {{products}}. Add a supplier price first, then order again.",
    warehouseNotFound:
      "This warehouse does not exist, is inactive or belongs to another company.",
    productNotFound:
      "This product does not exist or belongs to another company.",
    invalidRule: "The order quantity needs a minimum stock.",
    noCompany: "You are not a member of any company yet.",
    orderFailed: "Creating the draft order for {{vendor}} failed: {{reason}}",
  },
};
