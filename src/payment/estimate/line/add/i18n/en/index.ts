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
  category: "Quotes",
  tags: { payment: "payment", estimate: "quote", lines: "lines" },
  post: {
    title: "Add quote line",
    titleShort: "Add line",
    description: "Add a line item to a quote",
    form: {
      title: "Add quote line",
      description: "Add a product or service to this quote",
    },
    response: {
      success: "Success",
      message: "Status message",
      line: {
        currency: "Currency",
        title: "Line item",
        subtitle: "Added line details",
        id: "Line ID",
        estimateId: "Quote ID",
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
        description: "Check the line item details",
      },
      server: { title: "Server error", description: "Internal server error" },
      unknown: {
        title: "Unknown error",
        description: "An unknown error occurred",
      },
      network: {
        title: "Network error",
        description: "Network error occurred",
      },
      forbidden: { title: "Forbidden", description: "Access denied" },
      notFound: { title: "Not found", description: "Quote not found" },
      conflict: {
        title: "Conflict",
        description: "Quote must be in DRAFT status to add lines",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Line added",
      description: "Line item added to the quote",
    },
  },
  estimateId: {
    label: "Quote ID",
    description: "The quote to add a line to",
    placeholder: "Quote UUID",
  },
  description: {
    label: "Description",
    description: "Product or service description",
    placeholder: "e.g. Web development - 10 hours",
  },
  productId: {
    label: "Product ID",
    description: "Optional product reference",
    placeholder: "Product UUID",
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
    description: "Tax rate as decimal (e.g. 0.23 for 23%)",
    placeholder: "0.23",
  },
  widget: {
    searchProduct: "Search product",
    searchPlaceholder: "Product name or SKU...",
    searchButton: "Search",
    clearProduct: "Clear",
    noProductResults: "No products found.",
    orManual: "or enter manually",
    multiplier: "×",
    taxLabel: "tax",
    linePreview: "Line total",
    addAnotherLine: "Add another line",
    viewEstimate: "Back to quote",
    submit: "Add line",
  },
};
