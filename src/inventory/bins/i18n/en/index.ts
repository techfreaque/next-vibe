export const translations = {
  tags: {
    inventory: "inventory",
    warehouse: "warehouse",
    bins: "bins",
  },
  list: {
    title: "Warehouse bins",
    titleShort: "Bins",
    description:
      "Browse physical storage bins, zones, aisles, and shelves per warehouse.",
    success: "Warehouse bins loaded",
    empty: "No storage bins have been created for this scope yet.",
    createAction: "New bin",
    back: "Back",
    allStatuses: "All statuses",
    activeOnly: "Active only",
    inactiveOnly: "Inactive only",
    pickCompany: "Select a company to view warehouse bins.",
    totalLabel: "Total bins",
    activeLabel: "Active bins",
    zonesLabel: "Distinct zones",
    statusActive: "Active",
    statusInactive: "Inactive",
  },
  create: {
    title: "Create warehouse bin",
    titleShort: "New bin",
    description:
      "Define a storage bin code with optional zone, aisle, and shelf coordinates.",
    success: "Warehouse bin created",
    createdNotice: "Bin {{code}} is now ready in warehouse {{warehouseName}}.",
    submitAction: "Create bin",
    sectionTitle: "Bin location",
    backToList: "All bins",
    createAnother: "Create another",
  },
  fields: {
    id: "Bin ID",
    companyId: "Company",
    warehouseId: "Warehouse",
    warehouseName: "Warehouse",
    warehouseCode: "Warehouse code",
    code: "Bin code",
    zone: "Zone",
    aisle: "Aisle",
    shelf: "Shelf",
    isActive: "Active",
    createdAt: "Created at",
    updatedAt: "Updated at",
    bins: "Bins",
    total: "Total",
    location: "Location",
    status: "Status",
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
