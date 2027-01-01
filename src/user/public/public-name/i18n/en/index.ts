export const translations = {
  title: "Check a public name",
  titleShort: "Public name",
  description:
    "See whether a public name is free. If it is taken, you get free names close to it.",
  tag: "account",
  fields: {
    name: {
      label: "Public name",
      description: "The name you want to use in public.",
      placeholder: "e.g. alex_builds",
    },
    taken: "Taken",
    suggestions: "Free names",
  },
  notice: {
    taken: "This name is taken. Pick a free one or type another.",
    takenNumbered:
      "This name is taken. Pick a free one, or we add a number to yours.",
    takenOnSave: "This public name is taken. Choose another one.",
  },
  errors: {
    validation: {
      title: "Validation Error",
      description: "Invalid request parameters",
    },
    unauthorized: {
      title: "Unauthorized",
      description: "Authentication required",
    },
    server: {
      title: "Server Error",
      description: "Internal server error occurred",
    },
    unknown: {
      title: "Unknown Error",
      description: "An unknown error occurred",
    },
    network: {
      title: "Network Error",
      description: "Network error occurred",
    },
    forbidden: {
      title: "Forbidden",
      description: "Access forbidden",
    },
    notFound: {
      title: "Not Found",
      description: "Resource not found",
    },
    conflict: {
      title: "Conflict",
      description: "Data conflict occurred",
    },
    unsavedChanges: {
      title: "Unsaved Changes",
      description: "Changes were not saved",
    },
  },
  success: {
    title: "Checked",
    description: "The name was checked",
  },
};
