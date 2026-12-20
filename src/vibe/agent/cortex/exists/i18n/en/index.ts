/* eslint-disable i18next/no-literal-string */
export const translations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Check Cortex files",
    description: "Check which Cortex paths resolve to files you can open.",
    paths: "File paths",
    submit: "Check files",
    available: "Available",
    unavailable: "File unavailable",
    success: {
      title: "File check complete",
      description: "Cortex checked each path.",
    },
    errors: {
      validation: {
        title: "Bad Input",
        description: "Check the path",
      },
      network: {
        title: "Offline",
        description: "Can't reach server",
      },
      unauthorized: {
        title: "Not Logged In",
        description: "Log in first",
      },
      forbidden: {
        title: "No Access",
        description: "You can't read this",
      },
      notFound: {
        title: "Not Found",
        description: "Nothing at this path",
      },
      server: {
        title: "Server Error",
        description: "Something broke",
      },
      unknown: {
        title: "Error",
        description: "Something went wrong",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Save or discard first",
      },
      conflict: {
        title: "Conflict",
        description: "Version mismatch",
      },
    },
  },
};
