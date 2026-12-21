export const translations = {
  post: {
    title: "Retry payment bookings",
    titleShort: "Retry bookings",
    description:
      "Book payments again whose webhook arrived before the provider's ledger showed them. Whop, Stripe and NOWPayments, with growing pauses between tries.",
    tag: "Payments",
    submit: "Run now",
    yes: "Yes",
    no: "No",
    fields: {
      whopPaymentId: {
        label: "Whop payment ID",
        description: "Retry accounting for one previously verified Whop sale",
      },
      limit: {
        label: "Max payments",
        description: "Upper bound of payments retried per run",
      },
      dryRun: {
        label: "Dry run",
        description: "Only count what is due, book nothing",
      },
    },
    response: {
      dueCount: "Due now",
      postedCount: "Booked",
      pendingCount: "Still waiting",
      abandonedCount: "Gave up, book by hand",
      dryRun: "Dry run",
    },
    errors: {
      saleNotFound: {
        title: "Whop payment ID",
        description: "No matching verified Whop sale was found",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in as an admin to run this",
      },
      forbidden: {
        title: "Not allowed",
        description: "Only admins can retry payment bookings",
      },
      server: {
        title: "Server error",
        description: "Payment bookings could not be retried",
      },
      unknown: { title: "Unknown error", description: "Something went wrong" },
      validation: { title: "Invalid input", description: "Check the limit" },
    },
    success: {
      title: "Retry finished",
      description: "Due payments were checked against the provider",
    },
  },
  task: {
    name: "Retry payment bookings",
    description:
      "Every 10 minutes: books payments whose webhook came before the provider's ledger",
  },
};
