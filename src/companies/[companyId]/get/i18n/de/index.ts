import { translations as companyTranslations } from "@/companies/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Inhaber",
      admin: "Administrator",
      member: "Mitglied",
      accountant: "Buchhalter",
      viewer: "Betrachter",
    },
  },
  tags: {
    companies: "Unternehmen",
    get: "Abrufen",
  },
  get: {
    title: "Unternehmensprofil",
    titleShort: "Unternehmensprofil",
    description: "Unternehmensinformationen anzeigen",
    companyId: {
      label: "Unternehmens-ID",
      description: "Das anzuzeigende Unternehmen",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Unternehmens-ID",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Unternehmensdetails anzuzeigen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Du bist kein Mitglied dieses Unternehmens",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen. Versuch es noch einmal.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung prüfen und erneut versuchen",
      },
      notFound: {
        title: "Unternehmen nicht gefunden",
        description:
          "Dieses Unternehmen gibt es nicht oder du hast keinen Zugriff mehr",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Unternehmen geladen",
      description: "Unternehmensdetails abgerufen",
    },
    widget: {
      nextInvoiceSequence: "Voraussichtlich nächste Rechnungsnummer",
      address: "Adresse",
      addressMissing: "Fehlt noch. Auf deinen Rechnungen muss sie stehen.",
      taxNumberMissing:
        "Fehlt noch. Auf deinen Rechnungen muss sie oder die USt-IdNr. stehen.",
      addTaxNumber: "Steuernummer eintragen",
      addAddress: "Adresse eintragen",
      bankAccount: "Bankkonto",
      bankAccountMissing: "Kein Bankkonto hinterlegt",
      addBankAccount: "Bankkonto eintragen",
      activeMembers: "Aktive Mitglieder",
      backToList: "Unternehmen",
      type: "Kundentyp",
      loadFailed: "Unternehmen konnte nicht geladen werden",
      retry: "Erneut versuchen",
      related: "In diesem Unternehmen arbeiten",
      setupAccounting: "Buchhaltung einrichten",
      back: "Zurück",
      loading: "Unternehmen wird geladen...",
      edit: "Bearbeiten",
      members: "Team",
      invite: "Mitglied einladen",
      chartOfAccounts: "Kontenplan",
      viewInvoices: "Rechnungen anzeigen",
      viewTerminals: "POS-Terminals anzeigen",
      active: "Aktiv",
      inactive: "Inaktiv",
      country: "Land",
      currency: "Währung",
      vatNumber: "USt-IdNr.",
      taxId: "Steuernummer",
      registrationNumber: "Handelsregisternummer",
      fiscalYearStart: "Geschäftsjahr beginnt",
      email: "E-Mail",
      phone: "Telefon",
      website: "Website",
      createdAt: "Angelegt am",
      actions: "Aktionen",
      modules: {
        accounting: {
          label: "Buchhaltung",
        },
        invoices: {
          label: "Rechnungen",
        },
        estimates: {
          label: "Angebote",
        },
        bills: {
          label: "Eingangsrechnungen",
        },
        pos: {
          label: "Kasse",
        },
        purchasing: {
          label: "Einkauf",
        },
        inventory: {
          label: "Lager",
        },
        team: {
          label: "Team",
        },
        tax: {
          label: "Steuern und USt",
        },
        bank: {
          label: "Bankabgleich",
        },
        paymentSettings: {
          label: "Zahlungseinstellungen",
        },
      },
      change: "Ändern",
      changeAddress: "Adresse ändern",
      changeTaxNumber: "Steuernummer ändern",
      changeBankAccount: "Bankkonto ändern",
    },
  },
};
