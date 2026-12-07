export const translations = {
  tags: {
    purchasing: "purchasing",
    vendorPrice: "vendor price",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company whose vendor prices you manage.",
      placeholder: "Select a company",
    },
    vendorId: {
      label: "Vendor",
      description: "The supplier who sells this product.",
      placeholder: "Select a vendor",
    },
    productId: {
      label: "Product",
      description: "The product you buy from this vendor.",
      placeholder: "Select a product",
    },
    vendorProductCode: {
      label: "Vendor product code",
      description: "The vendor's own article number, printed on the order.",
      placeholder: "e.g. ACM-4711",
    },
    vendorProductName: {
      label: "Vendor product name",
      description: "The name the vendor uses for this product.",
      placeholder: "e.g. Office chair, black",
    },
    currency: {
      label: "Currency",
      description: "Currency of the price. Defaults to the vendor's currency.",
      placeholder: "EUR",
    },
    price: {
      label: "Unit price",
      description: "Net price per unit from this quantity on.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Minimum quantity",
      description:
        "The price applies from this quantity. Replenishment never orders less.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Lead time (days)",
      description: "Days from order to delivery.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Preferred vendor",
      description:
        "Replenishment orders from this vendor first. Only one vendor per product can be preferred.",
    },
    validFrom: {
      label: "Valid from",
      description: "First day the price applies. Empty means already valid.",
    },
    validTo: {
      label: "Valid until",
      description: "Last day the price applies. Empty means no end date.",
    },
    search: {
      label: "Search",
      description: "Vendor, product or vendor product code.",
      placeholder: "Search prices",
    },
    includeArchived: {
      label: "Show archived",
      description: "Also list archived prices.",
    },
    priceId: {
      label: "Vendor price",
      description: "The vendor price to change.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Vendor",
    productName: "Product",
    isActive: "Active",
    canWrite: "Can edit",
    total: "Prices",
  },
  list: {
    title: "Vendor prices",
    titleShort: "Vendor prices",
    description:
      "What each vendor charges per product, from which quantity and how fast they deliver.",
    success: {
      title: "Vendor prices loaded",
      description: "The vendor prices are up to date.",
    },
    widget: {
      add: "Add vendor price",
      edit: "Edit",
      archive: "Archive",
      empty:
        "No vendor prices yet. Add one so purchase orders and replenishment know what to pay.",
      preferred: "Preferred",
      archived: "Archived",
      expired: "Expired",
      fromQuantity: "from {{quantity}}",
      leadTime: "{{days}} days",
      validRange: "{{from}} to {{to}}",
      validFromOnly: "from {{from}}",
      validToOnly: "until {{to}}",
      always: "Always",
      noCompany: "You are not a member of any company yet.",
      panelTitle: "Vendor prices",
    },
  },
  create: {
    title: "Add vendor price",
    titleShort: "New vendor price",
    description:
      "Record what a vendor charges for a product. Purchase order lines and replenishment use it.",
    success: {
      title: "Vendor price saved",
      description: "New purchase order lines for this product use this price.",
    },
  },
  update: {
    title: "Edit vendor price",
    titleShort: "Edit price",
    description: "Change the price, quantity, lead time or validity.",
    success: {
      title: "Vendor price updated",
      description: "The change applies to new purchase order lines.",
    },
  },
  archive: {
    title: "Archive vendor price",
    titleShort: "Archive",
    description: "Stop using this price for new orders.",
    consequence:
      "Existing purchase orders keep their prices. New lines and replenishment ignore this price.",
    success: {
      title: "Vendor price archived",
      description: "New orders no longer use this price.",
    },
  },
  widget: {
    back: "Back",
    cancel: "Cancel",
    create: "Save price",
    save: "Save changes",
  },
  errors: {
    validation: {
      title: "Check the price",
      description: "One or more fields are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to manage vendor prices.",
    },
    forbidden: {
      title: "No access",
      description:
        "You need write access to this company's purchasing to do this.",
    },
    notFound: {
      title: "Vendor price not found",
      description:
        "This vendor price does not exist or belongs to another company.",
    },
    server: {
      title: "Server error",
      description: "The vendor price could not be saved. Try again.",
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
      description:
        "The vendor price changed in the meantime. Reload and try again.",
    },
    vendorNotFound:
      "This vendor does not exist, is inactive or belongs to another company.",
    productNotFound:
      "This product does not exist or belongs to another company.",
    invalidValidity: "The end date must be on or after the start date.",
    noCompany: "You are not a member of any company yet.",
  },
};
