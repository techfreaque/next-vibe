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
    update: "Update",
    management: "Management",
  },
  patch: {
    logo: {
      label: "Logo",
      description:
        "Shown on your invoices, credit notes and quotes. PNG, JPG, WebP or SVG.",
      remove: "Remove logo",
      removed: "The logo goes when you save.",
      notReadable:
        "This file is no picture we can read. Choose a PNG, JPG, WebP or SVG.",
    },
    title: "Update company",
    titleShort: "Update company",
    description:
      "Name, address, tax numbers and logo of your company. Owners and admins can change them.",
    companyId: {
      label: "Company ID",
      description: "The company to update",
    },
    name: {
      label: "Company name",
      description: "Legal name of the company",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "Who do you sell to?",
      description: "Business model",
      placeholder: "Select type",
    },
    vatNumber: {
      label: "VAT number",
      description: "VAT identification number",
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
      placeholder: "",
    },
    addressLine2: {
      label: "Address line 2",
      description: "Suite, floor or additional details",
      placeholder: "",
    },
    postalCode: {
      label: "Postal code",
      description: "ZIP or postal code",
      placeholder: "",
    },
    city: {
      label: "City",
      description: "City or town",
      placeholder: "",
    },
    region: {
      label: "State or region",
      description: "Optional state, province or region",
      placeholder: "",
    },
    country: {
      label: "Country",
      description: "Country of registration",
      placeholder: "Select country",
    },
    currency: {
      label: "Default currency",
      description: "Primary invoicing currency",
      placeholder: "EUR",
    },
    email: {
      label: "Company email",
      description: "Primary business email",
      placeholder: "contact@company.com",
    },
    phone: {
      label: "Company phone",
      description: "Primary business phone",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "Website",
      description: "Company website URL",
      placeholder: "https://company.com",
    },
    errors: {
      validation: {
        title: "Validation error",
        description: "Check the form and try again",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in to update company details",
      },
      forbidden: {
        title: "Access denied",
        description: "Admin or Owner role required to update company details",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict",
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
        title: "Company not found",
        description: "This company does not exist",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Company updated",
      description: "Company details saved successfully",
    },
    response: {
      id: "Company ID",
      name: "Company Name",
    },
    widget: {
      next: "Changes to {{name}} are saved. Open the company to check them or start a new invoice.",
      back: "Back",
      successLabel: "Company updated",
      viewCompany: "View Company",
    },
  },
};
