import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Rechnungen in dieser Liste",
  },
  duplicates: {
    scheduled: "Automatische Prüfung",
    current: "Aktuelle Treffer",
    lastScheduled: "Zuletzt automatisch geprüft am {{when}}",
    moreScheduled: "Die vollständige Liste steht unter „Aktuelle Treffer“.",
    scheduleDescription: "Prüft Eingangsrechnungen auf Hinweise auf Dubletten.",
    companiesReviewed: "Geprüfte Unternehmen",

    report: "Dublettenprüfung",
    backToBills: "Zurück zu den Eingangsrechnungen",
    chooseCompany:
      "Wähle ein Unternehmen, um seine Eingangsrechnungen zu prüfen.",
    matches: "Rechnungen mit Übereinstimmungen",
    empty: "Keine Hinweise auf Dubletten gefunden.",
    exact: "Eindeutige Übereinstimmung",
    possible: "Mögliche Dublette",
    sameOriginal: "Identischer Originalbeleg im Archiv",
    sameReference: "Gleicher Lieferant und gleiche Rechnungsnummer",
    similarReference: "Ähnliche Rechnungsnummer",
    sameAmountAndDate: "Gleicher Betrag und zeitnahe Rechnungsdaten",
    noReference: "Keine Rechnungsnummer",
    reversed: "Buchung storniert",
    archived: "Originalbeleg archiviert",
    source: {
      manual: "Manuell erfasst",
      mailbox: "Posteingang",
      imported: "Buchhaltungsimport",
      bank: "Kontoauszug",
      purchaseOrder: "Bestellung",
      supplierEvidence: "Lieferantenbeleg",
    },
    postedConflict:
      "Eine identische Eingangsrechnung wurde bereits gebucht. Vergleiche die Belege in der Dublettenprüfung.",
    previous: "Vorherige Seite",
    next: "Nächste Seite",
  },
  collection: {
    total: "Gesamt",
    dateFrom: "Rechnungsdatum ab",
    dateTo: "Rechnungsdatum bis",
    unpaid: "Unbezahlt",
    needsReview: "Zu prüfen",
    dueWeek: "In 7 Tagen fällig",
  },
  tags: {
    payment: "zahlung",
    bill: "rechnung",
    ap: "kreditorenbuchhaltung",
  },
  get: {
    title: "Eingangsrechnungen",
    titleShort: "Eingangsrechnungen",
    description:
      "Suche nach Belegnummer, Lieferant oder Rechnungs-ID. Filtere nach Unternehmen oder Status.",
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Filterparameter prüfen",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmelden um Rechnungen anzuzeigen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Kein Mitglied dieses Unternehmens",
      },
      conflict: { title: "Konflikt", description: "Datenkonflikt" },
      server: {
        title: "Serverfehler",
        description: "Rechnungen konnten nicht geladen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      network: { title: "Netzwerkfehler", description: "Verbindung prüfen" },
      notFound: {
        title: "Nicht gefunden",
        description: "Unternehmen nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Rechnungen geladen",
      description: "Lieferantenrechnungen abgerufen",
    },
    response: {
      totalCount: "Gesamt",
      id: "ID",
      supplierName: "Lieferant",
      billNumber: "Rechnungs-Nr.",
      billDate: "Rechnungsdatum",
      dueDate: "Fälligkeitsdatum",
      currency: "Währung",
      billTotal: "Ursprünglicher Rechnungsbetrag",
      actualCost: "Kosten nach Gutschriften",
      openAmount: "Noch offen",
      openShort: "{{amount}} offen",
      status: "Status",
      createdAt: "Erstellt",
    },
  },
  companyId: {
    label: "Unternehmen",
    description: "Nach Unternehmen filtern",
    placeholder: "Unternehmens-UUID",
  },
  search: {
    label: "Dokumente suchen",
    description: "Belegnummer, Lieferant oder Betrag",
    placeholder: "Belegnr., Lieferant, Betrag",
  },
  status: {
    label: "Status",
    description: "Nach Rechnungsstatus filtern",
    placeholder: "Beliebiger Status",
  },
  page: { label: "Seite", description: "Seitennummer" },
  pageSize: { label: "Pro Seite", description: "Ergebnisse pro Seite" },
  enums: {
    billStatus: {
      AWAITING_BANK: "Bezahlt, wartet auf den Bankabgleich",
      DRAFT: "Entwurf",
      RECEIVED: "Erhalten",
      APPROVED: "Freigegeben",
      PAID: "Bezahlt",
      DISPUTED: "Angefochten",
      VOIDED: "Storniert",
    },
  },
  widget: {
    incomingBills: "Rechnungen aus E-Mails",
    filters: "Filter",
    pageCount: "Seiten insgesamt",
    back: "Zurück",
    title: "Eingangsrechnungen",
    newBill: "Rechnung erfassen",
    loading: "Rechnungen werden geladen...",
    empty: {
      title: "Keine Eingangsrechnungen",
      hint: "Erfasse die Rechnung, sobald du sie vom Lieferanten erhältst.",
      cta: "Rechnung erfassen",
    },
    company: {
      select: "Unternehmen wählen",
      selected: "Unternehmen gewählt",
    },
    due: "Fällig",
    overdue: "Überfällig",
    notApproved: "Noch nicht freigegeben",
    view: "Ansehen",
  },
};
