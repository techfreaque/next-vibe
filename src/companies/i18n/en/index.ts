export const translations = {
  category: "Companies",
  tags: {
    companies: "Companies",
    create: "Create",
    list: "List",
    get: "Get",
    update: "Update",
    members: "Members",
    invite: "Invite",
    management: "Management",
  },
  endpointCategories: {
    companies: "Companies",
    companyManagement: "Company Management",
    companyMembers: "Company Members",
  },
  accountantAccess:
    "Choose “Books only (read access)” to let someone see income, expenses and reports. The Accountant role can record income and expenses and also opens sales and stock.",
  enums: {
    companyType: {
      b2b: "Sells to businesses",
      b2c: "Sells to consumers",
      individual: "Individual",
    },
    companyMemberRole: {
      booksViewer: "Books only (read access)",
      owner: "Owner",
      admin: "Admin",
      member: "Member",
      accountant: "Accountant",
      viewer: "Books and company operations (read only)",
    },
  },

  // Shared auth/repository error messages
  auth: {
    errors: {
      forbidden: {
        title: "Access denied",
        description: "You do not have permission to perform this action",
      },
      notFound: {
        title: "Company not found",
        description: "This company does not exist",
      },
      server: {
        title: "Server error",
        description: "Something went wrong. Try again.",
      },
      patchNotFound: {
        title: "Company not found",
        description: "Could not find company to update",
      },
      patchServer: {
        title: "Server error",
        description: "Failed to update company",
      },
    },
  },

  // update-role endpoint translations
  updateRole: {
    patch: {
      title: "Update member role",
      titleShort: "Change access",
      description: "Change a member's role. Owner only.",
      companyId: { label: "Company ID", description: "Company" },
      memberId: { label: "Member ID", description: "The member to update" },
      role: {
        label: "New role",
        description: "Role to assign to this member",
        placeholder: "Select role",
      },
      errors: {
        validation: { title: "Validation error", description: "Invalid input" },
        unauthorized: {
          title: "Not signed in",
          description: "Sign in to update member roles",
        },
        forbidden: {
          title: "Owner only",
          description: "Only the company Owner can change member roles",
        },
        conflict: { title: "Conflict", description: "Data conflict" },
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
          title: "Member not found",
          description: "This member does not exist in the company",
        },
        unsavedChanges: {
          title: "Unsaved changes",
          description: "You have unsaved changes",
        },
      },
      success: {
        title: "Role updated",
        description: "Member role changed successfully",
      },
      response: {
        memberId: "Member ID",
        role: "New Role",
      },
      widget: {
        back: "Back to Members",
        successLabel: "Role updated",
        title: "Change member role",
      },
    },
  },

  // remove endpoint translations
  removeMember: {
    post: {
      title: "Remove access",
      titleShort: "Remove access",
      description:
        "Remove a member from the company. Cannot remove the last Owner.",
      companyId: { label: "Company ID", description: "Company" },
      memberId: { label: "Member ID", description: "The member to remove" },
      errors: {
        validation: { title: "Validation error", description: "Invalid input" },
        unauthorized: {
          title: "Not signed in",
          description: "Sign in to remove members",
        },
        forbidden: {
          title: "Access denied",
          description:
            "Owner or Admin role required. Cannot remove the last Owner.",
        },
        conflict: {
          title: "Last owner",
          description: "Cannot remove the last Owner of the company",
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
          title: "Member not found",
          description: "This member does not exist in the company",
        },
        unsavedChanges: {
          title: "Unsaved changes",
          description: "You have unsaved changes",
        },
      },
      success: {
        title: "Member removed",
        description:
          "This person no longer has access to the company. You can check the team list.",
      },
      response: {
        removedMemberId: "Removed Member ID",
      },
      widget: {
        currentAccess: "Current access",
        revokedHint:
          "{{person}} can no longer use “{{role}}” in this company. Open the team list to see who still has access.",
        back: "Back to Members",
        successLabel: "Access removed",
        confirmTitle: "Remove access?",
        confirmDescription:
          "Confirm to remove this person’s access to the company immediately. You can give them access again later.",
        confirmButton: "Remove access",
        cancelButton: "Cancel",
      },
    },
  },
};
