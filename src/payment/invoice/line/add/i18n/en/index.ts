export const translations = {
  lineShape: {
    positionNumber: "Position",
    positionNumberHelp: "Number of the position, for example 01.020.",
    section: "Section",
    sectionHelp: "Heading the line belongs under.",
    unit: "Unit",
    unitHelp:
      "Unit of the quantity, as a UN/ECE code: H87 piece, HUR hour, DAY day, MTR metre, MTK square metre, MTQ cubic metre, KGM kg, TNE tonne, LTR litre, KMT km, SET set, LS lump sum, C62 one.",
  },
  category: "Billing",
  tags: {
    payment: "payment",
    invoice: "invoice",
    lines: "lines",
  },
  post: {
    title: "Add invoice line",
    titleShort: "Add line",
    description: "Add a line item to a draft invoice",
    form: {
      title: "Line item",
      description: "Define the billable item to add",
    },
    response: {
      success: "Line added",
      message: "Status message",
      line: {
        currency: "Currency",
        title: "Line details",
        subtitle: "Created invoice line",
        id: "Line ID",
        invoiceId: "Invoice ID",
        lineDescription: "Description",
        productId: "Product ID",
        quantity: "Quantity",
        unitPrice: "Unit price",
        taxRate: "Tax rate",
        taxAmount: "Tax amount",
        lineTotal: "Line total",
        sortOrder: "Sort order",
        createdAt: "Created at",
        updatedAt: "Updated at",
      },
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation error",
        description: "Invalid line item parameters",
      },
      server: {
        title: "Server error",
        description: "Internal server error occurred",
      },
      unknown: {
        title: "Unknown error",
        description: "An unknown error occurred",
      },
      network: {
        title: "Network error",
        description: "Network error occurred",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access forbidden",
      },
      notFound: {
        title: "Not found",
        description: "Invoice not found",
      },
      conflict: {
        title: "Conflict",
        description: "Invoice is not in draft status",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Line item added to invoice",
    },
  },
  invoiceId: {
    label: "Invoice ID",
    description: "The draft invoice to add this line to",
    placeholder: "Enter invoice ID",
  },
  description: {
    label: "Description",
    description: "What this line item represents",
    placeholder: "e.g. Web development - 10 hours",
  },
  productId: {
    label: "Product ID",
    description: "Optional product reference",
    placeholder: "Enter product ID",
  },
  quantity: {
    label: "Quantity",
    description: "Number of units",
    placeholder: "1",
  },
  unitPrice: {
    label: "Unit price",
    description:
      "Net price per unit. Leave empty after picking a product to use the customer's pricelist price.",
    placeholder: "0.00",
  },
  taxRate: {
    label: "Tax rate",
    description: "Tax rate as a decimal (e.g. 0.23 for 23%)",
    placeholder: "0.00",
  },
  revenueAccountId: {
    label: "Revenue account",
    description:
      "Books this line's net amount to this account. Empty uses the company's default revenue account.",
    placeholder: "Default revenue account",
  },
  dimensionId: {
    label: "Dimension",
    description:
      "Cost centre, project or department this line counts toward in the P&L by dimension.",
    placeholder: "No dimension",
  },
  widget: {
    accounting: "Accounting",
    accountingHint:
      "Optional. Only set these when this line books to another account or belongs to a cost centre or project.",
    searchProduct: "Search product catalog",
    searchPlaceholder: "Name or SKU…",
    searchButton: "Search",
    clearProduct: "Clear",
    noProductResults: "No matches. Enter the item details below.",
    orManual: "Or enter manually",
    multiplier: "×",
    taxLabel: "tax",
    manualTaxRate: "Other rate",
    linePreview: "Line total",
    lineAdded: "Line added",
    addAnotherLine: "Add another line",
    viewInvoice: "View invoice",
    submit: "Add line",
  },
};
