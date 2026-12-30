import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "Vertrieb",
    commission: "Provision",
  },
  enums: {
    basis: {
      invoiced: "Bei Rechnungsstellung",
      paid: "Bei Zahlungseingang",
    },
    source: {
      opportunity: "Verantwortlicher der CRM-Verkaufschance",
      salesOrder: "Ersteller des Auftrags",
      none: "Kein Verkäufer",
    },
    action: {
      save: "Plan speichern",
      remove: "Plan entfernen",
    },
  },
  report: {
    title: "Verkaufsprovisionen",
    titleShort: "Provisionen",
    description:
      "Sieh, was jeder Verkäufer im gewählten Zeitraum verdient hat: Nettoumsatz aus Rechnungen abzüglich Gutschriften für Retouren, multipliziert mit seinem Provisionssatz.",
    submit: "Provisionen berechnen",
    success: "Provisionen berechnet",
    howItWorks:
      "Verkäufer ist der Verantwortliche der CRM-Verkaufschance, sonst der Ersteller des Auftrags. Gutschriften mindern die Provision des ursprünglichen Verkäufers im Monat ihrer Ausstellung. Alle Beträge netto ohne USt.",
    ownOnly: "Du siehst nur deine eigene Provision.",
    unattributedNote:
      "{{count}} Rechnungen ist kein Verkäufer zugeordnet. Erstelle sie aus einer CRM-Verkaufschance oder einem Auftrag, um einen Verkäufer zuzuordnen.",
    withoutPlanNote:
      "{{count}} Verkäufer haben weder einen Provisionsplan noch einen Unternehmensstandard. Ihre Provision wird mit 0 angezeigt.",
    noSales: "Keine Rechnungen oder Gutschriften in diesem Zeitraum.",
    unattributed: "Kein Verkäufer",
    noPlan: "Kein Plan",
    creditNote: "Gutschrift",
  },
  plan: {
    title: "Provisionsplan",
    titleShort: "Plan",
    description:
      "Lege den Provisionssatz für einen Verkäufer fest oder bestimme den Standard für alle ohne eigenen Plan.",
    submit: "Speichern",
    success: "Provisionspläne aktualisiert",
    companyDefault: "Unternehmensstandard",
    noPlans: "Noch keine Provisionspläne.",
    everyone: "Alle ohne eigenen Satz",
  },
  fields: {
    currency: "Währung",
    invoiceCount: "Rechnungen",
    creditNoteCount: "Gutschriften",
    plan: "Provisionsplan",
    companyId: "Unternehmen",
    from: "Von",
    fromHelp: "Leer: erster Tag dieses Monats.",
    to: "Bis",
    reportCompanyName: "Unternehmen",
    ownOnly: "Nur eigene Provision",
    salespeople: "Provision je Verkäufer",
    totals: "Summe",
    unattributedCount: "Rechnungen ohne Verkäufer",
    withoutPlanCount: "Verkäufer ohne Plan",
    documents: "Rechnungen und Gutschriften",
    salesperson: "Verkäufer",
    salespersonUserId: "Verkäufer (Benutzer-ID)",
    salespersonHelp:
      "Wähle ein Mitglied dieses Unternehmens. Lass das Feld für den Unternehmensstandard leer, der für alle ohne eigenen Plan gilt.",
    action: "Aktion",
    ratePercent: "Satz",
    ratePercentHelp: "Prozent vom Nettoumsatz (ohne USt.), 0 bis 100.",
    basis: "Verdient",
    basisHelp:
      "Bei Rechnungsstellung: zählt im Monat des Rechnungsdatums. Bei Zahlungseingang: zählt im Monat, in dem die Rechnung vollständig bezahlt ist.",
    plans: "Provisionspläne",
    updatedAt: "Letzte Änderung",
    invoicedNet: "Berechnet (netto)",
    creditedNet: "Gutschriften (netto)",
    commissionBase: "Provisionsbasis",
    commission: "Provision",
    invoiceNumber: "Nummer",
    invoiceDate: "Datum",
    paidDate: "Bezahlt",
    source: "Zugeordnet über",
    net: "Netto",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Einige Werte fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description:
        "Die Anfrage hat den Server nicht erreicht. Versuche es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um Provisionen zu sehen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Mit deiner Rolle in diesem Unternehmen darfst du das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Das Unternehmen gibt es hier nicht.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Berechnung ist fehlgeschlagen. Versuche es später erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuche es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Jemand hat das gerade geändert. Lade die Daten neu und versuche es erneut.",
    },
    invalidRange: "Das Enddatum liegt vor dem Startdatum.",
    rateRequired: "Gib einen Provisionssatz ein, um den Plan zu speichern.",
    notMember: "Diese Person ist kein aktives Mitglied des Unternehmens.",
  },
};
