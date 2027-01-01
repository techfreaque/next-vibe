export const translations = {
  post: {
    title: "Open upcoming periods",
    titleShort: "Next periods",
    description:
      "Opens the next accounting period before the current one ends, so no booking is refused at a year change.",
    tag: "Period",
    submit: "Open now",
    fields: {
      dryRun: {
        label: "Dry run",
        description: "Only show what would be opened",
      },
    },
    response: {
      company: "Company",
      period: "Period",
      startDate: "From",
      endDate: "To",
      failedCount: "Companies that failed",
      dryRun: "Dry run",
      none: "Every company already has its next period or is not due yet.",
    },
    errors: {
      unauthorized: {
        title: "Not signed in",
        description: "Sign in as an admin to run this",
      },
      forbidden: {
        title: "Not allowed",
        description: "Only admins can run this",
      },
      server: {
        title: "Server error",
        description: "The next periods could not be opened",
      },
      unknown: { title: "Unknown error", description: "Something went wrong" },
    },
    success: {
      title: "Periods checked",
      description: "Upcoming periods are open",
    },
  },
  task: {
    name: "Open upcoming accounting periods",
    description:
      "Daily: opens the next accounting period before the current one ends",
  },
};
