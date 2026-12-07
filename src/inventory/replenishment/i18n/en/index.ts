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
      label: "Vendor",
      description: "Show only products ordered from this vendor.",
      placeholder: "Select a vendor",
    },
    noVendor: {
      label: "No vendor",
      description: "Show only products without a usable vendor price.",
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
    onOrder: "On order",
    projected: "Forecast",
    reorderPoint: "Minimum",
    reorderQuantity: "Order quantity",
    suggestedQuantity: "To order",
    vendorName: "Vendor",
    unitPrice: "Unit price",
    currency: "Currency",
    leadTimeDays: "Lead time (days)",
    expectedDate: "Expected arrival",
    noVendor: "No vendor",
    canWrite: "Can edit",
    hasRule: "Rule set",
  },
  report: {
    title: "Replenishment",
    titleShort: "Replenishment",
    description:
      "Products whose forecast is below the minimum, with the quantity to order, the vendor and the expected arrival.",
    success: {
      title: "Replenishment loaded",
      description: "These products need ordering.",
    },
    widget: {
      orderAll: "Order all",
      order: "Order",
      empty:
        "Nothing to reorder. Every product with a rule is above its minimum.",
      noVendor: "No vendor",
      noCompany: "You are not a member of any company yet.",
      onOrderNote:
        "On order counts open purchase orders including drafts, so ordering twice does not double the quantity.",
      presetNoVendor: "Without vendor",
      rules: "Reorder rules",
      vendorPrices: "Vendor prices",
      leadTime: "{{days}} days",
    },
  },
  order: {
    title: "Order replenishment",
    titleShort: "Order",
    description:
      "Create draft purchase orders for the suggested quantities: one per vendor, warehouse and currency, at the vendor price.",
    consequence:
      "Draft orders are not sent. Review and send them from Purchasing.",
    success: {
      title: "Draft purchase orders created",
      description: "Review and send them from Purchasing.",
    },
    response: {
      orders: "Draft purchase orders",
      poId: "Purchase order",
      poNumber: "Order number",
      vendorName: "Vendor",
      warehouseName: "Warehouse",
      lineCount: "Lines",
      total: "Total",
      currency: "Currency",
      withoutVendor: "Not ordered: no vendor",
    },
    widget: {
      created: "{{count}} draft purchase orders created",
      none: "Nothing to order. Every product with a rule is covered.",
      open: "Open",
      skipped: "Skipped, add a vendor price first:",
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
      "No vendor price for: {{products}}. Add a vendor price first, then order again.",
    warehouseNotFound:
      "This warehouse does not exist, is inactive or belongs to another company.",
    productNotFound:
      "This product does not exist or belongs to another company.",
    invalidRule: "The order quantity needs a minimum stock.",
    noCompany: "You are not a member of any company yet.",
    orderFailed: "Creating the draft order for {{vendor}} failed: {{reason}}",
  },
};
