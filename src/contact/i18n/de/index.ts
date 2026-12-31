import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Anhänge",
    description:
      "Gib in Tools Dateipfade oder Verweise auf gespeicherte Dateien an (@path).",
  },
  title: "Mit einem Menschen sprechen",
  titleShort: "Kontakt",
  description:
    "Etwas funktioniert nicht oder du möchtest mit einem Menschen sprechen? Schreib unserem Support-Team.",
  category: "System",
  summary: "Kontaktformular-Einreichungen mit Lead-Tracking verarbeiten",
  tags: {
    contactForm: "Kontaktformular",
    contactUs: "Schreib uns",
    contactSubmission: "Kontakt-Einreichung",
    helpSupport: "Hilfe & Support",
  },

  form: {
    label: "Kontakt aufnehmen",
    description: "Schick unserem Support-Team eine Nachricht.",
    fields: {
      name: {
        label: "Dein Name",
        description:
          "Name der Person, die den Support anschreibt. Mindestens 2 Zeichen.",
        placeholder: "Max Mustermann",
      },
      email: {
        label: "E-Mail-Adresse (optional)",
        description:
          "Wenn du eine Antwort möchtest, gib deine E-Mail-Adresse an. Sonst können wir dir nicht antworten.",
        placeholder: "max.mustermann@beispiel.de",
      },
      company: {
        label: "Unternehmen",
        description: "Dein Firmenname (optional)",
        placeholder: "Musterfirma GmbH",
      },
      subject: {
        label: "Betreff",
        description:
          "Wähle das Thema, das am besten passt. Die Details gehören in die Nachricht.",
        placeholder: "Thema wählen",
      },
      message: {
        label: "Nachricht",
        description:
          "Was unser Support wissen soll: was passiert ist und was du brauchst. Mindestens 10 Zeichen.",
        placeholder: "Was brauchst du? Ein paar Sätze reichen.",
      },
      priority: {
        label: "Priorität",
        description: "Wie dringend ist es?",
        placeholder: "Prioritätsstufe auswählen",
      },
      leadId: {
        label: "Lead-ID",
        description: "Interne Lead-Tracking-ID (automatisch ausgefüllt)",
        placeholder: "lead_123",
      },
      threadId: {
        label: "Thread",
        description: "Chat-Thread, der dieser Anfrage beiliegt (optional)",
      },
      threadRootFolderId: {
        label: "Thread-Ordner",
        description: "Stammordner des angehängten Threads",
      },
      threadExport: {
        label: "Thread-Export",
        description:
          "Export eines Inkognito-Threads, hochgeladen von dem Browser, in dem er liegt",
      },
      shareThread: {
        label: "Diesen Thread mit dem Support teilen",
        description:
          "Häng den ganzen Chat an, damit wir genau sehen, was du gesehen hast.",
      },
    },
    submitButton: {
      label: "Nachricht senden",
      loadingText: "Wird gesendet...",
    },
  },

  subject: {
    helpSupport: "Hilfe & Support",
    generalInquiry: "Allgemeine Anfrage",
    technicalSupport: "Technischer Support",
    accountQuestion: "Kontofrage",
    billingQuestion: "Abrechnungsfrage",
    salesInquiry: "Vertriebsanfrage",
    featureRequest: "Feature-Anfrage",
    bugReport: "Fehlerbericht",
    feedback: "Feedback",
    complaint: "Beschwerde",
    partnership: "Partnerschaft",
    investment: "Investment",
    other: "Sonstiges",
  },

  priority: {
    low: "Niedrig",
    medium: "Mittel",
    high: "Hoch",
    urgent: "Dringend",
  },

  status: {
    new: "Offen",
    inProgress: "In Bearbeitung",
    waitingForUser: "Wartet auf Kunden",
    resolved: "Gelöst",
    closed: "Geschlossen",
  },

  response: {
    successTicket:
      "Der Support hat deine Nachricht als Ticket {{ticketRef}} erhalten. Antworten findest du auf deiner Support-Seite und per E-Mail.",
    label: "Kontakt-Einreichung Antwort",
    description: "Stand deiner Anfrage",
    success: "Deine Nachricht ist bei unserem Support-Team angekommen.",
    messageId: "Nachrichten-ID zur Verfolgung",
    status: "Aktueller Status des Kontakts",
  },

  examples: {
    requests: {
      general: {
        title: "Allgemeine Kontaktanfrage",
        description: "Beispiel einer allgemeinen Kontaktformular-Einreichung",
      },
    },
    responses: {
      success: {
        title: "Erfolgreiche Einreichung",
        description: "Beispiel einer erfolgreichen Kontaktformular-Antwort",
      },
    },
  },

  errors: {
    intakeRateLimited:
      "Zu viele Kontaktanfragen. Versuche es in {{seconds}} Sekunden erneut.",
    createFailed: {
      title: "Kontakteinreichung fehlgeschlagen",
      description:
        "Wir können deine Anfrage gerade nicht verarbeiten. Versuch es später noch einmal.",
    },
    repositoryCreateFailed:
      "Kontaktanfrage konnte nicht erstellt werden: {{error}}",
    repositoryCreateFailedForEmail:
      "Kontaktanfrage für {{email}} konnte nicht erstellt werden",
    repositoryCreateFailedWithDetails:
      "Kontaktanfrage konnte nicht erstellt werden: {{error}}. {{details}}",
    repositoryCreateDetails:
      "Wir können deine Anfrage gerade nicht verarbeiten. Versuch es später noch einmal.",
    noContactReturned:
      "Nach der Erstellung wurde kein Kontaktdatensatz zurückgegeben",
    validation: {
      messageEmpty: "Gib eine Nachricht ein, bevor du sie abschickst.",
      title: "Validierungsfehler",
      description: "Prüfe deine Eingabe und versuch es noch einmal",
      nameMinLength: "Der Name muss mindestens 2 Zeichen lang sein",
      emailInvalid: "Gib eine gültige E-Mail-Adresse ein",
      emailRequired:
        "Gib eine E-Mail-Adresse an, damit wir dir antworten können",
      subjectRequired: "Betreff ist erforderlich",
      messageMinLength: "Die Nachricht muss mindestens 10 Zeichen lang sein",
      priorityInvalid: "Wähle eine gültige Priorität",
      statusInvalid: "Ungültiger Statuswert",
    },
    network: {
      title: "Netzwerkfehler",
      description:
        "Deine Anfrage konnte wegen eines Verbindungsfehlers nicht verarbeitet werden",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Du hast keine Berechtigung für diese Aktion",
    },
    forbidden: {
      title: "Verboten",
      description: "Diese Aktion ist verboten",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Die angeforderte Ressource wurde nicht gefunden",
    },
    serverError: {
      title: "Serverfehler",
      description: "Ein interner Serverfehler ist aufgetreten",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten",
    },
    unsavedChanges: {
      title: "Nicht gespeicherte Änderungen",
      description: "Du hast ungespeicherte Änderungen",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Deine Anfrage konnte wegen eines Konflikts nicht verarbeitet werden",
    },
    email_generation_failed: "E-Mail konnte nicht generiert werden",
  },

  sms: {
    admin: {
      notification: "Neue Kontaktanfrage: {name} ({email}) - {subject}",
      phone: {
        missing:
          "Keine Admin-Telefonnummer für Kontakt-Benachrichtigungen konfiguriert",
      },
      send: {
        start:
          "Admin-Benachrichtigungs-SMS für Kontakt-Einreichung wird gesendet",
        error: "Fehler beim Senden der Admin-Benachrichtigungs-SMS für Kontakt",
      },
    },
    confirmation: {
      message:
        "{name}, vielen Dank für Ihre Nachricht! Wir melden uns bald bei Ihnen.",
      phone: {
        missing:
          "Keine Benutzer-Telefonnummer für Kontakt-Bestätigungs-SMS verfügbar",
      },
      send: {
        start: "Bestätigungs-SMS an Kontaktformular-Absender wird gesendet",
        error: "Fehler beim Senden der Bestätigungs-SMS für Kontakt",
      },
    },
  },

  repository: {
    create: {
      start: "Kontaktformular-Einreichung wird gestartet",
      success: "Kontaktformular erfolgreich eingereicht",
      error: "Fehler beim Erstellen der Kontaktformular-Einreichung",
    },
    lead: {
      conversion: {
        start: "Lead-Konvertierung für Kontakt wird gestartet",
        error: "Fehler bei der Lead-Konvertierung für Kontakt",
      },
      provided: "Lead-ID für Kontakt-Einreichung bereitgestellt",
    },
    seed: {
      create: {
        start: "Kontakt-Seed-Erstellung wird gestartet",
        error: "Fehler beim Erstellen des Kontakt-Seeds",
      },
    },
  },

  route: {
    sms: {
      admin: {
        failed:
          "Admin-Benachrichtigungs-SMS für Kontakt-Einreichung fehlgeschlagen",
      },
      confirmation: {
        failed: "Bestätigungs-SMS für Kontakt-Einreichung fehlgeschlagen",
      },
    },
  },

  seeds: {
    dev: {
      start: "Kontakt-Seeds für Entwicklungsumgebung werden gestartet",
      submission: {
        created: "Kontakt-Einreichung in Entwicklungs-Seeds erstellt",
        failed:
          "Fehler beim Erstellen der Kontakt-Einreichung in Entwicklungs-Seeds",
        error:
          "Fehler beim Erstellen der Kontakt-Einreichung in Entwicklungs-Seeds",
      },
      complete: "Kontakt-Entwicklungs-Seeds abgeschlossen",
      error: "Fehler beim Seeden der Kontakt-Entwicklungsdaten",
    },
    test: {
      start: "Kontakt-Seeds für Testumgebung werden gestartet",
      submission: {
        created: "Kontakt-Einreichung in Test-Seeds erstellt",
        failed: "Fehler beim Erstellen der Kontakt-Einreichung in Test-Seeds",
      },
      error: "Fehler beim Seeden der Kontakt-Testdaten",
    },
    prod: {
      start: "Kontakt-Seeds für Produktionsumgebung werden gestartet",
      ready: "Kontakt-Produktionsumgebung bereit",
      error: "Fehler beim Seeden der Kontakt-Produktionsdaten",
    },
  },

  threadAttachment: {
    privacy:
      "Nur Thea, unsere Support-Assistentin, liest den geteilten Chat, um den Fehler zu finden. Der Chat wird gelöscht, sobald dein Fall abgeschlossen ist, spätestens nach 30 Tagen.",
    errors: {
      invalidUpload: "Der angehängte Thread ließ sich nicht lesen.",
      tooLarge: "Der Thread ist zu groß zum Anhängen.",
      saveFailed: "Der Thread ließ sich nicht anhängen.",
      notFound:
        "Dieser Anfrage liegt kein Thread bei, oder er wurde bereits gelöscht.",
      corrupt:
        "Der angehängte Thread ist beschädigt und lässt sich nicht öffnen.",
      readFailed: "Der angehängte Thread ließ sich nicht laden.",
      cleanupFailed: "Abgelaufene Support-Threads ließen sich nicht löschen.",
    },
    get: {
      title: "Support-Thread",
      titleShort: "Support-Thread",
      description:
        "Öffnet den Chat-Thread, den ein Nutzer an eine Kontaktanfrage gehängt hat: Übersicht, JSON-Export und lesbares Protokoll.",
      contactId: {
        label: "ID der Kontaktanfrage",
        description: "ID der Kontaktanfrage (steht in der Support-Mail)",
      },
      response: {
        attachmentId: "Anhang-ID",
        threadId: "Thread-ID",
        rootFolderId: "Ordner",
        title: "Titel",
        messageCount: "Nachrichten",
        createdAt: "Angehängt",
        expiresAt: "Gelöscht am",
        json: "JSON-Export",
        jsonFilename: "Name der JSON-Datei",
        markdown: "Protokoll",
        markdownFilename: "Name der Markdown-Datei",
      },
      success: {
        title: "Thread geladen",
        description: "Der angehängte Thread ist bereit zum Lesen",
      },
    },
    cleanup: {
      title: "Abgelaufene Support-Threads löschen",
      titleShort: "Support-Threads aufräumen",
      description:
        "Löscht an Kontaktanfragen angehängte Threads nach 30 Tagen oder sobald die Anfrage erledigt oder geschlossen ist.",
      dryRun: {
        label: "Probelauf",
        description: "Nur zählen, was gelöscht würde",
      },
      deleted: "Gelöscht",
      due: "Zur Löschung fällig",
      success: {
        title: "Aufräumen erledigt",
        description: "Abgelaufene Support-Threads sind gelöscht",
      },
      taskName: "Support-Threads aufräumen",
      taskDescription:
        "Löscht an Support-Anfragen angehängte Threads nach Abschluss des Falls oder nach 30 Tagen",
    },
    widget: {
      summary: "{{count}} Nachrichten · gelöscht am {{expires}}",
      downloadJson: "JSON herunterladen",
      downloadMarkdown: "Markdown herunterladen",
      open: "Thread öffnen",
    },
  },

  noEmail: {
    warning: {
      title: "Keine Antwortadresse",
      description:
        "Ohne E-Mail-Adresse können wir deine Nachricht lesen, dir aber nicht antworten. Du kannst sie trotzdem senden.",
      addEmail: "E-Mail hinzufügen",
      sendAnyway: "Trotzdem senden",
    },
  },

  success: {
    title: "Nachricht gesendet",
    description: "Deine Nachricht ist bei unserem Support-Team angekommen.",
  },

  aiPrompt: {
    confirmBeforeSend:
      "Vor dem Absenden eines Kontaktformulars immer die Bestätigung des Nutzers einholen.",
    humanHelp:
      "Wenn der Nutzer frustriert oder verärgert ist oder nicht weiterkommt, biete von dir aus an, über das Kontaktformular jemanden vom Support zu erreichen.",
    emailFallback:
      "Ist der Nutzer angemeldet, liegt seine E-Mail-Adresse bereits vor. Er muss sie nicht erneut angeben.",
  },

  email: {
    // Legacy keys for existing email template compatibility
    partner: {
      greeting: "Hallo",
      thankYou: "Vielen Dank für Ihre Kontaktaufnahme!",
      message: "Nachricht",
      additionalInfo:
        "Wir haben Ihre Anfrage erhalten und werden bald antworten.",
      subject: "Kontaktformular-Einreichung",
    },
    company: {
      contactDetails: "Kontaktdaten",
      name: "Name",
      email: "E-Mail",
      company: "Unternehmen",
      contactSubject: "Betreff",
      viewDetails: "Im Admin anzeigen",
    },
    // User confirmation email
    user_confirmation: {
      title: "Wir haben deine Anfrage erhalten",
      subject: "{{tag}}Wir haben deine Support-Anfrage erhalten",
      previewText: "Sobald die Antwort da ist, bekommst du sie per Mail.",
      greeting: "Hallo {{name}},",
      thankYou: "Danke, dass du dich an {{appName}} gewandt hast!",
      confirmation:
        "Sobald eine Antwort vorliegt, informieren wir dich per E-Mail an diese Adresse. Willst du etwas ergänzen, antworte einfach auf diese Mail.",
      overviewTitle: "Deine Anfrage im Überblick",
      ticketLabel: "Ticketnummer",
      yourMessage: "Deine Nachricht",
      subject_label: "Betreff",
      message_label: "Nachricht",
      whatHappensNext: "Wie geht es weiter?",
      step1: "Wir lesen deine Nachricht",
      step2: "Die Antwort kommt per Mail an diese Adresse",
      step3: "Noch etwas zu ergänzen? Antworte auf diese Mail.",
      needUrgentHelp: "Dringende Hilfe benötigt?",
      urgentHelpInfo: "Viele Fragen beantwortet unser Hilfecenter sofort.",
      helpCenterButton: "Hilfecenter besuchen",
      signoff:
        "Danke, dass du {{appName}} nutzt,\nDein {{appName}} Support-Team",
      footer: "Dies ist eine automatische Bestätigung von {{appName}}",
    },
    // Admin notification email
    admin_notification: {
      ticket: "Ticket",
      openTicket: "Ticket öffnen",
      reviewBeforeReply:
        "Bitte prüfe die Nachricht vor der Antwort. Bei Anfragen zu Inhalten für Erwachsene, Beschwerden über Inhalte oder Moderationsanfragen bereitest du einen Entwurf für Max vor.",
      title: "Neue Kontaktformular-Einreichung",
      subject: "Neuer Kontakt: {{name}} - {{subject}}",
      previewText: "Neue Kontaktanfrage von {{name}} ({{email}})",
      message: "Eine neue Kontaktformular-Einreichung wurde eingereicht.",
      contactDetails: "Kontaktdaten",
      name: "Name",
      email: "E-Mail",
      noEmail: "Keine E-Mail-Adresse angegeben",
      userId: "Benutzer-ID",
      guest: "Gast",
      locale: "Sprache und Region",
      page: "Seite",
      pageUnavailable: "Seite nicht verfügbar",
      company: "Unternehmen",
      subject_label: "Betreff",
      priority: "Priorität",
      message_label: "Nachricht",
      submittedAt: "Eingereicht am",
      leadInfo: "Lead-Informationen",
      leadId: "Lead-ID",
      status: "Status",
      actionRequired: "Aktion erforderlich",
      actionInfo: "Prüfe und beantworte diese Anfrage so schnell wie möglich.",
      viewInAdmin: "Im Admin-Panel anzeigen",
      replyToContact: "Auf Kontakt antworten",
      footer: "Dies ist eine automatische Benachrichtigung von {{appName}}",
      thread: {
        title: "Angehängter Thread",
        summary: "„{{title}}“ mit {{count}} Nachrichten",
        threadId: "Thread-ID",
        attachmentId: "Anhang-ID",
        open: "Öffnen mit:",
        retention:
          "Wird am {{date}} automatisch gelöscht oder sobald dieser Fall abgeschlossen ist.",
        failed:
          "Der Nutzer hat einen Thread geteilt, er ließ sich aber nicht anhängen: {{error}}",
      },
    },
  },

  error: {
    general: {
      internal_server_error: "Interner Serverfehler aufgetreten",
    },
  },

  emailTemplates: {
    contactForm: {
      meta: {
        name: "Eingangsbestätigung",
        description:
          "Bestätigt den Eingang einer Nachricht über das Kontaktformular.",
        category: "Kontakt",
      },
      preview: {
        name: {
          label: "Name des Absenders",
          description:
            "Vollständiger Name der Person, die das Kontaktformular einreicht",
        },
        email: {
          label: "E-Mail des Absenders",
          description: "E-Mail-Adresse der Person, die das Formular einreicht",
        },
        company: {
          label: "Firmenname",
          description: "Optionaler Firmenname des Absenders",
        },
        subject: {
          label: "Nachrichtenbetreff",
          description: "Betreffzeile der Kontaktnachricht",
        },
        priority: {
          label: "Prioritätsstufe",
          description: "Dringlichkeitsstufe der Anfrage",
        },
        message: {
          label: "Nachrichteninhalt",
          description: "Der Hauptinhalt der Nachricht aus dem Kontaktformular",
        },
        isForCompany: {
          label: "Unternehmens-E-Mail-Flag",
          description:
            "Ob diese E-Mail an das Unternehmen (Admin) oder den Absender (Bestätigung) gerichtet ist",
        },
        userId: {
          label: "Benutzer-ID",
          description: "Optionale Benutzer-ID zur Nachverfolgung",
        },
        leadId: {
          label: "Lead-ID",
          description: "Optionale Lead-ID für CRM-Tracking",
        },
      },
    },
    adminContact: {
      meta: {
        name: "Admin-Kontaktbenachrichtigung",
        description:
          "Interne Benachrichtigungs-E-Mail, die an Admins gesendet wird, wenn ein neues Kontaktformular eingereicht wird",
        category: "Admin",
      },
      preview: {
        name: {
          label: "Name des Absenders",
        },
        email: {
          label: "E-Mail des Absenders",
        },
        subject: {
          label: "Nachrichtenbetreff",
        },
        priority: {
          label: "Prioritätsstufe",
        },
        message: {
          label: "Nachrichteninhalt",
        },
        company: {
          label: "Firmenname",
        },
        userId: {
          label: "Benutzer-ID",
        },
        leadId: {
          label: "Lead-ID",
        },
      },
    },
  },
};
