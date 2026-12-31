import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  churnMail: {
    canceled: "gekündigt",
    scheduled: "endet zum Ablauf des Abrechnungszeitraums",
    protectiveIntro:
      "Der Schutz vor Kartenbetrug hat das Abo beendet. Diesen Fall bei der Kündigungsstatistik ausschließen und keine Feedback- oder Rückgewinnungsmail senden.",
    disputedIntro:
      "Der Kartenanbieter hat die Zahlung gemeldet oder angefochten. Der Betrag wurde erstattet und das Abo beendet. Keine Feedback- oder Rückgewinnungsmail senden. Diese Meldung ersetzt frühere Meldungen ohne Kündigungsgrund.",
    plan: "Abo",
    provider: "Anbieter",
    status: "Status",
    accessEnds: "Zugriff endet",
    subscribed: "Abonniert am",
    gross: "Brutto bezahlt",
    refunded: "Erstattet",
    net: "Nettoerlös",
    trigger: "Auslöser",
    reason: "Grund",
    feedback: "Feedback",
    comment: "Kommentar",
    source: "Gemeldet über",
    case: "Fall-ID",
    refund: "Erstattung wegen Zahlungsanfechtung",
    user: "Nutzer-ID",
    subscription: "Abo-ID",
    unknown: "kein Grund angegeben",
    days: "{{count}} Tage",
    active: "bis zum Ende des Zugriffs",
    protective: "Schutzrückerstattung wegen Kartenbetrugs",
    actorAdmin: "durch die Verwaltung",
    actorCard: "automatisch wegen gesperrter Karte",
    actorRule:
      "automatisch nach der Risikoregel für ein Guthabenpaket in einem neuen, ungenutzten Abo",
  },
  // Import checkout translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Abo-Checkout erstellen",
    description: "Eine Stripe-Checkout-Sitzung für Abos erstellen",
    category: "Abo",

    // Tags
    tags: {
      subscription: "abonnement",
      checkout: "checkout",
      stripe: "stripe",
    },

    // Form configuration
    form: {
      title: "Checkout-Konfiguration",
      description: "Checkout-Sitzungsparameter konfigurieren",
      fields: {
        planId: {
          label: "Abo",
          description: "Abo auswählen",
          placeholder: "Abo auswählen",
        },
        billingInterval: {
          label: "Abrechnungsintervall",
          description: "Abrechnungshäufigkeit auswählen",
          placeholder: "Abrechnungsintervall auswählen",
        },
        provider: {
          placeholder: "Zahlungsanbieter auswählen",
        },
        metadata: {
          label: "Metadaten",
          description: "Zusätzliche Metadaten für die Checkout-Sitzung",
          placeholder: "Metadaten als JSON eingeben",
        },
      },
    },

    // Response fields
    response: {
      success: "Checkout-Sitzung erfolgreich erstellt",
      sessionId: "Stripe-Sitzungs-ID",
      checkoutUrl: "Checkout-URL",
      message: "Statusmeldung",
    },

    // Error types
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
        description: "Zugriff verboten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      serverError: {
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Du hast nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt aufgetreten",
      },
    },

    // Success types
    success: {
      title: "Erfolg",
      description: "Checkout-Sitzung erfolgreich erstellt",
    },

    // POST endpoint specific translations
    post: {
      title: "Checkout-Sitzung erstellen",
      description: "Eine neue Abo-Checkout-Sitzung erstellen",
      form: {
        title: "Checkout-Sitzungs-Konfiguration",
        description: "Checkout-Sitzungsparameter konfigurieren",
      },
      response: {
        title: "Checkout-Antwort",
        description: "Checkout-Sitzungsantwortdaten",
      },
      errors: {
        alreadySubscribed: {
          title: "Bereits abonniert",
          description: "Du hast schon ein aktives Abo",
        },
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Checkout-Parameter",
          reason: {
            enterpriseCustomPricing:
              "ENTERPRISE-Abo erfordert individuelle Preisgestaltung",
          },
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
          description: "Zugriff verboten",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Checkout-Sitzung nicht gefunden",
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
          title: "Nicht gespeicherte Änderungen",
          description: "Du hast nicht gespeicherte Änderungen",
        },
        conflict: {
          title: "Konflikt",
          description: "Datenkonflikt aufgetreten",
        },
      },
      success: {
        title: "Erfolg",
        description: "Checkout-Sitzung erfolgreich erstellt",
      },
    },

    // General error message
    error: "Ein Fehler ist beim Checkout aufgetreten",

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Monatlich",
      yearly: "Jährlich",
    },
  },

  // Main subscription domain
  category: "Abrechnung",

  // Tags
  tags: {
    subscription: "abonnement",
    billing: "abrechnung",
    get: "abrufen",
    create: "erstellen",
    update: "aktualisieren",
    cancel: "kündigen",
  },

  // Subscription plans
  plans: {
    starter: {
      title: "Starter-Abo",
    },
    professional: {
      title: "Professional-Abo",
    },
    premium: {
      title: "Premium-Abo",
    },
    enterprise: {
      title: "Enterprise-Abo",
    },
  },

  // Billing intervals
  billing: {
    monthly: "Monatlich",
    yearly: "Jährlich",
  },

  // GET endpoint
  get: {
    title: "Abo abrufen",
    titleShort: "Mein Abo",
    description: "Aktuelle Abo-Details abrufen",
    form: {
      title: "Abo-Details",
      description: "Deine aktuellen Abo-Infos ansehen",
    },
  },

  // POST endpoint
  post: {
    title: "Abo erstellen",
    titleShort: "Checkout erstellen",
    description: "Ein neues Abo erstellen",
    form: {
      title: "Abo-Erstellung",
      description: "Ein neues Abo mit dem gewählten Abo erstellen",
    },
    errors: {
      validation: {
        title: "Ungültige Eingabe",
        description: "Prüf deine Abo-Angaben und versuch es noch mal",
      },
      network: {
        title: "Verbindungsfehler",
        description: "Keine Verbindung. Prüf deine Internetverbindung",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um ein Abo abzuschließen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Du hast keine Berechtigung, ein Abo abzuschließen",
      },
      notFound: {
        title: "Abo nicht gefunden",
        description: "Das ausgewählte Abo konnte nicht gefunden werden",
      },
      server: {
        title: "Ein Fehler ist aufgetreten",
        description:
          "Dein Abo konnte nicht angelegt werden. Versuch es noch mal",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Etwas ist schiefgelaufen. Versuch es noch mal",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Du hast Änderungen, die noch nicht gespeichert sind",
      },
      conflict: {
        title: "Abo existiert bereits",
        description: "Du hast schon ein aktives Abo",
      },
    },
    success: {
      title: "Abo erstellt",
      description: "Dein Abo ist aktiv",
    },
  },

  // PUT endpoint
  put: {
    title: "Abo aktualisieren",
    titleShort: "Abo ändern",
    description: "Vorhandenes Abo aktualisieren",
    form: {
      title: "Abo-Update",
      description: "Abo oder Abrechnungsintervall deines Abos ändern",
    },
    errors: {
      validation: {
        title: "Ungültige Aktualisierung",
        description: "Prüf deine Änderungen und versuch es noch mal",
      },
      network: {
        title: "Verbindungsfehler",
        description:
          "Deine Änderungen konnten nicht gespeichert werden. Versuch es noch mal",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um dein Abo zu ändern",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Du hast keine Berechtigung, dieses Abo zu ändern",
      },
      notFound: {
        title: "Abo nicht gefunden",
        description: "Wir finden dein Abo nicht",
      },
      server: {
        title: "Aktualisierung fehlgeschlagen",
        description:
          "Deine Änderungen konnten nicht gespeichert werden. Versuch es noch mal",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Etwas ist schiefgelaufen. Versuch es noch mal",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Du hast Änderungen, die noch nicht gespeichert sind",
      },
      conflict: {
        title: "Aktualisierungskonflikt",
        description:
          "Dein Abo hat sich inzwischen geändert. Lad die Seite neu und versuch es noch mal",
      },
    },
    submit: {
      label: "Abo aktualisieren",
      loading: "Aktualisierung...",
    },
    success: {
      title: "Abo aktualisiert",
      description: "Dein Abo ist aktualisiert",
    },
  },

  // DELETE endpoint
  delete: {
    title: "Abo kündigen",
    titleShort: "Abo kündigen",
    description: "Dein Abo kündigen",
    warning:
      "Kündigst du, bleibt dein Zugang bis zum Ende des Abrechnungszeitraums bestehen und endet dann.",
    form: {
      title: "Abo-Kündigung",
      description: "Dein Abo kündigen, mit optionalen Einstellungen",
    },
    errors: {
      validation: {
        title: "Ungültige Anfrage",
        description: "Prüf deine Angaben zur Kündigung und versuch es noch mal",
      },
      network: {
        title: "Verbindungsfehler",
        description: "Die Kündigung ging nicht durch. Versuch es noch mal",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um dein Abo zu kündigen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Du hast keine Berechtigung, dieses Abo zu kündigen",
      },
      notFound: {
        title: "Abo nicht gefunden",
        description: "Wir finden dein Abo nicht",
      },
      server: {
        title: "Kündigung fehlgeschlagen",
        description:
          "Dein Abo konnte nicht gekündigt werden. Versuch es noch mal",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Etwas ist schiefgelaufen. Versuch es noch mal",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Du hast Änderungen, die noch nicht gespeichert sind",
      },
      conflict: {
        title: "Kündigungskonflikt",
        description:
          "Der Status deines Abos hat sich geändert. Lad die Seite neu und versuch es noch mal",
      },
    },
    submit: {
      label: "Abo kündigen",
      loading: "Kündigung...",
    },
    success: {
      title: "Abo gekündigt",
      description: "Dein Abo ist gekündigt",
    },
  },

  // Form fields
  form: {
    fields: {
      planId: {
        label: "Abo",
        description: "Wähl dein Abo",
        placeholder: "Abo wählen",
      },
      billingInterval: {
        label: "Abrechnungsintervall",
        description: "Abrechnungshäufigkeit wählen",
        placeholder: "Abrechnungsintervall wählen",
      },
      payOnce: {
        label: "Einmal für 30 Tage zahlen",
        description:
          "UPI, nur in Indien. Eine Zahlung deckt 30 Tage zum Monatspreis und verlängert sich nie.",
      },
      prefillPaymentEmail: {
        label: "E-Mail auf der Zahlungsseite vorausfüllen",
        description:
          "Nur für Krypto und Kartenzahlung über NOWPayments. Wir geben deine bestätigte E-Mail-Adresse an ChangeNOW weiter, den Betreiber dieser Zahlungsseite, damit du sie nicht abtippen musst. Ausgeschaltet bleibt das Feld leer.",
      },
      provider: {
        label: "Zahlungsanbieter",
        description: "Wähl deinen Zahlungsanbieter",
      },
      catalogProductId: {
        label: "Katalogprodukt",
        description: "Dieses Abo mit einem Katalogprodukt verknüpfen",
      },
      cancelAtPeriodEnd: {
        label: "Am Periodenende kündigen",
        description: "Abo am Ende der aktuellen Periode kündigen",
      },
      reason: {
        label: "Warum kündigst du?",
        description: "Optional. Wähle, was am ehesten passt.",
        placeholder: "Grund wählen",
      },
      comment: {
        label: "Was sollen wir besser machen?",
        description: "Optional. Landet direkt beim Team.",
        placeholder: "Was hätte dich gehalten?",
      },
    },
  },

  // Response fields
  response: {
    checkoutUrl: "Checkout-URL",
    sessionId: "Session-ID",
    hasSubscription: "Abo vorhanden",
    id: "Abo-ID",
    userId: "Benutzer-ID",
    status: "Abo-Status",
    planId: "Abo-ID",
    billingInterval: "Abrechnungsintervall",
    currentPeriodStart: "Aktuelle Periode Start",
    currentPeriodEnd: "Aktuelle Periode Ende",
    renewalCharge: "Nächste Abbuchung",
    accountCurrency: "Währung des Kontos",
    cancelAtPeriodEnd: "Am Periodenende kündigen",
    cancelAt: "Kündigung am",
    canceledAt: "Gekündigt am",
    endedAt: "Beendet am",
    gracePeriodEndsAt: "Kulanzfrist endet am",
    retryPaymentUrl: "URL für erneute Zahlung",
    cardCountry: "Kartenland",
    recentCardAuthFailure: "Kürzlich fehlgeschlagene Kartenbestätigung",
    oneTime: "Einmalig bezahlt",
    canPayAgain: "Kann erneut bezahlt werden",
    canKeep: "Kündigung lässt sich zurücknehmen",
    upiAvailable: "UPI verfügbar",
    checkoutProviders: "Verfügbare Zahlungsarten",
    nowPaymentsAcceptsCards: "Krypto-Checkout nimmt Karten",
    cardPaymentsBlocked: "Kartenzahlungen gesperrt",
    cryptoMinUsd: "Krypto-Mindestbetrag (USD)",
    unpaidCheckout: "Nicht abgeschlossener Checkout",
    trialStart: "Testphase Start",
    trialEnd: "Testphase Ende",
    success: "Vorgang erfolgreich",
    message: "Statusmeldung",
    subscriptionId: "Abo-ID",
    stripeCustomerId: "Stripe-Kunden-ID",
    updatedFields: "Aktualisierte Felder",
    endsAt: "Endet am",
    createdAt: "Erstellt am",
    updatedAt: "Aktualisiert am",
    provider: "Zahlungsanbieter",
    providerSubscriptionId: "Anbieter-Abo-ID",
  },

  // Error types
  errors: {
    tierChange: {
      pastDue:
        "Deine letzte Verlängerung ist noch offen. Verlängere zuerst dein Abo, dann kannst du wechseln.",
      notActive: "Dein Abo ist nicht aktiv. Starte stattdessen ein neues Abo.",
      oneTime:
        "Du hast einmalig bezahlt. Wechseln kannst du, sobald die Laufzeit endet.",
      cryptoNotSupported:
        "Krypto-Abos lassen sich nicht mitten im Zeitraum wechseln. Wähle das neue Abo, wenn dieser endet.",
      paymentRequired:
        "Deine Bank will das Upgrade bestätigen. Öffne die Rechnung, um es abzuschließen: {{url}}",
      failed: "Planwechsel fehlgeschlagen: {{error}}",
      upgraded:
        "Upgrade auf {{plan}}. {{credits}} zusätzliche Credits für diesen Zeitraum gutgeschrieben.",
      changed: "Gewechselt zu {{plan}}.",
      downgraded:
        "Wechsel zu {{plan}} ab der nächsten Verlängerung. Bis dahin behältst du deine Credits.",
      unchanged: "Du nutzt dieses Abo bereits.",
      yearlyAtRenewal:
        "Jahresabos wechseln zur Verlängerung, damit kein bezahlter Monat verloren geht. Wähl dein neues Abo zum Ende des Jahres oder schreib dem Support, wenn es früher sein soll.",
      cardUnavailable:
        "Die Kartenzahlung ist gerade nicht erreichbar. Versuch es später noch einmal oder schreib dem Support, dann stellen wir dein Abo um.",
      checkoutOpened: "Checkout für dein neues Abo wird geöffnet...",
    },
    validation: {
      title: "Validierungsfehler",
      description: "Ungültige Abo-Parameter",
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
      description: "Zugriff verboten",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Abo nicht gefunden",
    },
    not_found: "Abo nicht gefunden",
    not_found_description: "Das angeforderte Abo konnte nicht gefunden werden",
    server: {
      title: "Serverfehler",
      description: "Interner Serverfehler aufgetreten",
    },
    serverError: {
      title: "Serverfehler",
      description: "Interner Serverfehler aufgetreten",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten",
    },
    unsavedChanges: {
      title: "Nicht gespeicherte Änderungen",
      description: "Du hast nicht gespeicherte Änderungen",
    },
    conflict: {
      title: "Konflikt",
      description: "Datenkonflikt aufgetreten",
    },
    use_checkout_flow: "Abos kaufst du über den Checkout",
    use_checkout_flow_description:
      "Abos lassen sich nicht direkt anlegen. Nutz den Checkout.",
    sync_failed: "Synchronisierung des Abos mit Datenbank fehlgeschlagen",
    database_error: "Datenbankfehler aufgetreten: {{error}}",
    create_crashed: "Erstellung des Abos fehlgeschlagen",
    cancel_failed: "Kündigung des Abos fehlgeschlagen: {{error}}",
    user_not_found: "Benutzer nicht gefunden",
    stripe_customer_creation_failed:
      "Stripe-Kunde konnte nicht erstellt werden",
    not_implemented_on_native:
      "{{method}} gibt es in der App noch nicht. Nutz dafür die Web-Version.",
    no_provider_id: "Keine Zahlungsanbieter-ID gefunden",
  },

  sync: {
    failed: "Synchronisierung des Abos fehlgeschlagen: {{error}}",
    stripe_error: "Stripe-Synchronisierungsfehler: {{error}}",
    success: "Abo erfolgreich synchronisiert",
  },

  // Cancel operation
  cancel: {
    success: "Abo erfolgreich gekündigt",
  },

  // Success types
  success: {
    title: "Erfolg",
    description: "Vorgang erfolgreich abgeschlossen",
  },

  // Status translations
  status: {
    incomplete: "Unvollständig",
    incomplete_expired: "Unvollständig abgelaufen",
    trialing: "Testphase",
    active: "Aktiv",
    pastDue: "Überfällig",
    canceled: "Gekündigt",
    unpaid: "Unbezahlt",
    paused: "Pausiert",
  },

  // Email translations
  payOnce: {
    picked: "{{plan}}: {{credits}} Credits für {{days}} Tage",
    credits: "{{credits}} Credits für {{days}} Tage",
    note: "Mit UPI zahlst du einmal für {{days}} Tage, ohne automatische Verlängerung. Mit Karte läuft es monatlich weiter.",
    status:
      "Einmal bezahlt, läuft bis {{date}}. Verlängert sich nicht von selbst.",
    payAgain: "Nächste {{days}} Tage bezahlen",
    payAgainHint:
      "Die neuen {{days}} Tage beginnen am {{date}}. Dir geht kein Tag verloren.",
    nothingToCancel:
      "Du hast einmalig bezahlt, die Laufzeit endet von selbst. Du musst nichts kündigen.",
  },
  email: {
    success: {
      headline: "Du bist dabei. Unzensiert, ohne Belehrungen.",
      subject: "Dein {{appName}}-Abo ist aktiv. Unzensiert. Ohne Belehrungen.",
      previewText:
        "{{privateName}}, du bist live. {{subscriptionCredits}} Credits/Monat, {{modelCount}} Chat-Modelle, null Einschränkungen.",
      activeBadge: "Abo aktiv",
      greeting: "Hallo {{privateName}},",
      intro:
        "Dein {{appName}}-Abo ist aktiv. Ab sofort stehen dir alle {{modelCount}} Chat-Modelle zur Verfügung.",
      models: {
        title: "{{modelCount}} Chat-Modelle aus drei Kategorien",
        sample: "Eine Auswahl der verfügbaren Modelle:",
        mainstream: "Mainstream",
        mainstreamHint: "KI-Modelle bekannter Anbieter.",
        open: "Open Source",
        openHint: "KI-Modelle mit öffentlich verfügbaren Modellgewichten.",
        uncensored: "Unzensiert",
        uncensoredHint: "KI-Modelle mit weniger inhaltlichen Einschränkungen.",
      },
      included: {
        title: "Das beinhaltet dein Abo:",
        credits:
          "{{subscriptionCredits}} Credits pro Monat (automatisch erneuert)",
        creditsOnce: "{{subscriptionCredits}} Credits, sofort verfügbar",
        ends: "Einmal bezahlt, läuft bis {{date}} und verlängert sich nicht von selbst",
        nolimits: "Keine Tageslimits. Nutz deine Credits, wann du willst",
        uncensored:
          "Zugang zu unzensierten KI-Modellen für kontroverse Fragen, kritische Diskussionen und Tabuthemen",
        cancel: "Jederzeit über deine Kontoeinstellungen kündbar",
      },
      cta: "Jetzt chatten",
      packs: {
        title: "Zusätzliche Credits, jederzeit verfügbar",
        description:
          "Wenn du zusätzliche Credits benötigst, kannst du jederzeit {{packCredits}} Credits für {{packPrice}} erwerben. Diese ergänzen dein monatliches Guthaben und haben kein Ablaufdatum.",
      },
      manageOnce: "Deine Laufzeit siehst du jederzeit in",
      manage: "Abo jederzeit verwalten oder kündigen in",
      manageLink: "deinen Kontoeinstellungen",
      signoff: "Viel Spaß beim Chatten!\n\nDein {{appName}}-Team",
    },
  },

  // Email template metadata (for preview registry)
  emailTemplates: {
    success: {
      name: "Abo-Bestätigungs-E-Mail",
      description: "Bestätigungs-E-Mail bei Aktivierung eines Abos",
      category: "abonnement",
      preview: {
        privateName: {
          label: "Benutzername",
          description: "Der Anzeigename des Benutzers",
        },
        userId: {
          label: "Benutzer-ID",
          description: "Die eindeutige Kennung des Benutzers",
        },
        leadId: {
          label: "Lead-ID",
          description: "Die zugehörige Lead-Kennung",
        },
        planName: {
          label: "Abo-Name",
          description: "Der Name des Abos",
        },
      },
    },
  },

  // Widget-specific keys (cancel confirmation dialog, etc.)
  widget: {
    renewal: {
      label: "Automatisch verlängern",
      turnOff: "Automatische Verlängerung ausschalten",
      title: "Automatische Verlängerung ausschalten?",
      description:
        "Du behältst deinen Zugang bis zum Ende des laufenden Abrechnungszeitraums. Dein Abo verlängert sich danach nicht.",
      keep: "Automatische Verlängerung beibehalten",
    },
    back: "Zurück",
    confirm: {
      title: "Abo wirklich kündigen?",
      description:
        "Der Zugriff endet am Ende des Abrechnungszeitraums. Dieser Schritt kann nicht rückgängig gemacht werden.",
      cancel: "Abo behalten",
      proceed: "Ja, kündigen",
    },
  },

  // Widget display keys
  title: "Dein Abo",
  description: "Abo und Abrechnung verwalten",
  notAvailable: "N/V",
  canceledOn: "Gekündigt am",
  endedOn: "Beendet am",
  billingInterval: "Abrechnungsintervall",
  currentPeriodStart: "Aktuelle Periode Start",
  endsOn: "Endet am",
  nextBillingDate: "Nächster Abrechnungstermin",
  cancellation: {
    title: "Abo-Kündigung geplant",
    description:
      "Dein Abo endet am {{date}}. Bis dahin hast du vollen Zugriff.",
    keep: {
      button: "{{plan}} behalten",
      note: "Heute kostet das nichts. Verlängert wird erst am {{date}}.",
      notePrice: "Heute kostet das nichts, am {{date}} dann wieder {{price}}.",
      failed:
        "Das hat nicht geklappt. {{plan}} endet weiterhin am genannten Tag. Bitte noch einmal versuchen.",
    },
  },
  canceled: {
    title: "Abo beendet",
    description:
      "Dein Abo ist beendet. Schließ es neu ab, um wieder alles nutzen zu können.",
  },
  pastDue: {
    renewalPaused: "Dein Kartenabo wurde nicht verlängert",
    title: "Deine letzte Zahlung ist nicht durchgegangen",
    description:
      "Dein Abo läuft noch bis zum {{date}}. Bis dahin kannst du ein Credit-Paket dazukaufen.",
    reason:
      "Oft hält die Bank die Zahlung zur Freigabe zurück (3D Secure oder OTP).",
    indiaMandate:
      "Deine Karte stammt aus Indien: Indische Banken erlauben wiederkehrende Kartenzahlungen nur mit freigegebenem E-Mandat, Beträge über 15.000 ₹ brauchen jedes Mal deinen OTP-Code. Achte vor jeder Verlängerung auf die SMS oder App-Meldung deiner Bank.",
    retry: "Zahlung erneut versuchen",
    buyPack: "Mit Credit-Paket aufladen",
    payCrypto: "Mit Krypto zahlen",
    packOnly:
      "Dein Abo läuft noch bis zum {{date}}. Ein Credit-Paket bringt dir sofort Credits, verlängert das Abo aber nicht.",
    packCrypto: "Credit-Paket mit Krypto",
  },
  checkoutTip: {
    title: "Karte will einen Code?",
    body: "Bestätige den OTP oder die 3D-Secure-Prüfung in deiner Banking-App oder per SMS und lass den Zahlungs-Tab offen, bis er bestätigt.",
    india:
      "Indische Karten: Internationale Online-Zahlungen sind oft ab Werk gesperrt. Schalte sie in deiner Banking-App frei (Kartensteuerung) und versuch es erneut.",
    other:
      "Klappt es weiter nicht? Nimm eine andere Karte oder zahl mit Krypto.",
  },
  planUnknown: {
    title: "Dein Abo lässt sich gerade nicht laden",
    body: "An deinem Abo hat sich nichts geändert. Kaufen kannst du wieder, sobald es geladen ist.",
    retry: "Nochmal versuchen",
  },
  noSubscription: {
    title: "Kein aktives Abo",
    description:
      "Ein Abo bringt dir jeden Monat Credits für alle Modelle. Vorhandene Credits bleiben bis zu ihrem Ablauf.",
    cta: "Abos ansehen",
  },
  manage: {
    nowpayments: {
      info: "Dein NowPayments-Abo verwaltest du über den Support. Schreib uns einfach.",
      button: "Abo verwalten",
    },
    stripe: {
      button: "Abo verwalten",
    },
    whop: {
      button: "Zahlungsmethode & Rechnungen",
    },
    portal: {
      error: "Das Kundenportal ließ sich nicht öffnen. Versuch es noch mal.",
    },
  },

  // Enum translations
  enums: {
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    status: {
      incomplete: "Unvollständig",
      incompleteExpired: "Unvollständig abgelaufen",
      trialing: "Testphase",
      active: "Aktiv",
      pastDue: "Überfällig",
      canceled: "Storniert",
      unpaid: "Unbezahlt",
      paused: "Pausiert",
      canceling: "Wird storniert",
    },
    billing: {
      monthly: "Monatlich",
      yearly: "Jährlich",
    },
    cancellation: {
      tooExpensive: "Zu teuer",
      missingFeatures: "Fehlende Funktionen",
      switchingService: "Wechsel zu anderem Dienst",
      unused: "Zu wenig genutzt",
      customerService: "Kundenservice",
      tooComplex: "Zu kompliziert",
      lowQuality: "Qualität reicht nicht",
      technicalIssues: "Technische Probleme",
      badExperience: "Schlechte Erfahrung",
      other: "Anderes",
    },
    cancellationTrigger: {
      customerRequest: "Kundenwunsch",
      paymentFailed: "Zahlung fehlgeschlagen",
      paymentDisputed: "Zahlung angefochten",
      retentionPolicy: "Automatische Kündigung",
      issuerAlertRefund: "Erstattet nach Streitfall-Warnung der Kartenbank",
      protectiveRefund: "Schutzerstattung (Kartenbetrugsschutz)",
    },
    cancellationSource: {
      provider: "Zahlungsanbieter",
      inApp: "In der App",
      admin: "Admin",
      system: "System",
    },
    paymentProvider: {
      nowpayments: "NowPayments",
      stripe: "Stripe",
      whop: "Whop",
    },
  },

  // Buy / pricing page translations
  quickCheckout: {
    pack: {
      title: "{{credits}} Credits",
      note: "Einmal aufladen. Verfallen nie.",
      aria: "{{credits}} Credits für {{price}} kaufen, einmalig",
    },
    plan: {
      title: "{{credits}} Credits / Monat",
      note: "{{plan}}. Jederzeit kündbar.",
      perMonth: "/Monat",
      aria: "{{plan}} starten: {{credits}} Credits jeden Monat für {{price}}",
    },
    upgrade: {
      title: "Upgrade auf {{plan}}",
      note: "{{credits}} Credits / Monat",
      aria: "Upgrade auf {{plan}}: {{credits}} Credits jeden Monat für {{price}}",
      confirm:
        "Du zahlst jetzt die Differenz für den Rest dieses Zeitraums. Die zusätzlichen Credits sind sofort da.",
      confirmButton: "Jetzt upgraden",
      cancel: "Abbrechen",
      working: "Upgrade läuft...",
    },
    opening: "Checkout wird geöffnet...",
    secure: "Karte oder Krypto.",
    secureCard: "Zahlung per Karte, in Sekunden erledigt.",
    allPlans: "Alle Abos und Krypto",
    moreOptions: "Krypto und weitere Optionen",
    error: "Checkout ließ sich nicht öffnen. Bitte erneut versuchen.",
  },
  tiers: {
    timing: {
      cancelBeforeInterval:
        "Storniere zuerst die geplante Änderung bei deinem aktuellen Abo. Danach kannst du den Abrechnungszeitraum ändern.",
      nextAfterCheckout:
        "Wenn du heute zahlst, wird dein Abo voraussichtlich am {{date}} für {{price}} verlängert. Die endgültigen Konditionen siehst du beim Bezahlen.",
      replacesSchedule:
        "Sobald du zur Kasse gehst, wird die bisherige geplante Änderung storniert.",
      checking: "Preis für die Verlängerung wird geprüft…",
      laterUpgrade: "Am {{date}} upgraden",
      heading: "Wann möchtest du dein Abo wechseln?",
      downgradeHeading:
        "Dein neues Abo beginnt, wenn der bezahlte Zeitraum endet.",
      now: "Jetzt upgraden",
      nowTitle: "Jetzt: {{price}} heute",
      nowBody:
        "Dein neuer Abrechnungszeitraum beginnt heute mit {{credits}} Credits im Monat. Die restlichen Tage deines aktuellen Abos verfallen. Deine bisherigen Credits behalten ihr Ablaufdatum.",
      later: "Am {{date}} wechseln",
      laterTitle: "Am {{date}}: heute nichts",
      laterBody:
        "Am {{date}} zahlst du {{price}} und erhältst {{credits}} Credits im Monat. Bis dahin behältst du dein aktuelles Abo und deine Credits.",
      planned: "Wechsel zu {{plan}} am {{date}} für\u00a0{{price}}",
      nowInstead: "Stattdessen jetzt upgraden",
      cancel: "Wechsel zurücknehmen",
      canceled: "Der Wechsel ist zurückgenommen. Dein Abo bleibt, wie es ist.",
      unavailable:
        "Das hat gerade nicht geklappt. Es hat sich nichts geändert. Versuch es gleich noch mal.",
      notPossible:
        "Dieses Abo kann nicht von selbst wechseln. So geht es: Du kündigst und behältst es bis zum letzten bezahlten Tag. Danach wählst du hier das neue. Bis dahin zahlst du nichts.",
      cancelFailed:
        "Das hat gerade nicht geklappt. Der Wechsel ist weiter geplant. Versuch es gleich noch mal.",
      keepCurrent: "Aktuelles Abo behalten",
    },
    faq: {
      heading: "Fragen vor dem Kauf",
      credit: {
        question: "Was ist ein Credit wert?",
        answer:
          "Ein Credit kostet {{unitPrice}}. Eine kurze Frage an ein leichtes Modell braucht weniger als einen Credit, eine Antwort im langen Chat mit einem Spitzenmodell ein Vielfaches.",
      },
      unused: {
        question: "Was passiert mit ungenutzten Credits?",
        answer:
          "Abo-Credits gelten für deinen Abrechnungsmonat und werden bei der Verlängerung neu aufgefüllt. Credit-Pakete verfallen nie.",
      },
      cancel: {
        question: "Kann ich kündigen?",
        answer:
          "Ja, jederzeit, direkt hier. Abo und Credits bleiben dir bis zum Ende des bezahlten Zeitraums.",
      },
      free: {
        question: "Was bleibt kostenlos?",
        answer:
          "Ohne Konto sind bis zu {{freeCreditsGuest}} Gratis-Credits im Monat möglich. Mit einem bestätigten Konto sind bis zu {{freeCreditsSignedIn}} Gratis-Credits im Monat möglich, mit Newsletter-Bonus bis zu {{freeCreditsMax}}.",
      },
      api: {
        question: "Kann ich mit einem Abo die API nutzen?",
        answer:
          "Ja. Mit jedem Abo und jedem Credit-Paket erstellst du API-Schlüssel für Clients, die mit OpenAI oder Anthropic kompatibel sind. Gratis-Credits reichen dafür nicht.",
      },
      pay: {
        question: "Wie kann ich bezahlen?",
        answer: "Mit Karte über Whop oder mit Krypto über NOWPayments.",
      },
      more: "Mehr Antworten im Hilfe-Center",
    },
    heading: "Wähl dein Abo",
    subheading:
      "Jeden Monat frische Credits für alle {{modelCount}} Modelle. Jederzeit kündbar.",
    changeHeading: "Abo wechseln",
    changeSubheading: "Du hast {{plan}}: {{credits}} Credits im Monat.",
    recommended: "Empfohlen",
    current: "Dein Abo",
    perMonth: "/ Monat",
    perYear: "/ Jahr",
    creditsPerMonth: "Credits / Monat",
    picked: "{{plan}}: {{credits}} Credits jeden Monat",
    pickedNote:
      "Alle {{modelCount}} Modelle. Credits jeden Monat neu. Jederzeit kündbar.",
    cta: {
      start: "{{plan}} starten",
      upgrade: "Upgrade auf {{plan}}",
      downgrade: "Zur Verlängerung auf {{plan}} wechseln",
      intervalYearly: "Zu {{plan}} jährlich wechseln",
      intervalMonthly: "Zu {{plan}} monatlich wechseln",
      current: "Dein aktuelles Abo",
    },
    signInHint: "Leg ein Gratis-Konto an, um ein Abo zu starten.",
    cryptoHint:
      "Mit Krypto zahlen? Plus, Pro und Ultra monatlich oder jährlich, Starter jährlich.",
    confirm: {
      upgradeTitle: "Upgrade auf {{plan}}?",
      upgradeBody:
        "Du zahlst jetzt die Differenz für den Rest dieses Zeitraums, die zusätzlichen Credits sind sofort da. Ab der nächsten Verlängerung: {{price}} im Monat für {{credits}} Credits.",
      upgradeButton: "Zahlen und upgraden",
      downgradeTo: "Zu {{plan}} wechseln",
      downgradeAt: "Am {{date}} wechseln",
      downgradeAtBody:
        "Bis zum {{date}} behältst du dein aktuelles Abo und deine Credits. Heute wird nichts abgebucht. Ab diesem Datum zahlst du {{price}} {{period}} und erhältst monatlich {{credits}} statt {{previousCredits}} Credits. Deine Funktionen bleiben verfügbar.",
      downgradeTitle: "Zu {{plan}} wechseln?",
      downgradeBody:
        "Gilt ab deiner nächsten Verlängerung am {{date}}. Bis dahin behältst du dein Abo und deine Credits. Danach: {{price}} im Monat für {{credits}} Credits.",
      downgradeButton: "Zur Verlängerung wechseln",
      intervalTitle: "Abrechnung ändern?",
      intervalBody:
        "Dein Abrechnungszeitraum startet heute neu, Stripe verrechnet die Differenz anteilig. Neues Abo: {{plan}}, {{price}}{{period}}, {{credits}} Credits im Monat.",
      intervalButton: "Abrechnung wechseln",
      checkoutNowBody:
        "Du zahlst {{price}} {{period}} beim Checkout mit Karte. {{plan}} startet heute mit {{credits}} Credits im Monat. Deine vorhandenen Credits behalten ihr Ablaufdatum und dein bisheriges Abo verlängert sich nicht mehr.",
      checkoutLaterBody:
        "Du zahlst heute {{price}} {{period}} beim Checkout mit Karte. {{plan}} startet am {{date}}, wenn dein bezahlter Zeitraum endet. Bis dahin behältst du dein aktuelles Abo und deine Credits.",
      checkoutButton: "Weiter zum Checkout",
      cancel: "Jetzt nicht",
      working: "Wird gewechselt...",
    },
    packsLocked: {
      title: "Credit-Pakete: {{price}} für {{credits}} Credits",
      body: "Pakete laden ein aktives Abo auf. Erst Abo starten, dann jederzeit nachladen. Sie verfallen nie.",
    },
    topUp: {
      heading: "Aufladen",
      subheading:
        "Vor der Verlängerung knapp? Pakete kommen auf dein Abo obendrauf und verfallen nie.",
    },
  },
  buy: {
    provider: {
      cryptoAmountTooLow:
        "Der Betrag liegt unter dem Krypto-Minimum. Wähle jährliche Zahlung oder ein größeres Abo.",
    },
    login: "Anmelden",
    signup: "Kostenlos registrieren",
  },

  // Page metadata
  meta: {
    subscription: {
      title: "Abo",
      description: "Abo und Abrechnung verwalten",
    },
    buyCredits: {
      title: "Credits kaufen",
      description: "Zusätzliche Credits für dein Konto kaufen",
    },
    history: {
      title: "Abrechnungshistorie",
      description: "Deine Abrechnungen und Transaktionen ansehen",
    },
    overview: {
      title: "Abo-Übersicht",
      description: "Status und Details deines Abos ansehen",
    },
  },
};
