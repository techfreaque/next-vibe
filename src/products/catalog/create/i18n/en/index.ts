export const translations = {
  enums: {
    productType: {
      service: "Service",
      physical: "Goods",
      digital: "Digital",
    },
  },
  variants: {
    title: "Sizes and prices",
    add: "Add sizes",
    name: "Size",
    price: "Price per item",
    addMore: "Add another size",
    remove: "Remove size",
    single: "Use one price",
    nameError: "Enter a different name for each size.",
    priceError: "Enter a price of zero or more.",
    saved:
      "{{count}} sizes saved. Each has its own selling price. You can now add stock for each size.",
  },
  tags: {
    products: "Products",
    catalog: "Catalog",
    create: "Create",
  },
  opening: {
    piece: "piece",
    quantity: "Opening stock",
    warehouse: "Warehouse for opening stock",
    more: "More details",
    saved: "{{quantity}} in stock. Your product is saved.",
    viewStock: "View stock",
    warehouseError: "Opening stock needs an active warehouse in your company.",
    quantityError:
      "Enter a quantity of 0 or more with up to four decimal places.",
    priceHint: "Per piece, before tax",
    nameExample: "e.g. Ceramic mug",
  },
  post: {
    title: "New product",
    titleShort: "New product",
    description: "Add a product or service to your catalog.",
    name: {
      label: "Product name",
      description: "Name of the product or service",
      placeholder: "Web design package",
    },
    productDescription: {
      label: "Description",
      description: "Short description of what the product or service includes",
      placeholder: "Full website design including up to 5 pages",
    },
    sku: {
      label: "Article number",
      description: "Your own number for this product (SKU)",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "The barcode number on the article (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "Product type",
      description: "Whether this is a service, physical good, or digital item",
      placeholder: "Select type",
    },
    unit: {
      label: "Unit",
      description: "What the price is for: hour, piece, license",
      placeholder: "hour",
    },
    basePrice: {
      label: "Net price",
      description: "Without VAT, per unit",
      placeholder: "150.00",
    },
    currency: {
      label: "Currency",
      description: "3-letter ISO currency code",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "VAT",
      description:
        "Used on new quotes and invoices. As a decimal: 0.19 for 19%",
      placeholder: "0.19",
    },
    companyId: {
      label: "Company",
      description: "Associate this product with a company",
    },
    categoryId: {
      label: "Category",
      description: "Groups your products in lists",
    },
    imageUrl: {
      label: "Image URL",
      description: "URL to a product image",
      placeholder: "https://example.com/product.jpg",
    },
    isSubscription: {
      label: "Subscription product",
      description: "Charge customers on a recurring basis",
    },
    billingInterval: {
      label: "Billing interval",
      description: "How often customers are charged",
      placeholder: "Select interval",
      monthly: "Monthly",
      yearly: "Yearly",
    },
    errors: {
      validation: {
        title: "Validation error",
        description: "Check the form fields and try again",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in to create a product",
      },
      forbidden: {
        title: "Forbidden",
        description: "You do not have permission to create this product",
      },
      conflict: {
        title: "Already exists",
        description: "A product with this SKU already exists",
      },
      server: {
        title: "Server error",
        description: "Something went wrong on our end. Try again.",
      },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      network: {
        title: "Network error",
        description: "Check your connection and try again",
      },
      notFound: {
        title: "Not found",
        description: "Resource not found",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Product created",
      description: "Your product is now in the catalog.",
    },
    response: {
      id: "Product ID",
      name: "Product name",
    },
    widget: {
      save: "Save product",
      otherRate: "Other rate",
      viewProduct: "View product",
      backToList: "Back to products",
      back: "Back",
    },
  },
};
