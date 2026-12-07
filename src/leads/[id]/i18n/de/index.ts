import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  traffic: {
    burstNetwork: "Burst-Netz: {{count}} Leads in 30 Tagen",
    sharedAgent: "Geteilter User Agent: {{count}} Leads",
    title: "Traffic und Netzwerk",
    subtitle:
      "Agent-Klasse, erster Kontakt und wie viele Leads dieses Netz oder diesen Agent teilen.",
    agent: "Agent",
    firstTouch: "Erster Kontakt",
    referrer: "Referrer",
    landingPath: "Einstiegsseite",
    refCode: "Ref-Code",
    freeCredits: "Verbrauchte Gratis-Credits",
    network: "Netzwerk",
    sameAgent: "Gleicher User Agent",
    agentLeadsIn30d: "{{count}} Leads in 30 Tagen",
    openLeads: "Leads öffnen",
  },
  category: "Leads",
  tags: {
    leads: "Leads",
    management: "Verwaltung",
  },

  get: {
    title: "Lead-Details abrufen",
    titleShort: "Lead-Details",
    description: "Detaillierte Informationen zu einem bestimmten Lead laden",
    backButton: {
      label: "Zurück zu Leads",
    },
    editButton: {
      label: "Lead bearbeiten",
    },
    deleteButton: {
      label: "Lead löschen",
    },
    id: {
      label: "Lead-ID",
      description: "Eindeutige Kennung des Leads",
    },
    form: {
      title: "Lead-Details Anfrage",
      description: "Anfrageparameter für Lead-Informationen",
    },
    response: {
      title: "Lead-Informationen",
      description: "Vollständige Lead-Details und Verlauf",
      basicInfo: {
        title: "Grundlegende Informationen",
        description: "Kern-Lead-Identifikation und Status",
      },
      id: {
        content: "Lead-ID",
      },
      email: {
        content: "E-Mail-Adresse",
      },
      businessName: {
        content: "Firmenname",
      },
      contactName: {
        content: "Kontaktname",
      },
      status: {
        content: "Lead-Status",
      },
      contactDetails: {
        title: "Kontaktdaten",
        description: "Kontaktinformationen und Präferenzen",
      },
      phone: {
        content: "Telefonnummer",
      },
      website: {
        content: "Website-URL",
      },
      country: {
        content: "Land",
      },
      language: {
        content: "Sprache",
      },
      campaignTracking: {
        title: "Kampagnenverfolgung",
        description: "E-Mail-Kampagnen- und Tracking-Informationen",
      },
      source: {
        content: "Lead-Quelle",
      },
      currentCampaignStage: {
        content: "Aktuelle Kampagnenphase",
      },
      emailJourneyVariant: {
        content: "E-Mail-Journey-Variante",
      },
      emailsSent: {
        content: "E-Mails gesendet",
      },
      lastEmailSentAt: {
        content: "Letzte E-Mail gesendet",
      },
      engagement: {
        title: "Engagement-Metriken",
        description: "E-Mail-Engagement- und Interaktionsdaten",
      },
      emailsOpened: {
        content: "E-Mails geöffnet",
      },
      emailsClicked: {
        content: "E-Mails geklickt",
      },
      lastEngagementAt: {
        content: "Letztes Engagement",
      },
      unsubscribedAt: {
        content: "Abgemeldet am",
      },
      conversion: {
        title: "Konversionsverfolgung",
        description: "Lead-Konversion und Meilensteinverfolgung",
      },
      convertedUserId: {
        content: "Konvertierte Benutzer-ID",
      },
      convertedAt: {
        content: "Konvertiert am",
      },
      signedUpAt: {
        content: "Registriert am",
      },
      subscriptionConfirmedAt: {
        content: "Abonnement bestätigt am",
      },
      metadata: {
        title: "Zusätzliche Informationen",
        description: "Notizen und Metadaten",
        content: "Metadaten",
      },
      notes: {
        content: "Notizen",
      },
      createdAt: {
        content: "Erstellt am",
      },
      updatedAt: {
        content: "Aktualisiert am",
      },
      identity: {
        title: "Gerät & Identität",
        description: "Tracking-Identität und Geräteinformationen",
      },
      ipAddress: {
        content: "IP-Adresse",
      },
      userAgent: {
        content: "User Agent",
      },
      deviceType: {
        content: "Gerätetyp",
      },
      browser: {
        content: "Browser",
      },
      os: {
        content: "Betriebssystem",
      },
      referralCode: {
        content: "Empfehlungscode",
      },
      lifecycle: {
        title: "Lebenszyklus",
        description: "Weitere Lebenszyklus-Zeitstempel",
      },
      bouncedAt: {
        content: "Zurückgesendet am",
      },
      invalidAt: {
        content: "Ungültig ab",
      },
      campaignStartedAt: {
        content: "Kampagne gestartet am",
      },
      linkedLeads: {
        title: "Verknüpfte Leads",
        description: "Als dieselbe Person identifizierte Leads",
        linkedLeadId: {
          content: "Verknüpfte Lead-ID",
        },
        linkReason: {
          content: "Verknüpfungsgrund",
        },
        linkedAt: {
          content: "Verknüpft am",
        },
        email: {
          content: "E-Mail",
        },
        businessName: {
          content: "Firmenname",
        },
        status: {
          content: "Status",
        },
        ipAddress: {
          content: "IP-Adresse",
        },
        userAgent: {
          content: "User Agent",
        },
        createdAt: {
          content: "Erstellt am",
        },
      },
      linkedUsers: {
        title: "Verknüpfte Benutzerkonten",
        description: "Mit diesem Lead verknüpfte Benutzerkonten",
        userId: {
          content: "Benutzer-ID",
        },
        linkReason: {
          content: "Verknüpfungsgrund",
        },
        linkedAt: {
          content: "Verknüpft am",
        },
        email: {
          content: "E-Mail",
        },
        publicName: {
          content: "Anzeigename",
        },
      },
      referralHistory: {
        title: "Empfehlungsverlauf",
        description:
          "Empfehlungscodes, die dieser Lead vor der Anmeldung angeklickt hat",
        code: {
          content: "Empfehlungscode",
        },
        ownerUserId: {
          content: "Code-Besitzer",
        },
        clickedAt: {
          content: "Geklickt am",
        },
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Die angegebene Lead-ID ist ungültig",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description:
          "Authentifizierung erforderlich zum Zugriff auf Lead-Details",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Sie haben keine Berechtigung, diesen Lead anzuzeigen",
      },
      notFound: {
        title: "Lead nicht gefunden",
        description: "Kein Lead mit der angegebenen ID gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Beim Abrufen der Lead-Details ist ein Fehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server nicht möglich",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Datenkonflikt",
        description: "Die Lead-Daten wurden geändert",
      },
    },
    success: {
      title: "Erfolgreich",
      description: "Lead-Details erfolgreich geladen",
    },
  },
  patch: {
    title: "Lead aktualisieren",
    titleShort: "Lead bearbeiten",
    description: "Lead-Informationen und Status aktualisieren",
    backButton: {
      label: "Zurück zum Lead",
    },
    deleteButton: {
      label: "Lead löschen",
    },
    submitButton: {
      label: "Lead aktualisieren",
      loadingText: "Lead wird aktualisiert...",
    },
    id: {
      label: "Lead-ID",
      description: "Eindeutige Kennung des zu aktualisierenden Leads",
    },
    form: {
      title: "Lead aktualisieren",
      description: "Lead-Informationen bearbeiten",
    },
    updates: {
      title: "Lead-Aktualisierungen",
      description: "Zu aktualisierende Felder",
    },
    basicInfo: {
      title: "Grundlegende Informationen",
      description: "Kern-Lead-Informationen aktualisieren",
    },
    email: {
      label: "E-Mail-Adresse",
      description: "E-Mail-Adresse des Leads",
      placeholder: "email@example.com",
    },
    businessName: {
      label: "Firmenname",
      description: "Name des Unternehmens",
      placeholder: "Muster GmbH",
    },
    contactName: {
      label: "Kontaktname",
      description: "Hauptansprechpartner",
      placeholder: "Max Mustermann",
    },
    status: {
      label: "Lead-Status",
      description: "Aktueller Status des Leads",
      placeholder: "Status wählen",
    },
    contactDetails: {
      title: "Kontaktdaten",
      description: "Kontaktinformationen aktualisieren",
    },
    phone: {
      label: "Telefonnummer",
      description: "Kontakttelefonnummer",
      placeholder: "+491234567890",
    },
    website: {
      label: "Website",
      description: "Unternehmens-Website-URL",
      placeholder: "https://example.de",
    },
    country: {
      label: "Land",
      description: "Land des Unternehmens",
      placeholder: "Land wählen",
    },
    language: {
      label: "Sprache",
      description: "Bevorzugte Sprache",
      placeholder: "Sprache wählen",
    },
    campaignManagement: {
      title: "Kampagnenverwaltung",
      description: "Kampagneneinstellungen verwalten",
    },
    source: {
      label: "Lead-Quelle",
      description: "Herkunft des Leads",
      placeholder: "Quelle wählen",
    },
    currentCampaignStage: {
      label: "Kampagnenphase",
      description: "Aktuelle E-Mail-Kampagnenphase",
      placeholder: "Phase wählen",
    },
    additionalDetails: {
      title: "Weitere Details",
      description: "Notizen und Metadaten",
    },
    notes: {
      label: "Notizen",
      description: "Interne Notizen zum Lead",
      placeholder: "Notizen hier eingeben",
    },
    metadata: {
      label: "Metadaten",
      description: "Zusätzliche Metadaten (JSON)",
      placeholder: '{"key": "value"}',
    },
    convertedUserId: {
      label: "Konvertierte Benutzer-ID",
      description: "ID des konvertierten Benutzerkontos",
      placeholder: "Benutzer-ID",
    },
    subscriptionConfirmedAt: {
      label: "Abonnement bestätigt am",
      description: "Datum der Abonnementbestätigung",
      placeholder: "Datum wählen",
    },
    response: {
      title: "Aktualisierter Lead",
      description: "Aktualisierte Lead-Informationen",
      basicInfo: {
        title: "Grundlegende Informationen",
        description: "Aktualisierte Kern-Lead-Informationen",
      },
      id: {
        content: "Lead-ID",
      },
      email: {
        content: "E-Mail-Adresse",
      },
      businessName: {
        content: "Firmenname",
      },
      contactName: {
        content: "Kontaktname",
      },
      status: {
        content: "Lead-Status",
      },
      contactDetails: {
        title: "Kontaktdaten",
        description: "Aktualisierte Kontaktinformationen",
      },
      phone: {
        content: "Telefonnummer",
      },
      website: {
        content: "Website-URL",
      },
      country: {
        content: "Land",
      },
      language: {
        content: "Sprache",
      },
      campaignTracking: {
        title: "Kampagnenverfolgung",
        description: "Aktualisierte Kampagneninformationen",
      },
      source: {
        content: "Lead-Quelle",
      },
      currentCampaignStage: {
        content: "Aktuelle Kampagnenphase",
      },
      emailJourneyVariant: {
        content: "E-Mail-Journey-Variante",
      },
      emailsSent: {
        content: "E-Mails gesendet",
      },
      lastEmailSentAt: {
        content: "Letzte E-Mail gesendet",
      },
      engagement: {
        title: "Engagement-Metriken",
        description: "E-Mail-Engagement-Daten",
      },
      emailsOpened: {
        content: "E-Mails geöffnet",
      },
      emailsClicked: {
        content: "E-Mails geklickt",
      },
      lastEngagementAt: {
        content: "Letztes Engagement",
      },
      unsubscribedAt: {
        content: "Abgemeldet am",
      },
      conversion: {
        title: "Konversionsverfolgung",
        description: "Konversionsmeilensteinverfolgung",
      },
      convertedUserId: {
        content: "Konvertierte Benutzer-ID",
      },
      convertedAt: {
        content: "Konvertiert am",
      },
      signedUpAt: {
        content: "Registriert am",
      },
      subscriptionConfirmedAt: {
        content: "Abonnement bestätigt am",
      },
      metadata: {
        title: "Zusätzliche Informationen",
        description: "Notizen und Metadaten",
        content: "Metadaten",
      },
      notes: {
        content: "Notizen",
      },
      createdAt: {
        content: "Erstellt am",
      },
      updatedAt: {
        content: "Aktualisiert am",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Die angegebenen Daten sind ungültig",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description:
          "Authentifizierung erforderlich zum Aktualisieren von Leads",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description:
          "Sie haben keine Berechtigung, diesen Lead zu aktualisieren",
      },
      notFound: {
        title: "Lead nicht gefunden",
        description: "Kein Lead mit der angegebenen ID gefunden",
      },
      conflict: {
        title: "Aktualisierungskonflikt",
        description: "Der Lead wurde von einem anderen Benutzer geändert",
      },
      server: {
        title: "Serverfehler",
        description: "Beim Aktualisieren des Leads ist ein Fehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server nicht möglich",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolgreich",
      description: "Lead erfolgreich aktualisiert",
    },
  },
  post: {
    title: "[id]",
    description: "[id] endpoint",
    form: {
      title: "[id] Configuration",
      description: "Configure [id] parameters",
    },
    response: {
      title: "Response",
      description: "[id] response data",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      server: {
        title: "Server Error",
        description: "Internal server error occurred",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      network: {
        title: "Network Error",
        description: "Network error occurred",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access forbidden",
      },
      notFound: {
        title: "Not Found",
        description: "Resource not found",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict occurred",
      },
    },
    success: {
      title: "Success",
      description: "Operation completed successfully",
    },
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
    leadSource: {
      website: "Website",
      referral: "Empfehlung",
      socialMedia: "Soziale Medien",
      emailCampaign: "E-Mail-Kampagne",
      csvImport: "CSV-Import",
      api: "API",
      manual: "Manuell",
      other: "Sonstiges",
    },
    emailCampaignStage: {
      notStarted: "Nicht gestartet",
      initial: "Erster Kontakt",
      followup1: "Nachfassung 1",
      followup2: "Nachfassung 2",
      followup3: "Nachfassung 3",
      nurture: "Pflege",
      reactivation: "Reaktivierung",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Unzensierter Konverter",
      sideHustle: "Nebenverdienst",
      quietRecommendation: "Stille Empfehlung",
    },
  },
  journey: {
    reviewUnavailable:
      "Wallet-, Einwilligungs- und Verlaufsdaten konnten nicht geladen werden.",
    title: "Lead-Verlauf",
    subtitle: "Älteste zuerst · letzte Aktivitäten und erfasste Meilensteine",
    unavailable: "Verlaufsdaten konnten nicht geladen werden",
    campaign: "Kampagnenwarteschlange",
    emailScheduled: "Nächste geplante E-Mail",
    campaignRunning: "Kampagne läuft",
    noQueue: "Keine E-Mail geplant",
    openQueue: "Lead-Warteschlange öffnen",
    openAccount: "Konto öffnen",
    openLead: "Lead öffnen",
    attributionOnly:
      "Attributionslinks liefern Hinweise. Eine IP-Adresse oder ein Tracking-Besuch kann mehreren Personen zugeordnet sein.",
    recordedAccountLink: "Erfasste Kontoverknüpfung",
    recordedConversion: "Bei Konversion erfasstes Konto",
    attributedAccount: "Konto in der Wachstumsattribution",
    previewIpMatches: "IP-Abgleich für Leads prüfen",
    wallets: "Wallet-Datensätze",
    noWallets: "Keine Wallets gefunden",
    thisLeadWallet: "Wallet dieses Leads",
    accountWallet: "Konto-Wallet",
    relatedLeadWallet: "Wallet eines verknüpften Leads",
    newsletterConsent: "Newsletter-Einwilligungen",
    noNewsletter: "Keine verknüpften Newsletter-Datensätze",
    consentRecorded: "Einwilligung erfasst",
    consentAbsent: "Keine Einwilligung erfasst",
    confirmedOn: "Bestätigt am {{date}}",
    confirmationMissing: "Bestätigungsdatum fehlt",
    guestConsent: "Gast-Einwilligung für unzensierte Modelle",
    consentVersion: "Einwilligungsversion {{version}}",
    leadReference: "Lead-ID {{id}}",
    accountReference: "Konto-ID {{id}}",
    leadSource: "Lead-Quelle · {{source}}",
    guestConsentOn: "Einwilligung für unzensierte Modelle vom {{date}}",
    guestConsentMissing: "Keine Einwilligung für unzensierte Modelle erfasst",
    consentVersionMissing: "Einwilligungsversion fehlt",
    firstTouch: "Erster Besuch · {{touch}}",
    lastTouch: "Letzter zugeordneter Besuch · {{touch}}",
    attributionMissing: "Keine Wachstumsattribution erfasst",
    linkEvidenceUnavailable:
      "Einwilligungs- und Attributionsdaten nicht verfügbar",
    optedOutOn: "Abmeldung vom {{date}}",
    optOutDateMissing: "Kein Abmeldedatum erfasst",
    events: {
      created: "Lead erstellt",
      campaignStarted: "Kampagne gestartet",
      emailSent: "Kampagnen-E-Mail gesendet",
      emailBounced: "Kampagnen-E-Mail unzustellbar",
      bounced: "Lead als unzustellbar markiert",
      unsubscribed: "Lead abgemeldet",
      invalid: "Lead als ungültig markiert",
      signup: "Konto registriert",
      converted: "Konversion erfasst",
      subscriptionConfirmed: "Abonnement bestätigt",
      firstTouch: "Erster erfasster Besuch",
      lastTouch: "Letzter zugeordneter Besuch",
      firstChat: "Erster Chat",
      firstPayment: "Erste bezahlte Konversion",
      leadLink: "Lead-Verknüpfung erfasst",
      accountLink: "Kontoverknüpfung erfasst",
      referral: "Empfehlungscode verwendet",
      interaction: "Interaktion erfasst",
      newsletterSubscribed: "Newsletter-Anmeldung erfasst",
      newsletterConfirmed: "Newsletter-Adresse bestätigt",
      newsletterUnsubscribed: "Newsletter abgemeldet",
    },
    evidence: {
      ipMatch: "Übereinstimmende IP-Adresse",
      trackPage: "Tracking-Besuch und Besucher-Cookie",
      referral: "Empfehlungslink",
      manual: "Manuelle Verknüpfung",
      test: "Testverknüpfung",
      login: "Bei Anmeldung verknüpft",
      signup: "Bei Registrierung verknüpft",
      merge: "Historische Zusammenführungsverknüpfung",
    },
  },
  widget: {
    loading: "Lead wird geladen...",
    notFound: "Lead nicht gefunden.",
    loadFailed: "Lead konnte nicht geladen werden",
    retryLoad: "Erneut versuchen",
    back: "Zurück",
    leadFallbackTitle: "Lead",
    edit: "Bearbeiten",
    delete: "Löschen",
    converted: "Konvertiert",
    quickActions: "Schnellaktionen",
    editLead: "Lead bearbeiten",
    sendTestEmail: "Test-E-Mail senden",
    viewInSearch: "In Suche anzeigen",
    userProfile: "Benutzerprofil",
    userDetail: "Benutzerdetails",
    creditHistory: "Kreditverlauf",
    campaignFunnel: "Kampagnentrichter",
    sourceLabel: "Quelle:",
    lastEmailLabel: "Letzte E-Mail:",
    campaignPerformance: "Kampagnenleistung",
    emailsSent: "E-Mails gesendet",
    opened: "Geöffnet",
    clicked: "Geklickt",
    openRate: "Öffnungsrate",
    clickRate: "Klickrate",
    clickToOpenRate: "Klick-zu-Öffnungs-Rate",
    contactDetails: "Kontaktdaten",
    country: "Land",
    language: "Sprache",
    engagement: "Engagement",
    emailsOpened: "E-Mails geöffnet",
    emailsClicked: "E-Mails geklickt",
    lastEngagement: "Letztes Engagement",
    unsubscribed: "Abgemeldet",
    conversion: "Konversion",
    signedUp: "Registriert",
    convertedAt: "Konvertiert am",
    subscriptionConfirmed: "Abonnement bestätigt",
    convertedUserId: "Konvertierte Benutzer-ID",
    activeSubscriberSince: "Aktiver Abonnent seit",
    viewUserProfile: "Benutzerprofil anzeigen",
    viewUserDetail: "Benutzerdetails anzeigen",
    notesAndMetadata: "Notizen & Metadaten",
    notes: "Notizen",
    metadata: "Metadaten",
    created: "Erstellt",
    lastUpdated: "Zuletzt aktualisiert",
    daysOld: "Tage alt",
    lastEngaged: "Zuletzt engagiert",
    ago: "vor",
    variant: "Variante:",
    copyEmail: "E-Mail",
    copyId: "ID",
    copyPhone: "Telefon",
    copyUserId: "Benutzer-ID",
    stageNotStarted: "Nicht gestartet",
    stageInitial: "Initial",
    stageFollowup1: "Nachfassen 1",
    stageFollowup2: "Nachfassen 2",
    stageFollowup3: "Nachfassen 3",
    stageNurture: "Pflegen",
    stageReactivation: "Reaktivierung",
    tabOverview: "Übersicht",
    tabDetails: "Details",
    tabIdentity: "Identität",
    tabBasic: "Basis",
    tabCampaign: "Kampagne",
    tabAdvanced: "Erweitert",
    deviceIdentity: "Gerät & Identität",
    ipAddress: "IP-Adresse",
    userAgent: "User Agent",
    deviceType: "Gerätetyp",
    browser: "Browser",
    os: "Betriebssystem",
    referralCode: "Empfehlungscode",
    lifecycleTimestamps: "Lebenszyklus",
    bouncedAt: "Zurückgewiesen am",
    invalidAt: "Ungültig ab",
    campaignStartedAt: "Kampagne gestartet am",
    linkedLeadsSection: "Verknüpfte Leads",
    linkedLeadsEmpty: "Keine verknüpften Leads",
    linkedUsersSection: "Verknüpfte Benutzerkonten",
    linkedUsersEmpty: "Keine verknüpften Benutzerkonten",
    linkReason: "Verknüpfungsgrund:",
    linkedAt: "Verknüpft am:",
    copyIp: "IP",
    copyLinkedLeadId: "Lead-ID",
    copyUserId2: "Benutzer-ID",
    more: "Mehr",
    copyLeadId: "Lead-ID kopieren",
    kpiFirstTouch: "Erster Kontakt",
    kpiStage: "Kampagnenphase",
    kpiEmails: "E-Mails geöffnet",
    kpiOpenRate: "{{percent}} % Öffnungsrate",
    kpiAge: "Lead-Alter",
    kpiAgeValue: "{{count}} Tage",
    kpiAgeHint: "Erstellt am {{date}}",
    kpiCredits: "Gratis-Credits verbraucht",
    kpiCreditsHint: "Im Gratis-Kontingent verbraucht",
    notTracked: "Nicht erfasst",
    selectLead: "Lead auswählen",
    groupContact: "Kontakt",
    groupPipeline: "Vertrieb",
    smartLinked: "Verknüpft",
  },
  delete: {
    title: "Lead löschen",
    titleShort: "Lead löschen",
    description:
      "Löscht den Lead samt Verlauf endgültig. Das lässt sich nicht rückgängig machen.",
    container: {
      title: "Lead löschen",
      description:
        "Sind Sie sicher, dass Sie diesen Lead dauerhaft löschen möchten?",
    },
    backButton: {
      label: "Abbrechen",
    },
    submitButton: {
      label: "Lead löschen",
      loadingText: "Lead wird gelöscht...",
    },
    actions: {
      delete: "Lead löschen",
      deleting: "Lead wird gelöscht...",
    },
    id: {
      label: "Lead ID",
      description: "Eindeutige Kennung des zu löschenden Leads",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Die angegebene Lead-ID ist ungültig",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich zum Löschen von Leads",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Sie haben keine Berechtigung, diesen Lead zu löschen",
      },
      notFound: {
        title: "Lead nicht gefunden",
        description: "Kein Lead mit der angegebenen ID gefunden",
      },
      conflict: {
        title: "Löschkonflikt",
        description:
          "Der Lead kann aufgrund bestehender Abhängigkeiten nicht gelöscht werden",
      },
      server: {
        title: "Serverfehler",
        description: "Beim Löschen des Leads ist ein Fehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server nicht möglich",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
    },
    success: {
      title: "Lead gelöscht",
      description: "Der Lead wurde erfolgreich gelöscht",
    },
  },
  countries: {
    ...regionalCountryNames("de"),
    global: "Global",
    de: "Deutschland",
    pl: "Polen",
    fr: "Frankreich",
    us: "Vereinigte Staaten",
  },
  languages: {
    it: "Italienisch",
    es: "Spanisch",
    sk: "Slowakisch",
    hi: "Hindi",
    pt: "Portugiesisch",
    id: "Indonesisch",
    en: "Englisch",
    de: "Deutsch",
    pl: "Polnisch",
    fr: "Französisch",
  },
};
