export const translations = {
  category: "Referral",
  tags: {
    referral: "referral",
    admin: "admin",
  },
  post: {
    title: "Move a page's sign-ups to a code",
    titleShort: "Move page sign-ups",
    description:
      "Give everybody a partner's page brought us to the partner's code, with commission on what they already paid. People who already have a referrer stay where they are. Dry run by default.",
    fields: {
      code: {
        label: "Referral code",
        description: "The partner's own code. They create it in their account.",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "Page addresses",
        description: "Host names of the partner's pages, separated by commas",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "First visit from",
        description: "Only people who first came on or after this day",
      },
      to: {
        label: "First visit until",
        description: "Only people who first came on or before this day",
      },
      undoMovedAt: {
        label: "Undo a transfer",
        description:
          "The transfer time shown after a move. Leave the page addresses empty.",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "Dry run",
        description: "Show the totals without changing anything",
      },
    },
    response: {
      dryRunApplied: "Dry run",
      undone: "Undone",
      transferCode: "Referral code",
      ownerEmail: "Code owner",
      accounts: "Accounts from these pages",
      alreadyReferred: "Already have a referrer",
      ownAccounts: "Partner's own accounts",
      moved: "Accounts for the code",
      takenBack: "Accounts taken back",
      payers: "Paying customers",
      payments: "Payments with commission",
      paymentsLeftOut: "Payments left out",
      revenueUsdCents: "Paid",
      commissionUsdCents: "Commission",
      keptConfirmed: "Kept, commission already confirmed",
      movedAt: "Transfer time",
    },
    widget: {
      hint: "Check that the pages belong to the person who owns the code. Run a dry run first, then turn it off to move the accounts.",
      submit: "Move sign-ups",
      preview: "Dry run. Nothing changed.",
      nothing: "Nobody to move. Nothing changed.",
      done: "Accounts moved.",
      undone: "Transfer undone.",
      movedAt: "Transfer time: {{at}}",
    },
    note: "{{people}} accounts from {{hosts}} moved to referral code {{code}}. Payments with commission: {{payments}}. Transfer time: {{at}}.",
    noteUndo:
      "Transfer of {{at}} to referral code {{code}} undone. Accounts taken back: {{people}}. Commissions removed: {{payments}}.",
  },
  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the code, the page addresses and the dates",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in as an admin to move sign-ups",
    },
    forbidden: {
      title: "Admins only",
      description: "Only admins can move sign-ups to a code",
    },
    notFound: {
      title: "Not found",
      description: "The code or the transfer does not exist",
    },
    conflict: {
      title: "Conflict",
      description:
        "Somebody got a referrer in the meantime. Nothing changed. Run it again.",
    },
    server: {
      title: "Server error",
      description: "Could not move the sign-ups. Nothing changed.",
    },
    network: {
      title: "Network error",
      description: "Request did not reach the server",
    },
    unknown: {
      title: "Unknown error",
      description: "Something unexpected failed",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first",
    },
    codeNotFound: "Referral code {{code}} does not exist",
    hostsOrUndo: "Enter either page addresses or a transfer time to undo",
    transferNotFound: "Code {{code}} has no transfer at this time",
  },
  success: {
    title: "Done",
    description: "Finished",
  },
};
