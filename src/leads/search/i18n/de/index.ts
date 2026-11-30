import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Lead-Verwaltung",
  tags: {
    leads: "Leads",
    search: "Suchen",
  },
  get: {
    title: "Leads suchen",
    titleShort: "Nach E-Mail oder Name finden",
    description: "Leads mit Filterung und Paginierung suchen",
    form: {
      title: "Lead-Suchformular",
      description: "Suchkriterien eingeben um Leads zu finden",
    },
    search: {
      label: "Suchanfrage",
      description:
        "Suche nach E-Mail-Adresse, Firmenname, Lead-ID, IP-Adresse oder Notizen.",
      placeholder: "Suchbegriff eingeben...",
    },
    status: {
      label: "Status-Filter",
      description: "Leads nach Status filtern",
    },
    limit: {
      label: "Ergebnislimit",
      description: "Maximale Anzahl der zurückzugebenden Ergebnisse (1-100)",
    },
    offset: {
      label: "Ergebnisversatz",
      description: "Anzahl der zu überspringenden Ergebnisse für Paginierung",
    },
    response: {
      title: "Suchergebnisse",
      description: "Paginierte Suchergebnisse mit Lead-Daten",
      leads: {
        title: "Leads",
        item: "Lead",
      },
      total: "Gesamtergebnisse",
      hasMore: "Weitere Ergebnisse verfügbar",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich um Leads zu suchen",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Suchparameter angegeben",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler bei der Lead-Suche",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler bei der Lead-Suche",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler bei der Lead-Suche",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff auf Lead-Suche verboten",
      },
      notFound: {
        title: "Keine Ergebnisse",
        description: "Keine Leads gefunden die den Suchkriterien entsprechen",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen im Suchformular",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt bei der Lead-Suche",
      },
    },
    success: {
      title: "Suche abgeschlossen",
      description: "Lead-Suche erfolgreich abgeschlossen",
    },
  },
  widget: {
    unnamedLead: "Lead ohne Namen",
    previous: "Zurück",
    next: "Weiter",
    page: "Seite {{page}} von {{pages}}",
    title: "Leads suchen",
    filterLabel: "Filter:",
    clearFilter: "Zurücksetzen",
    noResultsTitle: "Keine Ergebnisse gefunden",
    noResultsSubtitle:
      "Versuche es mit einer E-Mail-Adresse, einem Firmennamen, einer Lead-ID, einer IP-Adresse oder einem Begriff aus den Notizen.",
    createLead: "Lead erstellen",
    noLeadsMatchFilter: "Keine Leads entsprechen den ausgewählten Filtern.",
    clearFilters: "Filter zurücksetzen",
    loadMore: "Mehr laden",
    openRateSuffix: "% geöffnet",
    noEmails: "keine E-Mails",
    converted: "Konvertiert",
    emailsSentSuffix: "gesendet",
    copyEmailTitle: "E-Mail kopieren",
    editLeadTitle: "Lead bearbeiten",
    deleteLeadTitle: "Lead löschen",
    statusNew: "Neu",
    statusPending: "Ausstehend",
    statusCampaign: "Kampagne",
    statusWebUser: "Web-Nutzer",
    statusNewsletter: "Newsletter",
    statusInContact: "In Kontakt",
    statusSignedUp: "Angemeldet",
    statusSubscribed: "Abonniert",
    statusUnsub: "Abgemeldet",
    statusBounced: "Zurückgesendet",
    statusInvalid: "Ungültig",
  },
  enums: {
    leadStatus: {
      new: "Neu",
      pending: "Ausstehend",
      campaignRunning: "Kampagne läuft",
      websiteUser: "Website-Benutzer",
      newsletterSubscriber: "Newsletter-Abonnent",
      inContact: "In Kontakt",
      signedUp: "Registriert",
      subscriptionConfirmed: "Abonnement bestätigt",
      unsubscribed: "Abgemeldet",
      bounced: "Unzustellbar",
      invalid: "Ungültig",
    },
  },
};
