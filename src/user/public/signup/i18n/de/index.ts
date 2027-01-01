import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  bounceSync: {
    action:
      "Prüfe die Ablehnungen vor einem erneuten Versand. Hebe eine Sperre des Absendernetzes zuerst auf.",
    openInbox: "Plattform-Posteingang öffnen",
    alertSubject: "{{provider}} weist E-Mails ab",
    alertBody:
      "{{provider}} hat in dieser Gruppe E-Mails an {{count}} verschiedene Adressen abgewiesen. SMTP-Grund: {{reason}}.",
    alertBlocklisted:
      "{{code}} (Absender-IP oder Netzwerk auf einer Sperrliste)",
    alertPolicy: "{{code}} (Richtlinie des Empfängerdienstes)",
    title: "Unzustellbare Bestätigungsmails erfassen",
    description:
      "Das Systempostfach auf unzustellbare Bestätigungsmails prüfen.",
    marked: "Aktualisierte Registrierungen",
    result: "Aktualisierte Registrierungen: {{count}}",
    productionOnly: "Der Abgleich läuft nur im Produktivsystem.",
    mailboxUnavailable:
      "Das Systempostfach konnte nicht auf unzustellbare Bestätigungsmails geprüft werden.",
  },
  events: {
    started: "Registrierung begonnen",
    emailSent: "Bestätigungsmail gesendet",
    sendFailed: "Bestätigungsmail fehlgeschlagen",
    bounced: "Bestätigungsmail unzustellbar",
    expired: "Bestätigung abgelaufen",
    confirmed: "E-Mail bestätigt",
    reminderSent: "Erinnerung gesendet",
  },
  reminder: {
    subject:
      "Bestätige dein Konto und sichere dir deine monatlichen Gratis-Credits",
    hint: "Du hast dich bereits bei {{appName}} registriert. Jetzt fehlt nur noch die Bestätigung deiner E-Mail-Adresse. Dein kostenloses Konto bringt dir jeden Monat {{credits}} Gratis-Credits, ohne Kreditkarte und ohne Abo.",
    button: "Kostenloses Konto aktivieren",
    ignore:
      "Du hast keine Registrierung angefordert? Dann kannst du diese E-Mail ignorieren. Ohne deine Bestätigung wird kein Konto aktiviert.",
    validity:
      "Der Code und der Link sind {{hours}} Stunden gültig. Die Daten aus unserer ersten E-Mail gelten nicht mehr.",
  },
  confirmation: {
    linkSent:
      "Die neue Bestätigungsmail ist unterwegs. Öffne den Link darin, um dich anzumelden.",
    bouncedTitle: "Die Bestätigungsmail kam nicht an",
    changeAddress: "E-Mail-Adresse ändern",
    description:
      "Schließe die Registrierung mit dem Code oder Link aus deiner E-Mail ab.",
    title: "Schau in dein Postfach",
    sent: "Gib den Code ein, den wir an {{email}} geschickt haben. Er gilt 30 Minuten.",
    code: "6-stelliger Code",
    confirm: "Bestätigen und anmelden",
    change: "Falsche Adresse? Jetzt ändern",
    resend: "Code erneut senden",
    countdown: "Neuer Code in {{seconds}} s",
    microsoftDelay:
      "Outlook und Hotmail stellen unsere Mails gerade verspätet zu. Dein Code kann dauern. Schau im Spam-Ordner nach oder nimm eine andere Adresse. Ein neuer Code macht den alten ungültig.",
    save: "An diese Adresse senden",
    cancel: "Abbrechen",
    email: "E-Mail-Adresse",
    hint: "Um deine Registrierung abzuschließen, bestätige bitte deine E-Mail-Adresse. Gib den Code unten auf der Registrierungsseite ein oder nutze den Button.",
    codeLabel: "Dein Bestätigungscode:",
    validity: "Der Code und der Link sind {{minutes}} Minuten gültig.",
    ignore:
      "Du hast keine Registrierung angefordert? Dann kannst du diese E-Mail ignorieren.",
    greeting: "Hallo {{name}},",
    greetingPlain: "Hallo,",
    bounce:
      "Die Bestätigungsmail an {{email}} kam zurück. Korrigiere deine Adresse, um einen neuen Code zu erhalten.",
    invalid:
      "Code oder Link ist ungültig oder abgelaufen. Fordere einen neuen Code an.",
    heldTitle: "Deine Angaben sind gespeichert",
    held: "Gerade kommen sehr viele Anmeldungen auf einmal, deshalb können wir deinen Code noch nicht schicken. In etwa {{minutes}} Min. kannst du ihn hier anfordern, ohne etwas neu einzugeben.",
    heldReady: "Wir können deinen Code jetzt an {{email}} schicken.",
    sendCode: "Code schicken",
    cooldown:
      "Zu viele Anfragen. Warte bitte, bevor du einen neuen Code anforderst.",
    mailServiceFull:
      "An Adressen bei {{domain}} können wir gerade keine weiteren Codes schicken. Nimm eine Adresse von Gmail oder Outlook oder versuche es in einer Stunde noch einmal.",
    domain: "Diese Domain kann keine E-Mails empfangen. Prüfe die Adresse.",
    bouncePolicy:
      "Dein E-Mail-Dienst hat unsere Nachricht abgewiesen. Versuche es mit einer anderen Adresse.",
    bounceMailboxMissing:
      "Laut deinem E-Mail-Anbieter gibt es {{email}} nicht. Prüfe die Schreibweise oder verwende eine andere Adresse.",
    bounceMailboxFull:
      "Das Postfach für {{email}} ist voll. Verwende eine andere Adresse, um einen neuen Code zu erhalten.",
    sendFailed:
      "Wir konnten die E-Mail an {{email}} nicht senden. Prüfe die Adresse oder versuche es erneut.",
    doneDeferred:
      "Du bist angemeldet. Du kannst deine E-Mail-Adresse später bestätigen.",
    done: "E-Mail bestätigt. Du bist angemeldet.",
    newsletter: "Damit bestätigst du auch deine Anmeldung zum Newsletter.",
    link: "E-Mail-Adresse bestätigen",
    pendingId: "Registrierungskennung",
    token: "Token aus dem Bestätigungslink",
    callback: "Rücksprungpfad",
    suggestion: "Meintest du {{email}}?",
    expired:
      "Diese Registrierung ist abgelaufen. Starte sie erneut, um einen neuen Code zu erhalten.",
    retry: "Registrierung neu starten",
    subject: "{{code}} ist dein {{appName}}-Code",
    wrongCode:
      "Falscher Code. Nimm den Code aus der neuesten E-Mail und versuch es noch einmal.",
    staleLink:
      "Dieser Link stammt aus einer älteren E-Mail. Öffne die neueste oder gib ihren Code ein.",
    alreadyConfirmed:
      "Diese E-Mail-Adresse ist bereits bestätigt. Melde dich an, um weiterzumachen.",
    login: "Anmelden",
  },
  category: "Benutzer",

  _components: {
    passwordStrength: {
      label: "Passwortstärke",
      weak: "Schwach",
      fair: "Ausreichend",
      good: "Gut",
      strong: "Stark",
      requirement: {
        minLength: {
          icon: "✗",
          text: "Mindestens 8 Zeichen",
        },
        uppercase: {
          icon: "✗",
          text: "Mindestens ein Großbuchstabe",
        },
        lowercase: {
          icon: "✗",
          text: "Mindestens ein Kleinbuchstabe",
        },
        number: {
          icon: "✗",
          text: "Mindestens eine Zahl",
        },
        special: {
          icon: "!",
          text: "Sonderzeichen (optional, verbessert Stärke)",
        },
      },
    },
    post: {
      title: "Titel",
      description: "Endpunkt-Beschreibung",
      form: {
        title: "Konfiguration",
        description: "Parameter konfigurieren",
      },
      response: {
        title: "Antwort",
        description: "Antwortdaten",
      },
      errors: {
        unauthorized: {
          title: "Nicht autorisiert",
          description: "Authentifizierung erforderlich",
        },
        validation: {
          title: "Validierungsfehler",
          description: "Ungültige Anfrageparameter",
        },
        server: {
          title: "Serverfehler",
          description: "Interner Serverfehler",
        },
        unknown: {
          title: "Unbekannter Fehler",
          description: "Ein unbekannter Fehler ist aufgetreten",
        },
        network: {
          title: "Netzwerkfehler",
          description: "Netzwerkfehler aufgetreten",
        },
        forbidden: {
          title: "Verboten",
          description: "Zugriff verboten",
        },
        notFound: {
          title: "Nicht gefunden",
          description: "Ressource nicht gefunden",
        },
        conflict: {
          title: "Konflikt",
          description: "Datenkonflikt aufgetreten",
        },
      },
      success: {
        title: "Erfolg",
        description: "Vorgang erfolgreich abgeschlossen",
      },
    },
  },
  title: "Benutzerregistrierung",
  titleShort: "Registrieren",
  description: "Endpunkt zur Benutzerregistrierung",
  tag: "Authentifizierung",
  actions: {
    submit: "Bestätigungscode senden",
    submitting: "Code wird gesendet…",
  },
  fields: {
    privateName: {
      label: "Privater Name",
      description: "So spricht dich die KI an. Sieht sonst niemand.",
      placeholder: "z. B. Alex",
      validation: {
        required: "Privater Name ist erforderlich",
        minLength: "Name muss mindestens 2 Zeichen lang sein",
        maxLength: "Name darf nicht länger als 100 Zeichen sein",
      },
    },
    publicName: {
      label: "Öffentlicher Name",
      description: "Sichtbar in geteilten Chats und Foren.",
      placeholder: "z. B. alex_baut",
      validation: {
        required: "Anzeigename ist erforderlich",
        minLength: "Anzeigename muss mindestens 2 Zeichen lang sein",
        maxLength: "Anzeigename darf nicht länger als 100 Zeichen sein",
      },
    },
    email: {
      label: "E-Mail",
      description: "Nur für den Login. Wird nie geteilt.",
      placeholder: "du@beispiel.de",
      help: "Dies wird deine Login-E-Mail und primäre Kontaktmethode sein",
      validation: {
        required: "E-Mail ist erforderlich",
        invalid: "Bitte gib eine gültige E-Mail-Adresse ein",
      },
    },
    password: {
      label: "Passwort",
      description:
        "Mindestens 8 Zeichen mit Groß-, Kleinbuchstaben und Zahl. Gut aufbewahren: Ende-zu-Ende-Verschlüsselung kommt, ein Reset löscht dann deinen Verlauf.",
      placeholder: "Passwort festlegen",
      validation: {
        required: "Passwort ist erforderlich",
        minLength: "Passwort muss mindestens 8 Zeichen lang sein",
        complexity:
          "Passwort muss Großbuchstaben, Kleinbuchstaben und eine Zahl enthalten",
      },
    },
    confirmPassword: {
      label: "Passwort bestätigen",
      validation: {
        required: "Bitte bestätige dein Passwort",
        minLength: "Passwort muss mindestens 8 Zeichen lang sein",
        mismatch: "Passwörter stimmen nicht überein",
      },
    },

    acceptTerms: {
      label:
        "Ich akzeptiere die Nutzungsbedingungen und bin mindestens 13 Jahre alt.",
      description:
        "Ich akzeptiere die Nutzungsbedingungen und bin mindestens 13 Jahre alt.",
      termsLink: "Nutzungsbedingungen",
      conditionsLink: "Datenschutzerklärung",
      descriptionPrefix: "Lies die",
      descriptionAnd: "und die",
      descriptionSuffix: ".",
      validation: {
        required:
          "Du musst die Nutzungsbedingungen akzeptieren und bestätigen, dass du mindestens 13 Jahre alt bist.",
      },
    },
    subscribeToNewsletter: {
      label: "Newsletter abonnieren und Bonus prüfen",
      description:
        "Wer den Newsletter abonniert und die Voraussetzungen erfüllt, kann monatlich {{credits}} zusätzliche Credits erhalten. Bestätige deine E-Mail-Adresse, um die Anmeldung abzuschließen.",
      checkboxLabel: "Newsletter abonnieren und Bonus prüfen",
      hint: "Alle paar Wochen neue Modelle und Produktnews. Jederzeit abbestellbar.",
      tooltip:
        "Wer den Newsletter abonniert und die Voraussetzungen erfüllt, kann monatlich {{credits}} zusätzliche Credits erhalten. Bestätige deine E-Mail-Adresse, um die Anmeldung abzuschließen.",
    },

    referralCode: {
      label: "Empfehlungscode (optional)",
      description: "Code von Freunden? Sie verdienen mit, wenn du abonnierst.",
      placeholder: "Code eingeben",
      labelPrefilled: "Empfehlungscode",
      subscriptionBonus: "+{{credits}} Bonus-Credits mit deinem ersten Abo.",
      descriptionPrefilled:
        "Dein Freund wird belohnt, wenn du ein Konto erstellst.",
      validation: {
        invalid:
          "Diesen Empfehlungscode gibt es nicht oder er ist nicht mehr aktiv. Korrigiere ihn oder leere das Feld.",
      },
    },
    supportedSkillId: {
      label: "Creator unterstützen",
      description:
        "Deine Registrierung bringt dem Ersteller dieses Skills +{{skillBonus}} auf deine Abonnements.",
      selectorTitle: "Creator unterstützen",
      selectorDescription:
        "Du hast Skills von unabhängigen Creators in deine Favoriten aufgenommen. Wähle einen, den du unterstützen willst: Er bekommt +{{skillBonus}} aus deinen Abonnements. Du kannst das jederzeit ändern.",
      selectorNone: "Keinen (überspringen)",
    },
    localFavorites: {
      label: "Lokale Favoriten",
    },
  },
  form: {
    title: "Konto erstellen",
    description: "Jedes Modell. Deine Regeln. Kostenlos starten.",
    privacy:
      "E-Mail nur für den Login. Keine Telefonnummer, keine Karte, keine Tracker von Drittanbietern.",
  },
  footer: {
    alreadyHaveAccount: "Schon ein Konto? Anmelden",
  },

  errors: {
    title: "Anmeldefehler",
    validation: {
      title: "Validierungsfehler",
      description: "Prüf deine Eingaben und versuch es noch mal",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Authentifizierung erforderlich",
    },
    server: {
      title: "Serverfehler",
      description: "Ein interner Serverfehler ist aufgetreten",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten",
    },
    conflict: {
      title: "Kontokonflikt",
      description: "Ein Konto mit dieser E-Mail existiert bereits",
      detail:
        "Für diese E-Mail-Adresse gibt es schon ein Konto. Melde dich einfach an.",
    },
    disposableEmail: {
      title: "Dauerhafte E-Mail erforderlich",
      detail:
        "Wegwerf-Postfächer gehen nicht. Nutz eine E-Mail-Adresse, die bleibt.",
    },
    userNotFound: "Kein Konto für {{email}} gefunden",
    forbidden: {
      title: "Zugriff verweigert",
      description: "Zugriff verweigert",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Netzwerkfehler aufgetreten",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Ressource nicht gefunden",
    },
    unsaved: {
      title: "Nicht gespeicherte Änderungen",
      description: "Du hast nicht gespeicherte Änderungen",
    },
    autoLoginFailed:
      "Konto erstellt, aber die automatische Anmeldung ist fehlgeschlagen. Melde dich mit deinem neuen Passwort an.",
    internal: {
      title: "Registrierung für {{email}} fehlgeschlagen: {{error}}",
      description: "Ein interner Fehler ist aufgetreten",
    },
  },
  emailCheck: {
    title: "E-Mail-Verfügbarkeitsprüfung",
    description: "Prüft, ob die E-Mail für die Registrierung frei ist",
    tag: "E-Mail-Prüfung",
    fields: {
      email: {
        label: "E-Mail-Adresse",
        description: "Zu prüfende E-Mail",
        placeholder: "E-Mail-Adresse eingeben",
        validation: {
          invalid: "Ungültiges E-Mail-Format",
        },
      },
    },
    response: {
      title: "E-Mail-Prüfungsantwort",
      description: "Ergebnis der E-Mail-Verfügbarkeitsprüfung",
      available: "E-Mail verfügbar",
      message: "Verfügbarkeitsnachricht",
    },
    errors: {
      validation: {
        title: "Ungültige E-Mail",
        description: "Gib eine gültige E-Mail-Adresse ein",
      },
      internal: {
        title: "Prüfung von {{email}} fehlgeschlagen: {{error}}",
        description: "Fehler bei der Überprüfung der E-Mail-Verfügbarkeit",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "E-Mail bereits vergeben",
        description: "Diese E-Mail ist bereits registriert",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Du hast keine Berechtigung, diese E-Mail zu prüfen",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler beim Prüfen der E-Mail",
      },
      notFound: {
        title: "Service nicht gefunden",
        description: "E-Mail-Prüfungsservice ist nicht verfügbar",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich zum Prüfen der E-Mail",
      },
      unsaved: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
    },
    success: {
      title: "E-Mail-Prüfung abgeschlossen",
      description: "E-Mail-Verfügbarkeit erfolgreich geprüft",
    },
  },
  post: {
    title: "Registrierung",
    description: "Registrierungs-Endpunkt",
    form: {
      title: "Registrierungskonfiguration",
      description: "Registrierungsparameter konfigurieren",
    },
    response: {
      title: "Antwort",
      description: "Registrierungsantwortdaten",
      success: "Registrierung erfolgreich",
      message: "Statusnachricht",
      userId: "Benutzer-ID",
      nextSteps: "Nächste Schritte",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verboten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt aufgetreten",
      },
      unsaved: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Erfolg",
      description: "Vorgang erfolgreich abgeschlossen",
      processing: "Registrierung wird erfolgreich verarbeitet",
    },
  },
  response: {
    title: "Antwort",
    description: "Registrierungsantwortdaten",
    success: "Registrierung erfolgreich",
    message: "Statusnachricht",
    user: {
      id: "Benutzer-ID",
      email: "E-Mail-Adresse",
      firstName: "Vorname",
      lastName: "Nachname",
      privateName: "Privater Name",
      publicName: "Öffentlicher Name",
      imageUrl: "Profilbild-URL",
      verificationRequired: "Verifizierung erforderlich",
    },
    verificationInfo: {
      title: "E-Mail-Verifizierung",
      description: "Details zum E-Mail-Verifizierungsprozess",
      emailSent: "E-Mail gesendet",
      expiresAt: "Verifizierung läuft ab am",
      checkSpamFolder: "Spam-Ordner prüfen",
    },
    nextSteps: "Nächste Schritte",
  },
  success: {
    title: "Schau in dein Postfach",
    description: "Gib den Code aus deiner Bestätigungsmail ein.",
  },
  email: {
    subject:
      "Dein kostenloses {{appName}}-Konto ist aktiv. Frag die KI, die nicht abblockt.",
    previewText:
      "Hallo {{privateName}}, dein Konto ist startklar. Unzensierte Modelle, Open Source sowie Claude, GPT, Gemini und DeepSeek ({{modelCount}} insgesamt). Gratis, ohne Karte.",
    headline: "Dein kostenloses Konto ist aktiv. Keine Moralpredigten.",
    greeting: "Hallo {{privateName}},",
    intro:
      "Unbequeme Fragen, kontroverse Meinungen, Tabuthemen, die man öffentlich nicht ausspricht: Bei {{appName}} entscheidest du, worüber du sprichst. Wähle zwischen unzensierten Modellen, Open Source sowie Claude, GPT, Gemini und DeepSeek in einem Konto.",
    models: {
      title: "{{modelCount}} KI-Modelle aus drei Kategorien",
      selection: "Eine Auswahl der verfügbaren Modelle:",
      uncensoredDesc:
        "Modelle, die heikle Fragen beantworten, statt auszuweichen.",
      openDesc: "Modelle mit öffentlich verfügbaren Modellgewichten.",
      mainstreamDesc: "Modelle bekannter Anbieter.",
      mainstream: "Mainstream",
      open: "Open Source",
      uncensored: "Unzensiert",
    },
    free: {
      title: "Das bietet dir dein kostenloses Konto:",
      credits:
        "Mit einem bestätigten Konto sind bis zu {{freeCreditsSignedIn}} Gratis-Credits im Monat möglich, mit Newsletter-Bonus bis zu {{freeCreditsMax}}.",
      allModels: "Zugriff auf alle {{modelCount}} KI-Modelle",
      uncensored:
        "Unzensierte KI-Modelle für kritische Diskussionen, kontroverse Fragen und Tabuthemen",
      chatModes: "Vier Chat-Modi: Privat, Inkognito, Geteilt und Öffentlich",
      noCard: "Keine Kreditkarte für die kostenlose Nutzung nötig",
    },
    newsletter: {
      joinedWithBonus:
        "Du bist für den Newsletter angemeldet und erhältst {{newsletterBonus}} zusätzliche Credits im Monat, solange du ihn abonnierst.",
      joined:
        "Du bist für den Newsletter angemeldet, wie bei der Registrierung gewählt.",
      leave: "Abmelden",
    },
    verify: {
      note: "Öffne den Link aus unserer E-Mail und prüfe danach dein Guthaben.",
      cta: "E-Mail bestätigen",
    },
    ctaButton: "Jetzt chatten",
    upgrade: {
      title: "Mehr Credits für deine KI-Nutzung",
      desc: "Abos starten bei {{subscriptionPrice}} im Monat für {{subscriptionCredits}} Credits. Als Abonnent kannst du Credit-Pakete dazukaufen, die nie verfallen.",
      cta: "Abos ansehen",
    },
    signoff: "Viel Spaß beim Chatten,\nDas {{appName}} Team",
    psTitle: "Deine Gespräche im Inkognito-Modus",
    ps: "Im Inkognito-Modus bleiben deine Gespräche nur auf deinem Gerät. Wir speichern sie nicht auf unseren Servern (generierte Medien speichern wir aus technischen Gründen vorübergehend). Zum Beantworten gehen deine Nachrichten trotzdem an das gewählte KI-Modell und dessen Anbieter.",
  },
  emailTemplates: {
    welcome: {
      name: "Willkommens-E-Mail nach Registrierung",
      description:
        "Willkommens-E-Mail, die nach erfolgreicher Registrierung an Benutzer gesendet wird",
      category: "Authentifizierung",
      preview: {
        privateName: {
          label: "Privater Name",
          description: "Der private Name des Benutzers",
        },
        userId: {
          label: "Benutzer-ID",
          description: "Die eindeutige Kennung des Benutzers",
        },
        leadId: {
          label: "Lead-ID",
          description: "Die Lead-Kennung des Benutzers",
        },
      },
    },
  },
};
