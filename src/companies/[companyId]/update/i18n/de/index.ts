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
    logo: {
      label: "Logo",
      description:
        "Steht auf deinen Rechnungen, Gutschriften und Angeboten. PNG, JPG, WebP oder SVG.",
      remove: "Logo entfernen",
      removed: "Das Logo wird beim Speichern entfernt.",
      notReadable:
        "Diese Datei lässt sich nicht als Bild lesen. Wähle PNG, JPG, WebP oder SVG.",
    },
    title: "Unternehmen bearbeiten",
    titleShort: "Unternehmen bearbeiten",
    description:
      "Name, Adresse, Steuernummern und Logo deines Unternehmens. Ändern dürfen sie Inhaber und Admins.",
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
      additional: "Weitere Angaben",
      identity: "Dein Unternehmen",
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
      description: "Registernummer (z. B. HRB, IČO)",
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
      placeholder: "",
    },
    addressLine2: {
      label: "Adresszusatz",
      description: "Etage, Gebäudeteil oder Zusatzangabe",
      placeholder: "",
    },
    postalCode: {
      label: "Postleitzahl",
      description: "Postleitzahl des Unternehmens",
      placeholder: "",
    },
    city: {
      label: "Ort",
      description: "Stadt oder Gemeinde",
      placeholder: "",
    },
    region: {
      label: "Bundesland oder Region",
      description: "Optionales Bundesland oder Region",
      placeholder: "",
    },
    country: {
      label: "Land",
      description: "Registrierungsland",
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
