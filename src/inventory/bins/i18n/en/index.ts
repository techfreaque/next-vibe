export const translations = {
  tags: {
    inventory: "inventory",
    warehouse: "warehouse",
    bins: "bins",
  },
  list: {
    title: "Storage places",
    titleShort: "Storage places",
    description:
      "Shelves and places inside your warehouses, so everybody finds the goods.",
    success: "Storage places loaded",
    empty: "No storage places yet",
    back: "Back",
    createAction: "New storage place",
    statusInactive: "Inactive",
    emptyHint:
      "Give each shelf a short code such as A-01. You can then store batches there and find them again.",
  },
  create: {
    title: "New storage place",
    titleShort: "New storage place",
    description:
      "Give a shelf a short code. Zone, aisle and shelf help people find it.",
    success: "Storage place created",
    createdNotice: "Bin {{code}} is now ready in warehouse {{warehouseName}}.",
    submitAction: "Create storage place",
    sectionTitle: "Where is it?",
    backToList: "All storage places",
    createAnother: "Create another",
  },
  fields: {
    id: "Bin ID",
    companyId: "Company",
    warehouseId: "Warehouse",
    warehouseName: "Warehouse",
    warehouseCode: "Warehouse code",
    code: "Code",
    zone: "Zone",
    aisle: "Aisle",
    shelf: "Shelf",
    isActive: "Active",
    createdAt: "Created at",
    updatedAt: "Updated at",
    bins: "Storage places",
    total: "Total",
    location: "Location",
    status: "Status",
    search: "Search",
  },
  placeholders: {
    code: "e.g. A-01-S2",
    zone: "e.g. Cold Storage",
    aisle: "e.g. Aisle 01",
    shelf: "e.g. Shelf 2B",
  },
  errors: {
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to access warehouse bins.",
    },
    validation: {
      title: "Invalid bin details",
      description: "Check the warehouse selection and bin code.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You do not have permission to manage bins for this company.",
    },
    notFound: {
      title: "Not found",
      description: "The requested warehouse or bin was not found.",
    },
    conflict: {
      title: "Duplicate bin code",
      description:
        "A bin with this code already exists in the selected warehouse.",
    },
    server: {
      title: "Server error",
      description: "Unable to process warehouse bins right now.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred while processing bins.",
    },
    network: {
      title: "Network error",
      description: "Connection interrupted while loading warehouse bins.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes in this bin form.",
    },
  },
};
