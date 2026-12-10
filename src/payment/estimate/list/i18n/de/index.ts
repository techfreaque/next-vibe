import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Angebote",
  enums: {
    estimateStatus: {
      DRAFT: "Entwurf",
      SENT: "Gesendet",
      ACCEPTED: "Angenommen",
      DECLINED: "Abgelehnt",
      EXPIRED: "Abgelaufen",
      CONVERTED: "Umgewandelt",
    },
  },
  tags: {
    payment: "zahlung",
    estimate: "angebot",
    list: "liste",
  },
  get: {
    title: "Angebote",
    titleShort: "Angebote",
    description:
      "Suche nach Angebotsnummer, Kundenname, E-Mail, Titel oder Angebots-ID. Filtere nach Unternehmen oder Status.",
    form: {
      title: "Angebotsfilter",
      description: "Angebote filtern und paginieren",
    },
    response: {
      totalCount: "Gesamtanzahl",
      id: "Angebots-ID",
      estimateNumber: "Angebotsnummer",
      status: "Status",
      customerId: "Kunden-ID",
      customerName: "Kundenname",
      currency: "Währung",
      total: "Gesamtbetrag",
      validUntil: "Gültig bis",
      lineCount: "Anzahl Positionen",
      createdAt: "Erstellt am",
      updatedAt: "Aktualisiert am",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Parameter",
      },
      server: { title: "Serverfehler", description: "Interner Serverfehler" },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Zugriff verweigert",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Unternehmen nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Es gibt nicht gespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolgreich",
      description: "Angebote abgerufen",
    },
  },
  companyId: {
    label: "Unternehmens-ID",
    description: "Nach Unternehmen filtern",
    placeholder: "Unternehmens-ID eingeben",
  },
  search: {
    label: "Dokumente suchen",
    description:
      "Suche nach Angebotsnummer, Kundenname, E-Mail, Titel oder Angebots-ID. Filtere nach Unternehmen oder Status.",
    placeholder: "Angebotsnummer, Kunde oder Titel",
  },
  status: {
    label: "Status",
    description: "Nach Status filtern",
    placeholder: "Alle Status",
  },
  partnerId: {
    label: "Kontakt",
    description: "Nur Belege dieses Kundenkontakts anzeigen.",
  },
  customerId: {
    label: "Kunden-ID",
    description: "Nach Kunde filtern",
    placeholder: "Kunden-ID eingeben",
  },
  page: {
    label: "Seite",
    description: "Seitennummer",
  },
  pageSize: {
    label: "Seitengröße",
    description: "Einträge pro Seite",
  },
  widget: {
    presetWaiting: "Wartet auf Antwort",
    presetToInvoice: "Angenommen, noch nicht berechnet",
    filters: "Filter",
    pageCount: "Seiten insgesamt",
    back: "Zurück",
    title: "Angebote",
    newEstimate: "Neues Angebot",
    loading: "Angebote werden geladen...",
    noEstimates: "Noch keine Angebote.",
    noEstimatesHint: "Erstellen Sie Ihr erstes Angebot.",
    empty: {
      title: "Noch keine Angebote.",
      hint: "Erstes Angebot erstellen und loslegen.",
      cta: "Neues Angebot",
    },
    valid: "Gültig bis",
    lines: "Positionen",
    line: "Position",
    view: "Ansehen",
    status: {
      draft: "Entwurf",
      sent: "Gesendet",
      accepted: "Angenommen",
      declined: "Abgelehnt",
      expired: "Abgelaufen",
      converted: "Umgewandelt",
    },
  },
};
