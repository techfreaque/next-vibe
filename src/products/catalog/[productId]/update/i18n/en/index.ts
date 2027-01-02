export const translations = {
  enums: {
    productType: {
      service: "Service",
      physical: "Goods",
      digital: "Digital",
    },
  },
  tags: {
    products: "Products",
    catalog: "Catalog",
    update: "Update",
  },
  patch: {
    title: "Edit product",
    titleShort: "Edit product",
    description: "Update fields on an existing catalog product.",
    purchasePrice: {
      title: "Purchase price",
      label: "Purchase price per unit",
      description:
        "Enter what you pay per unit before tax. The ranking uses this to estimate any missing purchase costs.",
      invalid: "Enter a valid purchase price of zero or more.",
      currencyChanged:
        "The product’s currency changed. Reopen the report and enter the price again.",
      save: "Save purchase price",
      saved: "Purchase price saved",
      next: "Check the updated ranking. Add a price for any other products still marked as missing one.",
      back: "View ranking",
    },
    productId: {
      label: "Product ID",
      description: "The ID of the product to update",
    },
    name: {
      label: "Product name",
      description: "Updated name for the product",
      placeholder: "Web design package",
    },
    productDescription: {
      label: "Description",
      description: "Updated product description",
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
      description: "Updated product type",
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
      description: "Updated 3-letter ISO currency code",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "VAT",
      description:
        "Used on new quotes and invoices. As a decimal: 0.19 for 19%",
      placeholder: "0.19",
    },
    categoryId: {
      label: "Category",
      description: "Groups your products in lists",
    },
    imageUrl: {
      label: "Image URL",
      description: "Updated product image URL",
      placeholder: "https://example.com/product.jpg",
    },
    isActive: {
      label: "Active",
      description: "Whether the product is available in the catalog",
    },
    errors: {
      validation: {
        title: "Validation error",
        description: "Check the fields and try again",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in to update a product",
      },
      forbidden: {
        title: "Forbidden",
        description: "You do not have permission to update this product",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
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
        description: "Product not found",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Your changes are saved.",
      description: "Product details have been saved.",
    },
    response: {
      id: "Product ID",
      name: "Product name",
    },
    widget: {
      save: "Save changes",
      catalogCompany: "Catalog company",
      billingCadence: "Billing cadence",
      oneTime: "One-time purchase",
      personalCatalog: "Personal catalog",
      companyUnavailable: "Company name unavailable",
      couldNotLoad: "Could not load the product.",
      retry: "Retry",
      backToList: "Back to products",
      back: "Back",
    },
  },
};
