export const translations = {
  tags: {
    purchasing: "purchasing",
    vendorPrice: "supplier price",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company whose supplier prices you manage.",
      placeholder: "Select a company",
    },
    vendorId: {
      label: "Supplier",
      description: "The supplier who sells this product.",
      placeholder: "Select a supplier",
    },
    productId: {
      label: "Product",
      description: "The product you buy from this vendor.",
      placeholder: "Select a product",
    },
    vendorProductCode: {
      label: "Supplier product code",
      description: "The supplier's own article number, printed on the order.",
      placeholder: "e.g. ACM-4711",
    },
    vendorProductName: {
      label: "Supplier product name",
      description: "The name the supplier uses for this product.",
      placeholder: "e.g. Office chair, black",
    },
    currency: {
      label: "Currency",
      description:
        "Currency of the price. Defaults to the supplier's currency.",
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
      label: "Preferred supplier",
      description:
        "Replenishment orders from this supplier first. Only one supplier per product can be preferred.",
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
      description: "Supplier, product or supplier product code.",
      placeholder: "Search prices",
    },
    includeArchived: {
      label: "Show archived",
      description: "Also list archived prices.",
    },
    priceId: {
      label: "Supplier price",
      description: "The supplier price to change.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Supplier",
    productName: "Product",
    isActive: "Active",
    canWrite: "Can edit",
    total: "Prices",
  },
  list: {
    title: "Supplier prices",
    titleShort: "Supplier prices",
    description:
      "What each supplier charges per product, from which quantity and how fast they deliver.",
    success: {
      title: "Supplier prices loaded",
      description: "The supplier prices are up to date.",
    },
    widget: {
      import: "Import DATANORM",
      add: "Add supplier price",
      edit: "Edit",
      archive: "Archive",
      empty:
        "No supplier prices yet. Add one so purchase orders and replenishment know what to pay.",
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
      panelTitle: "Supplier prices",
    },
  },
  create: {
    title: "Add supplier price",
    titleShort: "New supplier price",
    description:
      "Record what a supplier charges for a product. Purchase order lines and replenishment use it.",
    success: {
      title: "Supplier price saved",
      description: "New purchase order lines for this product use this price.",
    },
  },
  update: {
    title: "Edit supplier price",
    titleShort: "Edit price",
    description: "Change the price, quantity, lead time or validity.",
    success: {
      title: "Supplier price updated",
      description: "The change applies to new purchase order lines.",
    },
  },
  archive: {
    title: "Archive supplier price",
    titleShort: "Archive",
    description: "Stop using this price for new orders.",
    consequence:
      "Existing purchase orders keep their prices. New lines and replenishment ignore this price.",
    success: {
      title: "Supplier price archived",
      description: "New orders no longer use this price.",
    },
  },
  widget: {
    back: "Back",
    cancel: "Cancel",
    create: "Save price",
    save: "Save changes",
    more: "Supplier's code, minimum quantity and dates",
  },
  datanorm: {
    title: "Import a DATANORM catalogue",
    titleShort: "DATANORM",
    description:
      "Bring in your wholesaler's articles, prices and product groups. You see what will change before anything is saved.",
    enter: "Import",
    entered: "Imported",
    version: "DATANORM version",
    articles: "Articles",
    changeNew: "New",
    changePrice: "New price",
    changeSame: "Unchanged",
    changeArchived: "Archived",
    changeNumber: "New number",
    charset: "Character set",
    charsets: {
      utf8: "UTF-8",
      windows1252: "Windows (ANSI)",
      dos: "DOS (850/437)",
    },
    noteCharset:
      "Character set read: {{charset}}. Check the umlauts in the list below.",
    tiers: "Graduated prices",
    categories: "Product groups",
    unknown: "Unknown articles",
    withoutPrice: "Without price",
    withoutListPrice: "Without list price",
    withoutDiscount: "Without discount",
    missingGroups: "Discount groups without a discount",
    unreadable: "Unreadable lines",
    choose: "Choose files",
    other: "Choose other files",
    done: "The catalogue is imported.",
    show: "Show supplier prices",
    summary: "Result",
    check: "What will change",
    nothing: "Nothing changes.",
    noteDiscount:
      "List price but no discount, new ones are saved at the list price: {{count}} (groups: {{groups}}). Add the .RAB file to get your price.",
    noteListPrice:
      "New articles without a list price, their sale price stays 0 until you set it: {{count}}.",
    notePrice: "New articles without a price, left out: {{count}}.",
    noteUnknown:
      "Price lines for articles this supplier has not sent yet: {{count}}. Import DATANORM.001 first.",
    noteUnreadable:
      "Lines that could not be read, left out: {{count}} ({{lines}})",
    noteKept:
      "Names and sale prices of products you already have stay as they are.",
    unit: "Unit",
    listPrice: "List price",
    yourPrice: "Your price",
    change: "Change",
    more: "The first {{count}} articles are shown.",
    import: "Import now",
    entering: "Importing…",
    files: {
      label: "DATANORM files",
      description:
        "The wholesaler's files: DATANORM.001 and, if you have them, .RAB, .WRG and DATPREIS. Choose them all at once.",
    },
    success: {
      title: "Files read",
      description: "The result shows what changed.",
    },
    errors: {
      tooLarge: "The files are too large or too many. Import fewer at once.",
      notDatanorm: "These are not DATANORM 4 or 5 files.",
      noArticles: "The files hold no articles or prices.",
      partial:
        "The import stopped partway. Import the same files again: nothing is added twice.",
      tooMany: "More than {{max}} articles. Import the catalogue in parts.",
    },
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
      description: "Sign in to manage supplier prices.",
    },
    forbidden: {
      title: "No access",
      description:
        "You need write access to this company's purchasing to do this.",
    },
    notFound: {
      title: "Supplier price not found",
      description:
        "This supplier price does not exist or belongs to another company.",
    },
    server: {
      title: "Server error",
      description: "The supplier price could not be saved. Try again.",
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
        "The supplier price changed in the meantime. Reload and try again.",
    },
    vendorNotFound:
      "This supplier does not exist, is inactive or belongs to another company.",
    productNotFound:
      "This product does not exist or belongs to another company.",
    invalidValidity: "The end date must be on or after the start date.",
    noCompany: "You are not a member of any company yet.",
  },
};
