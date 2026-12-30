export const translations = {
  group: {
    title: "Change group prices",
    category: "Product group",
    percent: "Price change",
    hint: "Enter 5 for a 5% increase. Use a minus sign to lower prices.",
    apply: "Change selling prices",
    saved: "{{count}} products updated by {{change}}.",
    view: "See products in this group",
    categoryError: "Choose a group with products in this business.",
    percentError:
      "Enter a percentage greater than −100 and no more than 1000, other than zero.",
    scope:
      "This changes the group's selling prices. Past sales documents keep their prices and price list rules still apply.",
    preview: "Check the new prices",
    before: "Current price",
    after: "New price",
    example: "{{before}} → {{after}}",
  },
  tags: {
    products: "products",
  },
  enums: {
    productType: {
      service: "Service",
      physical: "Physical",
      digital: "Digital",
    },
  },
  title: "Edit selected products",
  titleShort: "Edit products",
  description:
    "Set one field on many products at once: type, category, active, unit, currency or tax rate.",
  success: {
    title: "Products updated",
    description: "Each selected product shows whether it changed.",
  },
  fields: {
    ids: "Products",
    type: "Type",
    categoryId: "Category",
    isActive: "Active",
    isActiveHint:
      "Inactive products stay on past documents but are hidden from new ones.",
    unit: "Unit",
    unitPlaceholder: "e.g. piece, hour, kg",
    currency: "Currency",
    defaultTaxRate: "Default tax rate",
    defaultTaxRateHint: "As a fraction: 0.2 means 20 %.",
  },
  response: {
    updated: "Changed",
    failed: "Not changed",
    results: "Result per product",
  },
  errors: {
    noChange: "Choose one field to change.",
    validation: {
      title: "Check the value",
      description: "The value is missing or has the wrong format.",
    },
    network: {
      title: "No connection",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in first",
      description: "Products belong to an account.",
    },
    forbidden: {
      title: "Not allowed",
      description: "Changing company products needs admin rights.",
    },
    notFound: {
      title: "Not found",
      description: "Some products do not exist.",
    },
    server: {
      title: "Server error",
      description: "Something went wrong on our side. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Try again or reload the page.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Conflict",
      description: "Another change got there first. Reload and try again.",
    },
  },
};
