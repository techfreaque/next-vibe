export const translations = {
  category: "Chat",
  tags: {
    favorites: "Favorites",
  },
  post: {
    title: "Add Favorites",
    titleShort: "Add",
    description: "Add several favorites in one request",
    favorites: {
      label: "Favorites",
      description:
        "One entry per favorite: skill or skill__variant id plus optional model choices",
    },
    errors: {
      validation: {
        title: "Invalid Request",
        description: "Check the favorites you're adding and try again",
      },
      network: {
        title: "Connection Error",
        description: "Your favorites weren't added. Try again",
      },
      unauthorized: {
        title: "Sign In Required",
        description: "Sign in to add favorites",
      },
      forbidden: {
        title: "Permission Denied",
        description: "You can't add these favorites",
      },
      notFound: {
        title: "Skill Not Found",
        description: "One of these skills doesn't exist anymore",
      },
      server: {
        title: "Something Went Wrong",
        description: "Your favorites weren't added. Try again",
      },
      unknown: {
        title: "Unexpected Error",
        description: "Something unexpected happened. Try again",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Your changes aren't saved yet",
      },
      conflict: {
        title: "Already Added",
        description: "These favorites changed. Refresh and try again",
      },
    },
    widget: {
      submit: "Add favorites",
      summary: "{{created}} added, {{failed}} not added",
      created: "Added",
      failed: "Not added",
    },
    success: {
      title: "Favorites Added",
      description: "Your favorites are ready in the selector",
    },
  },
};
