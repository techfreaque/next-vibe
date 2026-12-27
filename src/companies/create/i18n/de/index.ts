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
    create: "Erstellen",
  },
  post: {
    title: "Unternehmen erstellen",
    titleShort: "Erstellen",
    description:
      "Neues Unternehmen anlegen. Sie werden automatisch zum Inhaber.",
    name: {
      label: "Unternehmensname",
      description: "Offizieller Name des Unternehmens",
      placeholder: "Beispiel GmbH",
    },
    type: {
      label: "Unternehmenstyp",
      description: "Geschäftsmodell (B2B, B2C oder Einzelperson)",
      placeholder: "Typ auswählen",
    },
    vatNumber: {
      label: "USt-IdNr.",
      description: "Umsatzsteuer-Identifikationsnummer",
      placeholder: "DE123456789",
    },
    sections: {
      identity: "Rechts- und Steuerdaten",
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
      description: "Land, in dem das Unternehmen registriert ist",
      placeholder: "Land auswählen",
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
        description: "Formularfelder prüfen und erneut versuchen",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um ein Unternehmen zu erstellen",
      },
      forbidden: {
        title: "Keine Berechtigung",
        description:
          "Sie haben keine Berechtigung ein Unternehmen zu erstellen",
      },
      conflict: {
        title: "Bereits vorhanden",
        description: "Ein Unternehmen mit diesem Namen existiert bereits",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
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
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Unternehmen erstellt",
      description: "Ihr Unternehmen ist bereit. Fügen Sie Mitglieder hinzu.",
    },
    response: {
      id: "Unternehmens-ID",
      name: "Unternehmensname",
    },
    widget: {
      setupAccounting: "Buchhaltung einrichten",
      viewCompany: "Unternehmen anzeigen",
      back: "Zurück zur Liste",
    },
  },
};
