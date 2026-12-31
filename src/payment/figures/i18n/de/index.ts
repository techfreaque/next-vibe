import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "zahlung",
  },
  get: {
    title: "Zahlen zu Rechnungen",
    titleShort: "Zahlen",
    description:
      "Offene und überfällige Rechnungen, offene Verbindlichkeiten, Entwürfe und versendete Angebote als Zahlen für Übersichten.",
    fields: {
      recurringSearch: "Wiederkehrende Rechnungen suchen",
      companyId: {
        label: "Firma",
        description: "Unternehmen für die Übersicht",
      },
      range: "Zeitraum",
      figures: "Nur diese Zahlen",
    },
    figures: {
      recurringMonthly: {
        label: "Wiederkehrend: Betrag pro Monat",
        description:
          "Was laufende Rechnungen in einem Monat bringen. Quartale und Jahre sind gleichmäßig verteilt.",
      },
      recurringRunning: "Wiederkehrend: laufend",
      recurringDueSoon: "Wiederkehrend: in den nächsten 7 Tagen fällig",
      recurringOverdue: "Wiederkehrend: Zahlung überfällig",
      openInvoices: {
        label: "Offene Rechnungen",
      },
      overdueInvoices: {
        label: "Überfällig von Kunden",
      },
      unpaidBills: {
        label: "Offene Verbindlichkeiten",
      },
      billsToPay: {
        label: "Rechnungen zu zahlen",
        description:
          "Freigegebene Lieferantenrechnungen abzüglich bereits gezahlter Beträge",
      },
      draftInvoices: {
        label: "Rechnungsentwürfe",
        note: "Noch nicht ausgestellt",
      },
      sentQuotes: {
        label: "Versendete Angebote",
      },
      recentInvoices: {
        label: "Letzte Rechnungen",
      },
      recentQuotes: {
        label: "Letzte Angebote",
      },
      billsReceived: {
        label: "Eingegangene Rechnungen",
      },
      billsSettled: {
        label: "Beglichene Rechnungen",
      },
      recentBills: {
        label: "Neueste Eingangsrechnungen",
      },
      customersOverLimit: {
        label: "Kunden über ihrem Limit",
        description: "Schulden über dem Kreditlimit, das du festgelegt hast",
      },
      lateInstalments: {
        label: "Überfällige Raten",
        description: "Raten laufender Ratenzahlungen, deren Termin vorbei ist",
      },
      lateFeesApproved: "Freigegebene Mahngebühren",
      lateFeesWaived: "Nicht berechnete Mahngebühren",
      lateFeeOverdueInvoices: "Überfällige Rechnungen",
      lateFeesToApprove: {
        label: "Verzugskosten zur Freigabe",
        description:
          "Für überfällige Rechnungen berechnet und noch nicht entschieden",
      },
    },
    documents: {
      one: "1 Beleg",
      many: "{{count}} Belege",
    },
    drafts: {
      one: "1 Entwurf",
      many: "{{count}} Entwürfe",
    },
    columns: {
      supplier: "Lieferant",
      date: "Datum",
      customer: "Kunde",
      number: "Nummer",
      due: "Fällig",
      validUntil: "Gültig bis",
      status: "Status",
      total: "Summe",
      open: "Offen",
    },
    noCustomer: "Kein Kunde",
    unnumbered: "Entwurf",
    actions: {
      send: "Senden",
      makeInvoice: "Rechnung erstellen",
    },
    links: {
      recurring: "Wiederkehrende Rechnungen",
      invoices: "Alle Rechnungen",
      quotes: "Angebote",
      bills: "Eingangsrechnungen",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkverbindungsfehler",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Muss Mitglied dieser Firma sein",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Firma nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt ist aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Übersichtsdaten geladen",
    },
  },
};
