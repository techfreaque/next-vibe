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
    create: "Create",
  },
  post: {
    title: "Create Company",
    titleShort: "New company",
    description: "Register a new company. You become its owner automatically.",
    name: {
      label: "Company Name",
      description: "Legal name of the company",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "Who do you sell to?",
      description: "Business model (B2B, B2C or individual)",
      placeholder: "Select type",
    },
    vatNumber: {
      label: "VAT Number",
      description: "VAT identification number for tax purposes",
      placeholder: "DE123456789",
    },
    sections: {
      additional: "More company details",
      identity: "Legal and tax identity",
      address: "Business address",
      contact: "Contact details",
    },
    taxId: {
      label: "Tax ID",
      description:
        "National tax identification number (e.g. Steuernummer, DIC)",
      placeholder: "123/456/78901",
    },
    registrationNumber: {
      label: "Registration number",
      description: "Commercial register or company ID (e.g. HRB, ICO)",
      placeholder: "HRB 12345",
    },
    fiscalYearStart: {
      label: "Fiscal year start",
      description: "First month of the accounting year",
      placeholder: "January",
    },
    addressLine1: {
      label: "Street address",
      description: "Street name and house number",
      placeholder: "Main Street 12",
    },
    addressLine2: {
      label: "Address line 2",
      description: "Suite, floor or additional details",
      placeholder: "Suite 4B",
    },
    postalCode: {
      label: "Postal code",
      description: "ZIP or postal code",
      placeholder: "10115",
    },
    city: {
      label: "City",
      description: "City or town",
      placeholder: "Berlin",
    },
    region: {
      label: "State or region",
      description: "Optional state, province or region",
      placeholder: "Bavaria",
    },
    country: {
      label: "Country",
      description: "Country where the company is registered",
      placeholder: "Select country",
    },
    currency: {
      label: "Default Currency",
      description: "Primary currency for invoicing",
      placeholder: "EUR",
    },
    email: {
      label: "Company Email",
      description: "Primary business email address",
      placeholder: "contact@company.com",
    },
    phone: {
      label: "Company Phone",
      description: "Primary business phone number",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "Website",
      description: "Company website URL",
      placeholder: "https://company.com",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Check the form fields and try again",
      },
      unauthorized: {
        title: "Not Signed In",
        description: "Sign in to create a company",
      },
      forbidden: {
        title: "Forbidden",
        description: "You do not have permission to create a company",
      },
      conflict: {
        title: "Already Exists",
        description: "A company with this name already exists",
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
        title: "Not Found",
        description: "Resource not found",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Company Created",
      description: "Your company is ready. Add members to get started.",
    },
    response: {
      id: "Company ID",
      name: "Company Name",
    },
    widget: {
      next: "{{name}} is saved. Set up your accounts next so you can record your opening bank balance and write invoices.",
      setupAccounting: "Set up accounting",
      viewCompany: "View Company",
      back: "Back to List",
    },
  },
};
