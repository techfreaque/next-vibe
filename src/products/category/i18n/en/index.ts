export const translations = {
  tags: {
    products: "Products",
    category: "Category",
    create: "Create",
  },
  patch: {
    title: "Edit category",
    description:
      "Rename it, move it under another category, change its place in the list, or hide it.",
    isActiveLabel: "In use",
    isActiveHint:
      "Hidden categories no longer appear when you pick one. Products keep theirs.",
    saved: "Category saved",
    save: "Save",
    productCount: "Products",
    edit: "Edit",
    hiddenState: "Hidden",
    showProducts: "Show products",
    loop: "A category cannot stand under itself.",
  },
  post: {
    title: "Create category",
    titleShort: "Create category",
    description: "Add a category to organize your catalog products.",
    name: {
      label: "Category name",
      placeholder: "Design services",
    },
    companyId: {
      label: "Company",
      description: "Associate this category with a company",
    },
    parentId: {
      label: "Parent category",
      description: "Optional parent category for hierarchical organization",
    },
    sortOrder: {
      label: "Sort order",
      description: "Display order: lower numbers appear first",
      placeholder: "0",
    },
    errors: {
      validation: {
        title: "Check the form",
        description: "Check the form fields and try again",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in to create a category",
      },
      forbidden: {
        title: "Forbidden",
        description: "You do not have permission to create this category",
      },
      conflict: {
        title: "Already exists",
        description: "A category with this name already exists",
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
      title: "Category created",
      description: "Your product category is ready.",
    },
    response: {
      id: "Category ID",
      name: "Category name",
    },
  },
};
