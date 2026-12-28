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
      "Was jeder Verkäufer in einem Zeitraum verdient hat: Nettoumsatz aus Rechnungen abzüglich Gutschriften für Retouren, mal seinem Provisionssatz.",
    submit: "Provisionen berechnen",
    success: "Provisionen berechnet",
    howItWorks:
      "Verkäufer ist der Verantwortliche der CRM-Verkaufschance, sonst der Ersteller des Auftrags. Gutschriften mindern die Provision des ursprünglichen Verkäufers im Monat ihrer Ausstellung. Alle Beträge netto ohne USt.",
    ownOnly: "Sie sehen nur Ihre eigene Provision.",
    unattributedNote:
      "{{count}} Rechnungen haben keinen Verkäufer. Erstellen Sie sie aus einer CRM-Verkaufschance oder einem Auftrag, um einen zuzuordnen.",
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
      "Legen Sie den Provisionssatz für einen Verkäufer fest oder den Unternehmensstandard für alle ohne eigenen Plan.",
    submit: "Speichern",
    success: "Provisionspläne aktualisiert",
    companyDefault: "Unternehmensstandard",
    noPlans: "Noch keine Provisionspläne.",
    everyone: "Alle ohne eigenen Satz",
  },
  fields: {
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
      "Ein Mitglied dieses Unternehmens. Leer: Unternehmensstandard für alle ohne eigenen Plan.",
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
        "Die Anfrage hat den Server nicht erreicht. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um Provisionen zu sehen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Ihre Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Das Unternehmen gibt es hier nicht.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Berechnung ist fehlgeschlagen. Bitte später erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Jemand hat das gleichzeitig geändert. Neu laden und erneut versuchen.",
    },
    invalidRange: "Das Enddatum liegt vor dem Startdatum.",
    rateRequired: "Geben Sie einen Satz ein, um den Plan zu speichern.",
    notMember: "Diese Person ist kein aktives Mitglied des Unternehmens.",
  },
};
