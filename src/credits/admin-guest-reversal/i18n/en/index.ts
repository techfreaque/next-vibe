export const translations = {
  tags: { credits: "Credits", admin: "Admin" },
  title: "Reverse guest debit",
  description: "Restore one guest debit to its original monthly allowance.",
  fields: {
    debitId: "Debit ID",
    spendingLeadId: "Spending lead ID",
    caseReference: "Case reference",
  },
  submit: "Reverse debit",
  result: {
    restored: "Free credits restored",
    periodId: "Allowance month",
    replayed: "Debit already reversed",
  },
  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the debit ID and spending lead ID.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Restore one guest debit to its original monthly allowance.",
    },
    forbidden: {
      title: "Admins only",
      description: "Restore one guest debit to its original monthly allowance.",
    },
    notFound: {
      title: "Debit not found",
      description: "Check the debit ID and spending lead ID.",
    },
    conflict: {
      title: "Debit cannot be reversed",
      description:
        "The original guest wallet, pool or active month could not be verified.",
    },
    server: {
      title: "Server error",
      description: "Could not reverse the debit.",
    },
    network: {
      title: "Network error",
      description: "The request did not reach the server",
    },
    unknown: {
      title: "Unknown error",
      description: "Something unexpected failed",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first",
    },
  },
  success: {
    title: "Debit reversed",
    description: "The reversal was recorded in the audit log.",
  },
};
