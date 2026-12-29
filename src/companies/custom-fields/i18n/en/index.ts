export const translations = {
  tags: {
    customFields: "custom fields",
    settings: "settings",
  },
  enums: {
    entity: {
      contactPartner: "Contacts",
      product: "Products",
      project: "Projects",
    },
    fieldType: {
      text: "Text",
      number: "Number",
      date: "Date",
      boolean: "Yes or no",
      choice: "Choice list",
    },
    status: {
      active: "Active",
      archived: "Archived",
      all: "All",
    },
  },
  fields: {
    settings: "Field settings",
    companyId: "Company",
    entity: "Record type",
    entityHint: "Where the field appears: contacts, products or projects.",
    status: "Status",
    label: "Field name",
    labelHint:
      "Shown on the record and as a list column, exactly as you type it.",
    labelPlaceholder: "e.g. Region, Contract number, Machine type",
    fieldType: "Type",
    options: "Choices",
    optionsHint: "For a choice list: one choice per line.",
    optionsPlaceholder: "North\nSouth\nExport",
    required: "Required",
    requiredHint: "Enter a value before saving custom fields.",
    showInList: "Show as list column",
    showInListHint: "Adds a column to the list and a filter to its search.",
    position: "Order",
    isActive: "Active",
    isActiveHint: "Archived fields keep their values but are hidden.",
    fieldId: "Field",
    recordId: "Record",
    values: "Values",
    key: "Key",
    createdAt: "Created",
    updatedAt: "Updated",
    usage: "Records with a value",
    canManage: "Can manage fields",
    canEdit: "Can edit values",
    fieldsTotal: "Fields",
  },
  list: {
    title: "Custom fields",
    titleShort: "Custom fields",
    description:
      "Extra fields your company adds to contacts, products and projects, with list columns and filters.",
    empty: "No custom fields yet",
    emptyHint:
      "Add a field such as Region or Contract number. It shows up on every contact, product or project.",
    success: "Custom fields loaded",
  },
  create: {
    title: "Add custom field",
    titleShort: "Add field",
    description:
      "Add a field to every contact, product or project of the company. The name you type is shown as is.",
    action: "Add field",
    success: "Field added",
  },
  update: {
    title: "Edit custom field",
    titleShort: "Edit field",
    description:
      "Rename a custom field, change its choices or archive it. Stored values stay.",
    action: "Save field",
    success: "Field saved",
  },
  values: {
    title: "Custom field values",
    titleShort: "Custom fields",
    description:
      "The company's custom fields on one contact, product or project.",
    success: "Values loaded",
    heading: "Custom fields",
    noFields: "No custom fields for this record type yet.",
    manage: "Manage fields",
    readOnly: "You can view these values. Changing them needs member access.",
    choose: "Choose",
    none: "None",
  },
  save: {
    title: "Save custom field values",
    titleShort: "Save values",
    description:
      "Save the values of the company's custom fields on one contact, product or project.",
    action: "Save",
    success: "Values saved",
  },
  errors: {
    validation: {
      title: "Check the field",
      description: "A value is missing or has the wrong format.",
    },
    network: {
      title: "No connection",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in first",
      description: "Custom fields belong to a company account.",
    },
    forbidden: {
      title: "Not allowed",
      description:
        "Managing fields needs owner or admin rights; editing values needs member rights.",
    },
    notFound: {
      title: "Not found",
      description: "This field or record does not exist in the company.",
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
      title: "Name already taken",
      description: "Another field of this record type has the same name.",
    },
    optionsRequired: "A choice list needs at least one choice.",
    tooManyFields: "A record type holds at most {{max}} custom fields.",
    invalidValue: "{{field}}: the value does not fit this field.",
    requiredValue: "{{field}} needs a value.",
    unknownField: "{{field}} is not a field of this record type.",
    typeLocked: "The type of a field with stored values cannot change.",
  },
};
