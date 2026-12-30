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
    update: "Bearbeiten",
    management: "Verwaltung",
  },
  patch: {
    title: "Unternehmen bearbeiten",
    titleShort: "Bearbeiten",
    description:
      "Unternehmensdetails bearbeiten. Administrator- oder Inhaberrolle erforderlich.",
    companyId: {
      label: "Unternehmens-ID",
      description: "Das zu bearbeitende Unternehmen",
    },
    name: {
      label: "Unternehmensname",
      description: "Offizieller Name des Unternehmens",
      placeholder: "Beispiel GmbH",
    },
    type: {
      label: "An wen verkaufst du?",
      description: "Geschäftsmodell",
      placeholder: "Bitte auswählen",
    },
    vatNumber: {
      label: "USt-IdNr.",
      description: "Umsatzsteuer-Identifikationsnummer",
      placeholder: "",
    },
    sections: {
      additional: "Weitere Firmenangaben",
      identity: "Deine Firma",
      address: "Geschäftsadresse",
      contact: "Kontaktdaten",
    },
    taxId: {
      label: "Steuernummer",
      description: "Nationale Steuernummer für Finanzamt und Belege",
      placeholder: "123/456/78901",
    },
    registrationNumber: {
      label: "Handelsregisternummer",
      description: "Register- oder Firmennummer (z. B. HRB, IČO)",
      placeholder: "HRB 12345",
    },
    fiscalYearStart: {
      label: "Beginn des Geschäftsjahres",
      description: "Erster Monat des Geschäftsjahres",
      placeholder: "Januar",
    },
    addressLine1: {
      label: "Straße und Hausnummer",
      description: "Geschäftsanschrift für Rechnungen und Meldungen",
      placeholder: "Musterstraße 12",
    },
    addressLine2: {
      label: "Adresszusatz",
      description: "Etage, Gebäudeteil oder Zusatzangabe",
      placeholder: "2. OG",
    },
    postalCode: {
      label: "Postleitzahl",
      description: "Postleitzahl des Firmensitzes",
      placeholder: "10115",
    },
    city: {
      label: "Ort",
      description: "Stadt oder Gemeinde",
      placeholder: "Berlin",
    },
    region: {
      label: "Bundesland oder Region",
      description: "Optionales Bundesland oder Region",
      placeholder: "Bayern",
    },
    country: {
      label: "Land",
      description: "Registrierungsland",
      placeholder: "DE",
    },
    currency: {
      label: "Standardwährung",
      description: "Hauptwährung für die Rechnungsstellung",
      placeholder: "EUR",
    },
    email: {
      label: "Unternehmens-E-Mail",
      description: "Primäre geschäftliche E-Mail-Adresse",
      placeholder: "kontakt@unternehmen.de",
    },
    phone: {
      label: "Unternehmenstelefon",
      description: "Primäre geschäftliche Telefonnummer",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "Website",
      description: "URL der Unternehmenswebseite",
      placeholder: "https://unternehmen.de",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Formular prüfen und erneut versuchen",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Unternehmensdetails zu bearbeiten",
      },
      forbidden: {
        title: "Keine Berechtigung",
        description: "Administrator- oder Inhaberrolle erforderlich",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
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
        description: "Dieses Unternehmen existiert nicht",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Unternehmen aktualisiert",
      description: "Unternehmensdetails erfolgreich gespeichert",
    },
    response: {
      id: "Unternehmens-ID",
      name: "Unternehmensname",
    },
    widget: {
      next: "Die Änderungen an {{name}} sind gespeichert. Du kannst sie ansehen oder eine Rechnung schreiben.",
      back: "Zurück",
      successLabel: "Unternehmen aktualisiert",
      viewCompany: "Unternehmen anzeigen",
    },
  },
};
