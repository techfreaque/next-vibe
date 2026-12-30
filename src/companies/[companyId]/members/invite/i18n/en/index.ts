import { translations as companyTranslations } from "@/companies/i18n/en";

export const translations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Companies",
    members: "Members",
    invite: "Invite",
  },
  post: {
    title: "Give access",
    titleShort: "Give access",
    description:
      "Use the email your colleague signs in with. They need an account. No email is sent.",
    companyId: {
      label: "Company ID",
      description: "The company to invite the user to",
    },
    email: {
      label: "User email",
      description: "Email of the registered user to invite",
      placeholder: "colleague@company.com",
    },
    role: {
      label: "Role",
      description: "The role to assign to the new member",
      booksViewer:
        "Read the ledger and accounting reports, including profit and loss and the balance sheet. This role cannot open the company profile.",
      viewer:
        "Read the books and also view purchasing, stock and sales opportunities. This role can open the company profile.",
      placeholder: "Select role",
    },
    errors: {
      validation: {
        title: "Validation error",
        description: "Check the email and try again",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in to invite members",
      },
      forbidden: {
        title: "Access denied",
        description: "Admin or Owner role required to invite members",
      },
      conflict: {
        title: "Already a member",
        description:
          "This address already has company access. Find it in the team list to change it.",
      },
      server: {
        title: "Server error",
        description: "Something went wrong. Try again.",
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
        title: "User not found",
        description: "No registered user found with this email",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Invitation processed",
      description:
        "If the email has an account, that person is now a member. No account yet? Ask them to sign up with this email, then invite them again.",
    },
    response: {
      email: "Email",
      role: "Role",
    },
    widget: {
      checkAccess: "Check access",
      granted: "Access granted",
      grantedHint: "{{person}} now has {{role}} access to the company.",
      back: "Back to Members",
      invited: "Invitation processed",
      invitedHint:
        "If {{email}} has an account, that person is now a member. No account yet? Ask them to sign up with this email, then invite them again.",
    },
  },
};
