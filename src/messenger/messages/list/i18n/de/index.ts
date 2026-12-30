import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "E-Mails",
  tags: {
    emails: "E-Mails",
  },
  title: "Versendete Nachrichten",
  titleShort: "Versendete Nachrichten",
  description: "Finde versendete Nachrichten nach Betreff oder E-Mail-Adresse.",
  container: {
    title: "Versendete Nachrichten",
    description: "Suche und filtere deine versendeten Nachrichten.",
  },
  filters: {
    title: "Filter",
    description: "E-Mails filtern und suchen",
  },
  displayOptions: {
    title: "Anzeigeoptionen",
  },
  fields: {
    dateRange: {
      title: "Datumsbereich",
    },
    page: {
      label: "Seite",
      description: "Seitenzahl für Paginierung",
      placeholder: "Seitenzahl eingeben",
    },
    limit: {
      label: "Grenzwert",
      description: "Anzahl der Elemente pro Seite",
      placeholder: "Grenzwert eingeben",
    },
    search: {
      label: "Suchen",
      description: "E-Mails nach Betreff, Empfänger oder Absender suchen",
      placeholder: "E-Mails suchen...",
    },
    status: {
      label: "Status",
      description: "Nach E-Mail-Status filtern",
      placeholder: "Status auswählen",
    },
    channel: {
      label: "Kanal",
      description: "Nach Nachrichtenkanal filtern",
    },
    type: {
      label: "Typ",
      description: "Nach E-Mail-Typ filtern",
      placeholder: "Typ auswählen",
    },
    sortBy: {
      label: "Sortieren nach",
      description: "Feld zum Sortieren",
      placeholder: "Sortierfeld auswählen",
    },
    sortOrder: {
      label: "Sortierreihenfolge",
      description: "Richtung der Sortierreihenfolge",
      placeholder: "Sortierreihenfolge auswählen",
    },
    dateFrom: {
      label: "Datum von",
      description: "E-Mails ab diesem Datum filtern",
      placeholder: "Startdatum auswählen",
    },
    dateTo: {
      label: "Datum bis",
      description: "E-Mails bis zu diesem Datum filtern",
      placeholder: "Enddatum auswählen",
    },
  },
  response: {
    emails: {
      title: "E-Mails",
      emptyState: {
        title: "Keine E-Mails gefunden",
        description: "Zu deinen Filtern gibt es keine Nachrichten.",
      },
      item: {
        title: "E-Mail",
        description: "E-Mail-Details",
        id: "ID",
        subject: "Betreff",
        recipientEmail: "Empfänger-E-Mail",
        recipientName: "Empfängername",
        senderEmail: "Absender-E-Mail",
        senderName: "Absendername",
        type: "Typ",
        status: "Status",
        channel: "Kanal",
        templateName: "Vorlagenname",
        emailProvider: "E-Mail-Anbieter",
        externalId: "Externe ID",
        sentAt: "Gesendet am",
        deliveredAt: "Zugestellt am",
        openedAt: "Geöffnet am",
        clickedAt: "Geklickt am",
        retryCount: "Erneute Versandversuche",
        error: "Fehler",
        userId: "Benutzer-ID",
        leadId: "Lead-ID",
        createdAt: "Erstellt am",
        updatedAt: "Aktualisiert am",
        emailCore: {
          title: "Kerninformationen",
        },
        emailParties: {
          title: "Absender & Empfänger",
        },
        emailMetadata: {
          title: "Metadaten",
        },
        emailEngagement: {
          title: "Öffnungen und Klicks",
        },
        technicalDetails: {
          title: "Technische Details",
        },
        associatedIds: {
          title: "Zugehörige IDs",
        },
        timestamps: {
          title: "Versand und Zustellung",
        },
      },
    },
    pagination: {
      title: "Paginierung",
      description: "Paginierungsinformationen",
      page: "Aktuelle Seite",
      limit: "Elemente pro Seite",
      total: "Gesamtelemente",
      totalPages: "Gesamtseiten",
    },
    filters: {
      title: "Angewendete Filter",
      description: "Aktuell angewendete Filter",
      status: "Statusfilter",
      type: "Typfilter",
      search: "Suchanfrage",
      dateFrom: "Startdatum",
      dateTo: "Enddatum",
    },
  },
  errors: {
    validation: {
      title: "Validierungsfehler",
      description: "Die bereitgestellten Parameter sind ungültig",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Melde dich an, um diese Nachrichten zu sehen.",
    },
    forbidden: {
      title: "Verboten",
      description: "Du hast keinen Zugriff auf diese Nachrichten.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Die angeforderte Ressource wurde nicht gefunden",
    },
    server: {
      title: "Serverfehler",
      description: "Ein interner Serverfehler ist aufgetreten",
      detail_list: "Nachrichten konnten nicht geladen werden: {{error}}",
      detail_get: "Nachricht konnte nicht geladen werden: {{error}}",
      detail_create: "Nachricht konnte nicht gespeichert werden: {{error}}",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten",
    },
    unsaved: {
      title: "Nicht gespeicherte Änderungen",
      description: "Du hast Änderungen noch nicht gespeichert.",
    },
    conflict: {
      title: "Konflikt",
      description: "Die Anfrage steht im Konflikt mit dem aktuellen Zustand",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Ein Netzwerkfehler ist aufgetreten",
    },
  },
  success: {
    title: "Erfolg",
    description: "E-Mails erfolgreich abgerufen",
  },
  enums: {
    status: {
      pending: "Ausstehend",
      sent: "Gesendet",
      delivered: "Zugestellt",
      opened: "Geöffnet",
      clicked: "Geklickt",
      bounced: "Zurückgewiesen",
      failed: "Fehlgeschlagen",
      unsubscribed: "Abgemeldet",
    },
    statusFilter: {
      any: "Alle Status",
    },
    type: {
      transactional: "Automatisch zu einem Vorgang",
      marketing: "Werbung",
      notification: "Benachrichtigung",
      system: "System",
      leadCampaign: "Werbung für Interessenten",
      userCommunication: "Persönliche Nachricht",
    },
    typeFilter: {
      any: "Alle Typen",
    },
    channel: {
      email: "E-Mail",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Alle Kanäle",
    },
    sortField: {
      subject: "Betreff",
      recipientEmail: "Empfänger-E-Mail",
      recipientName: "Empfängername",
      type: "Typ",
      status: "Status",
      sentAt: "Gesendet am",
      createdAt: "Erstellt am",
    },
    sortOrder: {
      asc: "Aufsteigend",
      desc: "Absteigend",
    },
  },
  widget: {
    to: "An",
    retries: "Wiederholungen",
    opened: "Geöffnet",
    clicked: "Geklickt",
    stats: "Statistiken",
    graphs: "Datenquellen",
    refresh: "Aktualisieren",
    searchPlaceholder: "E-Mails suchen...",
    clearSearch: "Löschen",
    emptyState: "Keine E-Mails gefunden",
    emptyFiltered: "Zu deinen Filtern gibt es keine Nachrichten.",
    page: "Seite",
    previousPage: "Vorherige Seite",
    nextPage: "Nächste Seite",
    tabs: {
      all: "Alle",
      sent: "Gesendet",
      delivered: "Zugestellt",
      opened: "Geöffnet",
      failed: "Fehlgeschlagen",
      bounced: "Zurückgewiesen",
    },
  },
};
