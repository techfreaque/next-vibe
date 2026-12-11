export const translations = {
  category: "Products",
  tags: {
    products: "products",
    admin: "admin",
  },
  post: {
    title: "Sync plans and packs to the catalog",
    titleShort: "Plan catalog sync",
    description:
      "Writes every plan and credit pack from the pricing config into the product catalog, with one price per currency. Retired items are switched off. Runs daily.",
    response: {
      companies: "Companies",
      created: "Products created",
      updated: "Products updated",
      prices: "Prices written",
      deactivated: "Switched off",
    },
    widget: {
      hint: "Runs daily on its own. Safe to run by hand: rows are matched by SKU, never duplicated.",
      submit: "Sync now",
      summary:
        "{{companies}} companies, {{created}} created, {{updated}} updated, {{prices}} prices, {{deactivated}} switched off",
    },
  },
  catalog: {
    monthly: "{{name}} (monthly)",
    yearly: "{{name}} (yearly)",
    oneTime: "{{name}}",
    descMonthly: "{{credits}} credits every month, billed monthly.",
    descYearly: "{{credits}} credits every month, billed once a year.",
    descOneTime: "{{credits}} credits, one-time top-up for subscribers.",
  },
  task: {
    description: "Keeps the product catalog equal to the plan and pack pricing",
  },
  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the request",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in as an admin",
    },
    forbidden: {
      title: "Admins only",
      description: "Only admins can sync the plan catalog",
    },
    notFound: {
      title: "Not found",
      description: "Resource not found",
    },
    conflict: {
      title: "Conflict",
      description: "Data changed in the meantime, run again",
    },
    server: {
      title: "Server error",
      description: "The plan catalog could not be synced",
    },
    network: {
      title: "Network error",
      description: "Request did not reach the server",
    },
    unknown: {
      title: "Unknown error",
      description: "Something unexpected failed",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first",
    },
  },
  success: {
    title: "Synced",
    description: "Plan catalog is up to date",
  },
};
