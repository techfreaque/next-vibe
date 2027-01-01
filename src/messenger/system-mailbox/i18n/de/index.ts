import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Anhänge",
    hint: "Wähle bis zu {{count}} Dokumente oder Bilder mit insgesamt höchstens {{size}} aus oder ziehe sie hierher.",
    description:
      "Gib in Tools Dateipfade oder Verweise auf gespeicherte Dateien an (@path).",
    invalid: "Wähle ein Dokument oder Bild in einem unterstützten Format.",
    tooLarge: "Anhänge dürfen zusammen höchstens {{size}} groß sein.",
    unreadable: "Der Anhang konnte nicht gelesen werden.",
    tooMany: "Wähle höchstens {{count}} Dateien aus.",
    remove: "Anhänge entfernen",
  },
  dailyMail: {
    previous: "Vergleich mit dem vorigen Zeitraum",
    action:
      "Prüfe neue Fehler und Finanzwarnungen, bevor du auf die Summen reagierst.",
    subject: "Tagesstatus",
    window: "Plattformstatus der letzten {{hours}} Std.",
    generated: "Erstellt",
    skipped: "Übersprungen",
    failed: "fehlgeschlagen",
    missing: "Tabelle {{table}} fehlt",
    finance: "Finanzen",
    signups: "Registrierungen",
    subscriptions: "Abonnements",
    credits: "Credits",
    funnel: "Konversion",
    incidents: "Aufgabenvorfälle",
    tasks: "Cron-Läufe",
    errors: "Fehler in Produktion",
    newUsers: "Neue Nutzer",
    totalUsers: "Nutzer insgesamt",
    automated:
      "Automatische Registrierungen: {{count}} (in den neuen Nutzern enthalten)",
    wave: "Eine Registrierungswelle teilt sich jetzt Gratis-Credits: {{count}} Konten, {{wave}}. Rückgängig: {{command}}",
    activeSubs: "Aktive Abos",
    newSubs: "Neu",
    canceled: "Gekündigt",
    spent: "Verbrauchte Credits: {{credits}} ({{events}} Nutzungsvorgänge)",
    purchased: "Gekaufte Credits",
    visits: "Besuche",
    chats: "Chats",
    signup: "Registriert",
    paid: "Bezahlt",
    retained: "Geblieben",
    opened: "Im Zeitraum eröffnet",
    open: "Derzeit offen",
    runs: "Läufe",
    failedRuns: "Fehlgeschlagen oder Zeitlimit erreicht",
    distinct: "Unterschiedliche Fehler: {{count}} ({{total}} Vorkommnisse)",
    occurrences: "{{count}} Vorkommnisse",
  },
  category: "Plattform-Postfach",
  tag: "Plattform-Postfach",

  task: {
    description:
      "Tagesbericht zum Plattform-Status erstellen und vom Plattform-Postfach versenden",
  },

  send: {
    title: "Plattform-Mail senden",
    titleShort: "Mail senden",
    description:
      "Eine Transaktionsmail vom Plattform-Postfach senden und im Ordner Gesendet ablegen",
    container: {
      title: "Plattform-Mail senden",
      description:
        "Ein Empfänger, eine Nachricht. Nach der Zustellung im Ordner Gesendet abgelegt.",
    },
    fields: {
      to: {
        label: "Empfänger",
        description: "Eine einzelne E-Mail-Adresse",
        placeholder: "name@beispiel.de",
      },
      subject: {
        label: "Betreff",
        description: "Betreffzeile",
        placeholder: "Worum geht es?",
      },
      body: {
        label: "Nachricht",
        description: "Text-Inhalt",
        placeholder: "Nachricht schreiben...",
      },
      html: {
        label: "HTML-Inhalt",
        description: "Optionale einfache HTML-Fassung",
        placeholder: "<p>Optionales HTML</p>",
      },
    },
    response: {
      messageId: "Nachrichten-ID",
      from: "Von",
      to: "An",
      storedInSent: "In Gesendet abgelegt",
      sentFolder: "Ordner Gesendet",
      sentLastHour: "Versendet in der letzten Stunde",
      rateLimitPerHour: "Stundenlimit",
      waiting: "Wartet auf Versand",
    },
    widget: {
      submit: "Mail senden",
      submitting: "Wird gesendet...",
      sent: "Mail gesendet",
      filed: "In Gesendet abgelegt",
      waiting:
        "Noch nicht gesendet: Stundenlimit erreicht. Die Mail geht von selbst raus.",
      notFiled: "Zugestellt, aber nicht in Gesendet abgelegt",
      yes: "Ja",
      no: "Nein",
    },
    success: {
      title: "Mail gesendet",
      description: "Die Nachricht wurde an den Mailserver übergeben",
    },
  },

  inbox: {
    folders: {
      inbox: "Posteingang",
      sent: "Gesendet",
    },
    title: "Plattform-Posteingang",
    titleShort: "Plattform-Posteingang",
    description: "Neueste INBOX-Nachrichten des Plattform-Postfachs auflisten",
    container: {
      title: "Plattform-Posteingang",
      description:
        "Neueste zuerst. Lesen markiert keine Nachricht als gelesen.",
    },
    fields: {
      limit: {
        label: "Limit",
        description: "Anzahl der Nachrichten (1-200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "Vor UID",
        description:
          "Zeigt Nachrichten vor dieser UID. Leer lassen, um die neuesten Nachrichten zu sehen.",
      },
      unreadOnly: {
        label: "Nur ungelesene",
        description: "Nur ungelesene Nachrichten zurückgeben",
      },
      folder: {
        label: "Ordner",
        description:
          "Postfach-Ordner, der aufgelistet wird (Posteingang oder Gesendet)",
      },
    },
    response: {
      nextBeforeUid: "Vor UID für die nächste Seite",
      address: "Postfach",
      messages: {
        forwardedFrom: "Weitergeleitet von {{sender}}",
        forwardedFromLabel: "Ursprünglicher Absender",
        title: "Nachrichten",
        uid: "UID",
        from: "Von",
        subject: "Betreff",
        date: "Datum",
        snippet: "Vorschau",
        unread: "Ungelesen",
      },
    },
    widget: {
      clearFilters: "Filter zurücksetzen",
      search: "E-Mails suchen",
      previousPage: "Neuere Nachrichten",
      nextPage: "Ältere Nachrichten",
      submit: "Posteingang aktualisieren",
      submitting: "Wird geladen...",
      empty: "Keine Nachrichten",
      emptyDescription: "Zu diesen Filtern gibt es nichts.",
      unread: "Ungelesen",
      noSubject: "(kein Betreff)",
      open: "Öffnen",
    },
    success: {
      title: "Posteingang geladen",
      description: "Nachrichten aus dem Plattform-Postfach abgerufen",
    },
  },

  message: {
    attachmentExport: {
      title: "Mailanhang speichern",
      description:
        "Führe mail-read-attachment in der CLI mit der Nachrichten-UID, der UID-Gültigkeit des Posteingangs und der Teil-ID aus mail-read aus.",
      done: "Anhang gespeichert",
    },
    title: "Plattform-Mail lesen",
    titleShort: "Mail lesen",
    description: "Eine INBOX-Nachricht des Plattform-Postfachs per UID abrufen",
    container: {
      title: "Plattform-Mail lesen",
      description:
        "Voller Inhalt einer Nachricht. Markiert sie nicht als gelesen.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "Nachrichten-UID aus der Posteingangsliste",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "Von",
      to: "An",
      subject: "Betreff",
      date: "Datum",
      messageId: "Nachrichten-ID",
      unread: "Ungelesen",
      bodyText: "Inhalt",
      attachments: {
        title: "Anhänge",
        partId: "Teil-ID",
        filename: "Dateiname",
        mimeType: "MIME-Typ",
        size: "Größe",
      },
    },
    widget: {
      submit: "Nachricht lesen",
      submitting: "Wird geladen...",
      unread: "Ungelesen",
      noSubject: "(kein Betreff)",
      unnamedAttachment: "(unbenannter Anhang)",
    },
    success: {
      title: "Nachricht geladen",
      description: "Nachricht aus dem Plattform-Postfach abgerufen",
    },
  },

  report: {
    title: "Täglicher Statusbericht",
    titleShort: "Tagesbericht",
    description:
      "Plattformbericht der letzten 24 Stunden erstellen und vom Plattform-Postfach senden",
    container: {
      title: "Täglicher Statusbericht",
      description:
        "Anmeldungen, Abos, Credit-Verbrauch, Funnel, Task-Vorfälle und Fehler. Reiner Text.",
    },
    fields: {
      to: {
        label: "Empfänger",
        description: "Leer lassen für die konfigurierte Berichtsadresse",
        placeholder: "name@beispiel.de",
      },
      dryRun: {
        label: "Nur Vorschau",
        description: "Bericht erstellen, aber nicht senden",
      },
    },
    response: {
      subject: "Betreff",
      body: "Bericht",
      recipient: "Empfänger",
      sent: "Gesendet",
      sections: "Enthaltene Abschnitte",
      skippedSections: "Übersprungene Abschnitte",
    },
    widget: {
      submit: "Bericht senden",
      submitting: "Wird erstellt...",
      sent: "Bericht gesendet",
      preview: "Vorschau",
    },
    success: {
      title: "Bericht bereit",
      description: "Der tägliche Statusbericht wurde erstellt",
    },
  },

  replyProtection: {
    allowSecondReply: "Zweite Antwort erlauben",
    secondReplyReason: "Grund für die zweite Antwort",
    answered: "Beantwortet",
    inReplyTo: "Message-ID für In-Reply-To",
    references: "References",
    referencesDescription:
      "Message-IDs mit Leerzeichen trennen, älteste zuerst. Ohne In-Reply-To gilt die letzte ID als direkte Vorgängernachricht.",
  },
  ops: {
    readEInvoice: "Als E-Rechnung einlesen",
    replyDraft: {
      title: "Antwortentwurf speichern",
      description:
        "Speichert einen Antwortentwurf zur Prüfung im Entwurfsordner des Postfachs.",
      folder: "Entwurfsordner",
      done: "Entwurf gespeichert",
      submit: "Entwurf speichern",
      submitting: "Entwurf wird gespeichert…",
    },
    unreadCount: "Ungelesen",
    matchingCount: "Passende Nachrichten",
    uidValidity: {
      label: "UID-Gültigkeit des Posteingangs",
      description: "Übernimm den Wert aus der Nachrichtenliste.",
    },
    body: {
      label: "Nachricht in Markdown",
      description:
        "Überschriften, Listen und Tabellen sind möglich. Die Mail enthält auch eine Textversion.",
    },
    tagLinks: {
      label: "Outreach-Links mit UTM versehen",
      description:
        "Ergänzt UTM-Parameter bei Links zu unbottled.ai. Für Backlinks und Artikel ausgeschaltet lassen.",
    },
    utmCampaign: "UTM-Kampagne (optional)",
    utmContent: "UTM-Inhalt (optional)",
    markSeen: {
      title: "Mails als gelesen markieren",
      description:
        "Markiere ausgewählte Nachrichten im Posteingang anhand ihrer IMAP-UIDs als gelesen.",
      uids: "Nachrichten-UIDs",
      uidDescription: "Übernimm jede UID aus der Nachrichtenliste.",
      marked: "Als gelesen markiert",
      missing: "UIDs fehlen im Posteingang",
      none: "Keine",
      submit: "Als gelesen markieren",
      submitting: "Wird aktualisiert …",
      done: "Lesestatus aktualisiert",
      doneDescription:
        "Hier siehst du, welche UIDs markiert wurden und welche fehlen.",
    },
    suppression: {
      title: "Sperrliste importieren",
      description: "Ergänze die gemeinsame Sperrliste um Adressen und Domains.",
      digests: "Prüfsummen",
      digestDescription:
        "Gib die SHA-256-Prüfsummen der vereinheitlichten Einträge in Kleinbuchstaben ein.",
      accepted: "Übernommene Einträge",
      added: "Neue Einträge",
      submit: "Einträge importieren",
      importing: "Import läuft…",
      done: "Sperrliste importiert",
      doneDescription:
        "Die übernommenen Einträge greifen bei Antworten und Markdown-Mails.",
    },
    ticketRef: {
      label: "Im Ticket gespeichert",
      description:
        "Ticket, in dem diese Mail als Support-Antwort steht. Leer, wenn der Betreff kein Ticket nennt.",
    },
    reply: {
      title: "Auf eine Mail antworten",
      description:
        "Sende eine Markdown-Antwort im Verlauf der ausgewählten Mail. Trägt der Betreff eine Ticketnummer wie [#T-42] und geht die Antwort an den Kunden dieses Tickets, landet sie auch im Ticket als Antwort des Supports.",
      submit: "Antwort senden",
    },
    send: {
      title: "Markdown-Mail senden",
      description:
        "Sende eine Nachricht vom Thea-Postfach an eine einzelne Adresse. Mit einer Ticketnummer wie [#T-42] im Betreff landet die Mail auch im Ticket als Antwort des Supports.",
      recipient: "Gib die E-Mail-Adresse des Empfängers ein.",
    },
    fileInvoice: {
      title: "E-Mail-Anhang als Eingangsrechnung ablegen",
      titleShort: "Rechnungsanhang ablegen",
      description:
        "Lädt einen PDF-Anhang aus einer Posteingangs-Nachricht und verarbeitet ihn über den Eingangsrechnungs-Upload (Auslesen, SHA-256-Duplikatprüfung, Bankabgleich, Rechnungsentwurf).",
      fields: {
        partId: {
          label: "Anhangs-Teil-ID",
          description: "Teil-ID des PDF-Anhangs aus mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Unternehmen",
          description: "Das Unternehmen, das die Rechnung erhalten hat.",
        },
        vendorId: {
          label: "Lieferant",
          description: "Der Lieferant, der die Rechnung gestellt hat.",
        },
        filename: {
          label: "Dateiname",
          description:
            "Optionaler Dateiname für das Archiv. Standardmäßig der Name des Anhangs.",
        },
        debitAccountId: {
          label: "Auf Konto buchen",
          description:
            "Aufwandskonto für diese Rechnung oder Guthabenkonto für Aufladungen.",
        },
        reference: {
          label: "Rechnungsnummer",
          description: "Korrigieren, falls das Auslesen falsch war.",
        },
        date: {
          label: "Rechnungsdatum",
          description: "Datum auf der Rechnung.",
        },
        currency: {
          label: "Währung",
          description: "Währung der Rechnung.",
        },
        grossAmount: {
          label: "Gesamtbetrag inkl. Steuer",
          description:
            "Vom Lieferanten berechneter Bruttobetrag mit Punkt für Dezimalstellen, z. B. 119.00.",
        },
        taxAmount: {
          label: "Steuer",
          description:
            "Auf der Rechnung ausgewiesene Steuer. 0, falls keine ausgewiesen ist.",
        },
        bankDraftBillId: {
          label: "Zahlung bereits verbucht",
          description:
            "Ein aus der Bankzahlung erzeugter Entwurf, der auf diese Rechnung wartet.",
        },
        dryRun: {
          label: "Nur auslesen, nicht speichern",
          description:
            "Zeigt die gelesenen Werte und passende Zahlungen an, ohne eine Rechnung anzulegen.",
        },
      },
      response: {
        documentSha256: "Dokument-SHA-256",
        outcome: "Ergebnis",
        extracted: "Aus dem PDF gelesen",
        issue: "Leseproblem",
        missing: "Fehlt noch",
        billId: "Rechnung",
        archivedOriginalId: "Archiviertes Original",
        bankMatches: "Passende Bankzahlungen",
      },
      widget: {
        actionButton: "Als Eingangsrechnung ablegen",
        attachmentSummary: "Anhang",
      },
      success: {
        title: "Rechnungsanhang verarbeitet",
        description:
          "Der PDF-Anhang wurde über den Eingangsrechnungs-Upload verarbeitet.",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "Am {{time}} wurde bereits eine Antwort mit dem Betreff „{{subject}}“ gesendet.",
    replyReserved:
      "Am {{time}} wurde eine Antwort mit dem Betreff „{{subject}}“ reserviert. Der Versand läuft noch oder konnte nicht bestätigt werden.",
    secondReplyReasonRequired: "Gib einen Grund für die zweite Antwort an.",
    invalidReplyHeaders:
      "Verwende gültige Message-IDs in In-Reply-To und References.",
    replyCheckFailed:
      "Die Antwort konnte nicht geprüft oder reserviert werden. Es wurde keine E-Mail gesendet.",
    mailDeliveryFailed: "Der Mailserver konnte die Nachricht nicht annehmen.",
    mailConnectionFailed: "Die Verbindung zum Postfach ist fehlgeschlagen.",
    cannotReply: "Diese Mail braucht genau eine Antwortadresse.",
    replyInvalidMessageId: "Die Message-ID dieser Mail ist ungültig.",
    replySelfAddress: "Die Antwortadresse gehört zu diesem Postfach.",
    replyOriginalUnresolved:
      "Die ursprüngliche Nachricht der Weiterleitung ließ sich nicht ermitteln.",
    staleInbox:
      "Die IDs im Posteingang haben sich geändert. Lade die Liste neu und nutze die aktuellen IDs.",
    suppressionUnavailable:
      "Die gemeinsame Sperrliste ist derzeit nicht verfügbar.",
    suppressedRecipient: "Die Empfängeradresse steht auf der Sperrliste.",
    neverContactRecipient:
      "Diese Adresse steht auf der Nie-kontaktieren-Liste. Es wurde nichts gesendet.",
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Authentifizierung erforderlich",
    },
    forbidden: {
      title: "Verboten",
      description: "Nur Admins dürfen das Plattform-Postfach nutzen",
    },
    server: {
      title: "Serverfehler",
      description: "Die Anfrage an das Plattform-Postfach ist fehlgeschlagen",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten",
    },
    validation: {
      title: "Validierungsfehler",
      description: "Ungültige Anfrageparameter",
    },
    notConfigured:
      "Das Plattform-Postfach ist nicht konfiguriert. THEA_MAIL_ADDRESS, THEA_MAIL_HOST und THEA_MAIL_PASSWORD setzen.",
    invalidRecipient:
      "Der Empfänger muss genau eine gültige E-Mail-Adresse sein",
    noRecipient:
      "Kein Empfänger. Einen angeben oder THEA_MAIL_REPORT_TO setzen.",
    smtpFailed: "Der Mailserver hat die Nachricht abgelehnt: {{error}}",
    imapFailed: "Postfach nicht erreichbar: {{error}}",
    messageNotFound:
      "In diesem Ordner gibt es keine Nachricht mit dieser UID. Jeder Ordner zählt seine Nachrichten selbst: UID und Ordner stehen in system-mail-inbox.",
    attachmentNotFound: "Kein Anhang mit dieser Teil-ID in dieser Nachricht",
    attachmentNotPdf: "Der ausgewählte Anhang ist keine gültige PDF-Datei.",
    attachmentTooLarge: "Der ausgewählte Anhang ist größer als 2 MB.",
    reportFailed: "Bericht konnte nicht erstellt werden: {{error}}",
  },
};
