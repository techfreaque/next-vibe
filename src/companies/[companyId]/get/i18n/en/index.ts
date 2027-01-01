import { translations as companyTranslations } from "@/companies/i18n/en";

export const translations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Owner",
      admin: "Admin",
      member: "Member",
      accountant: "Accountant",
      viewer: "Viewer",
    },
  },
  tags: {
    companies: "Companies",
    get: "Get",
  },
  get: {
    title: "Company profile",
    titleShort: "Company profile",
    description: "View company information",
    companyId: {
      label: "Company ID",
      description: "The company to view",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid company ID",
      },
      unauthorized: {
        title: "Not Signed In",
        description: "Sign in to view company details",
      },
      forbidden: {
        title: "Access Denied",
        description: "You are not a member of this company",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict",
      },
      server: {
        title: "Server Error",
        description: "The request failed. Try again.",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      network: {
        title: "Network Error",
        description: "Check your connection and try again",
      },
      notFound: {
        title: "Company Not Found",
        description: "This company does not exist or you lost access",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Company Loaded",
      description: "Company details retrieved",
    },
    widget: {
      nextInvoiceSequence: "Expected next invoice number",
      address: "Address",
      addressMissing: "Missing. Your invoices have to show it.",
      taxNumberMissing:
        "Missing. Your invoices have to show it or your VAT ID.",
      addTaxNumber: "Add tax number",
      addAddress: "Add address",
      bankAccount: "Bank account",
      bankAccountMissing: "No bank account saved",
      addBankAccount: "Add bank account",
      activeMembers: "Active members",
      backToList: "Companies",
      type: "Customer type",
      loadFailed: "Could not load this company",
      retry: "Try again",
      related: "Work in this company",
      setupAccounting: "Set up accounting",
      back: "Back",
      loading: "Loading company...",
      edit: "Edit",
      members: "Team",
      invite: "Invite member",
      chartOfAccounts: "Chart of Accounts",
      viewInvoices: "View Invoices",
      viewTerminals: "View POS Terminals",
      active: "Active",
      inactive: "Inactive",
      country: "Country",
      currency: "Currency",
      vatNumber: "VAT Number",
      taxId: "Tax number",
      registrationNumber: "Registration number",
      fiscalYearStart: "Fiscal year starts",
      email: "Email",
      phone: "Phone",
      website: "Website",
      createdAt: "Created",
      actions: "Actions",
      modules: {
        accounting: {
          label: "Accounting",
        },
        invoices: {
          label: "Invoices",
        },
        estimates: {
          label: "Estimates",
        },
        bills: {
          label: "Bills",
        },
        pos: {
          label: "Point of Sale",
        },
        purchasing: {
          label: "Purchasing",
        },
        inventory: {
          label: "Inventory",
        },
        team: {
          label: "Team",
        },
        tax: {
          label: "Tax and VAT",
        },
        bank: {
          label: "Bank reconciliation",
        },
        paymentSettings: {
          label: "Payment settings",
        },
      },
      change: "Change",
      changeAddress: "Change address",
      changeTaxNumber: "Change tax number",
      changeBankAccount: "Change bank account",
    },
  },
};
