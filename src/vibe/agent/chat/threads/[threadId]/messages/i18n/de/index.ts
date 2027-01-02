import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  messageRestore: {
    title: "Öffentliche Nachricht wiederherstellen",
    description:
      "Eine gelöschte Nutzernachricht anhand überprüfter Angaben wiederherstellen und ihre Antwort erneut verknüpfen.",
    authorId: "Ursprüngliche Autoren-ID",
    authorName: "Ursprünglicher öffentlicher Name",
    createdAt: "Ursprünglicher Zeitstempel (ISO 8601)",
    parentId:
      "Ursprüngliche Vorgänger-ID (bei einer Startnachricht leer lassen)",
    childId: "Erneut zu verknüpfende Antwort",
    attachmentId: "ID des gespeicherten Bildes (optional)",
    auditReference: "Prüfvermerk",
    conflict:
      "Der Thread, die Antwort oder das gespeicherte Bild stimmt nicht mehr mit den Wiederherstellungsdaten überein.",
    failed: "Die Nachricht konnte nicht wiederhergestellt werden.",
    success: "Nachricht wiederhergestellt",
  },
  attachmentModeration: {
    messageId: "Nachrichten-ID",
    removeImage: "Bild entfernen",
    imageRemoved: "Bild vom Moderationsteam entfernt",
    attachmentRemoved: "Anhang vom Moderationsteam entfernt",
    illegal: "Rechtswidrige Inhalte",
    sexualMinors: "Sexuelle Inhalte mit Minderjährigen",
    copyright: "Urheberrecht",
    privacy: "Privatsphäre",
    other: "Sonstiges",
    title: "Anhänge entfernen",
    description:
      "Entfernt angehängte Dateien dauerhaft aus einer öffentlichen Nachricht. Nachricht und Chat bleiben erhalten.",
    attachment: "Anhang",
    all: "Alle Anhänge",
    reason: "Grund",
    note: "Notiz (optional, im Nachrichtendatensatz sichtbar)",
    submit: "Entfernen",
    submitting: "Wird entfernt …",
    success: "Anhänge entfernt",
    successDescription: "Die ausgewählten Anhänge wurden entfernt.",
    notFound: "Diese Nachricht oder dieser Anhang wurde nicht gefunden.",
    forbidden: "Du darfst diese Nachricht nicht moderieren.",
    failed: "Die Anhänge konnten nicht entfernt werden.",
    canModerate: "Öffentliche Nachrichten moderieren",
  },
  category: "Chat",
  config: {
    folders: {
      private: "Private Chats",
      shared: "Geteilte Chats",
      public: "Öffentliche Chats",
      incognito: "Inkognito Chats",
      background: "Hintergrund-Threads",
      remote: "Remote-Chats",
    },
  },
  tags: {
    messages: "Nachrichten",
  },
  generationProgress: {
    thinking: "Denkt nach…",
    waitsForChoice: "Angehalten. Wartet unten auf deine Auswahl.",
    notArrived:
      "Deine Nachricht ist noch nicht angekommen. Die Verbindung antwortet nicht, wir versuchen es weiter.",
    receiving: "Antwort kommt…",
    spentSoFar: "Bisher verbraucht: {{cost}} Credits",
  },
  loadingOlderMessages: "Ältere Nachrichten werden geladen...",
  loadingNewerMessages: "Neuere Nachrichten werden geladen...",
  scrollUpForOlderMessages: "Nach oben scrollen für ältere Nachrichten",
  showOlderMessages: "Ältere Nachrichten anzeigen",
  showNewerMessages: "Neuere Nachrichten anzeigen",
  transcribing: "Audio wird transkribiert...",
  uploadingAttachments: "Dateien werden hochgeladen...",
  attachmentNotStored:
    "Nicht mehr auf diesem Gerät gespeichert (Browser-Speicher voll)",
  gapFill: {
    transcribingAudio: "Audio wird transkribiert…",
    analyzingImage: "Bild wird analysiert…",
    describingVideo: "Video wird beschrieben…",
    processingMedia: "Medien werden verarbeitet…",
    variantUsing: "via {{model}}",
    variantCost: "{{cost}} Credits",
    transcription: "Transkription",
    imageDescription: "Bildbeschreibung",
    videoDescription: "Videobeschreibung",
    showTranscription: "Transkription anzeigen",
    hideTranscription: "Transkription ausblenden",
    showImageDescription: "Bildbeschreibung anzeigen",
    hideImageDescription: "Bildbeschreibung ausblenden",
    showVideoDescription: "Videobeschreibung anzeigen",
    hideVideoDescription: "Videobeschreibung ausblenden",
  },
  errorCode: "Fehlercode",
  errorActions: {
    busyAfterOutput:
      "Das Modell war überlastet, nachdem es bereits mit der Antwort begonnen hatte. Dein Fortschritt ist gespeichert. Wähle „Weiter“, um dort weiterzumachen.",
    retry: "Erneut senden",
    tryAnotherModel: "Anderes Modell wählen",
    continue: "Weiter",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "Mach weiter",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "Du hast deinen letzten Zug direkt nach den Tool-Aufrufen beendet. Die Ergebnisse stehen oben und sind gespeichert. Führe sie nicht erneut aus. Antworte auf Basis dieser Ergebnisse und mach dann mit dem nächsten Schritt weiter.",
  },
  answerNotStarted: {
    label: "Keine Antwort begonnen",
    hint: "Deine Nachricht ist gespeichert. Sende sie erneut, um die Antwort zu starten.",
  },
  streamInterrupted: {
    label: "Generierung gestoppt",
    hint: "Teilantwort gespeichert. Neue Nachricht senden zum Fortfahren.",
  },
  contentFiltered: {
    label: "Inhaltsfilter des Anbieters",
  },
  errorFeedback: {
    autoReported: "Fehler wurde automatisch gemeldet",
    helpFix: "Hilf uns, das zu beheben",
    autoContext: "[Automatisch generierter Fehlerbericht]",
    errorLabel: "Fehler",
    causeLabel: "Ursache",
    userContextLabel: "Mehr Kontext hinzufügen (optional)",
    separator: "·",
  },
  compacting: {
    title: "Verlauf komprimiert",
    loading: "Verlauf wird komprimiert...",
    summarizing: "Unterhaltung wird zusammengefasst...",
  },
  get: {
    title: "List Thread Messages",
    titleShort: "Nachrichten",
    description:
      "Lies eine Seite Chat-Nachrichten, beginnend mit den neuesten. content ist der Antworttext, reasoning die Überlegung des Modells davor.",
    pagination: {
      before: "Vor dieser Nachrichten-ID",
      after: "Nach dieser Nachrichten-ID",
      limit: "Nachrichten pro Seite",
    },
    container: {
      title: "Messages",
      description: "Thread message list",
    },
    threadId: {
      label: "Thread ID",
      description: "ID of the thread to retrieve messages from",
    },
    rootFolderId: {
      label: "Stammordner",
      description:
        "Stammordner des Threads. Inkognito-Chats liegen nie auf dem Server, ihre Nachrichten lassen sich deshalb nicht auflisten.",
    },
    leafMessageId: {
      label: "Blatt-Nachrichten-ID",
      description: "Aktuelle Zweig-Blatt-Nachrichten-ID",
    },
    response: {
      title: "Messages Response",
      description: "List of messages in the thread",
      messages: {
        message: {
          title: "Message",
          id: {
            content: "Message ID",
          },
          threadId: {
            content: "Thread ID",
          },
          role: {
            content: "Role",
          },
          content: {
            content: "Content",
          },
          parentId: {
            content: "Parent Message ID",
          },
          authorId: {
            content: "Author ID",
          },
          isAI: {
            content: "Is AI",
          },
          model: {
            content: "Model",
          },
          skill: {
            content: "Skill",
          },
          tokens: {
            content: "Tokens",
          },
          sequenceId: {
            content: "Sequenz-ID",
          },
          toolCalls: {
            content: "Tool-Aufrufe",
          },
          createdAt: {
            content: "Created At",
          },
          updatedAt: {
            content: "Updated At",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "Dein Browser kann die gespeicherten Nachrichten dieses Chats gerade nicht lesen. Starte den Browser neu und versuche es noch einmal. Du kannst hier weiterschreiben: Die alten Nachrichten werden nicht überschrieben.",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to view messages",
      },
      forbidden: {
        title: "Verboten",
        description:
          "Sie haben keine Berechtigung, diese Nachrichten anzuzeigen",
        incognitoNotAllowed:
          "Der Inkognito-Verlauf wird lokal gespeichert. Öffne den Chat auf dem Gerät und in der App oder im Browser, in dem du ihn gestartet hast.",
      },
      notFound: {
        title: "Not Found",
        description: "Thread not found",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        detail: "Serverfehler: {{error}}",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
      },
    },
    success: {
      title: "Success",
      description: "Messages retrieved successfully",
    },
  },
  post: {
    title: "Nachricht schreiben",
    titleShort: "Nachricht erstellen",
    description: "Create a new message in a chat thread",
    form: {
      title: "New Message",
      description: "Create a message in the thread",
    },
    sections: {
      message: {
        title: "Message Details",
        description: "Message content and settings",
      },
    },
    threadId: {
      label: "Thread ID",
      description: "ID of the thread to add message to",
    },
    rootFolderId: {
      label: "Stammordner",
      description: "Stammordner des Threads (für Client-Routing verwendet)",
    },
    id: {
      label: "Nachrichten-ID",
      description: "Client-generierte Nachrichten-ID",
    },
    content: {
      label: "Content",
      description: "Message content",
      placeholder: "Enter message content...",
    },
    role: {
      label: "Role",
      description: "Message role (user, assistant, system)",
    },
    parentId: {
      label: "Parent Message",
      description: "Parent message ID for branching",
    },
    model: {
      label: "Model",
      description: "AI model to use for response",
    },
    skill: {
      label: "Skill",
      description: "KI-Skill/Persona für die Nachricht",
    },
    metadata: {
      label: "Metadaten",
      description: "Nachrichtenmetadaten (Anhänge, Tokens, etc.)",
    },
    response: {
      title: "Created Message",
      description: "Newly created message details",
      message: {
        title: "Message",
        id: {
          content: "Message ID",
        },
        threadId: {
          content: "Thread ID",
        },
        role: {
          content: "Role",
        },
        content: {
          content: "Content",
        },
        parentId: {
          content: "Parent Message ID",
        },
        createdAt: {
          content: "Created At",
        },
        updatedAt: {
          content: "Updated At",
        },
      },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid message data provided",
        parentNotFound: "Übergeordnete Nachricht nicht gefunden",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to create messages",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to create messages",
        incognitoNotAllowed:
          "Inkognito-Threads können nicht auf dem Server aufgerufen werden",
      },
      notFound: {
        title: "Not Found",
        description: "Thread not found",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        detail: "Serverfehler: {{error}}",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
      },
      createFailed: {
        title: "Fehler beim Erstellen der Nachricht",
        description: "Ein Fehler ist beim Erstellen der Nachricht aufgetreten",
      },
    },
    success: {
      title: "Success",
      description: "Message created successfully",
    },
  },
  enums: {
    role: {
      user: "Benutzer",
      assistant: "Assistent",
    },
  },
  debugView: {
    systemPromptTitle: "System-Prompt",
    copied: "Kopiert!",
    systemMessageHint: "Systemnachricht (für Benutzer verborgen)",
    systemPromptLabel: "System-Prompt · führend · gecacht",
    upcomingContextLabel: "kommender Assistenten-Kontext · letzte Nachricht",
  },
  widget: {
    common: {
      send: "Senden",
      sending: "Wird gesendet...",
      cancel: "Abbrechen",
      close: "Schließen",
      copyButton: {
        copied: "Kopiert!",
        copyFailed: "Kopieren blockiert",
        copyToClipboard: "In die Zwischenablage kopieren",
        copyAsMarkdown: "Als Markdown kopieren",
        copyAsText: "Als Klartext kopieren",
      },
      viewModeToggle: {
        linearView: "Lineare Ansicht",
        threadedView: "Thread-Ansicht",
        flatView: "Flache Ansicht",
        debugView: "Debug-Ansicht",
      },
      userMessageActions: {
        branch: "Verzweigung",
        retry: "Wiederholen",
        deleteMessage: "Nachricht löschen",
        cancelLoading: "Laden abbrechen",
        stopAudio: "Audio stoppen",
        playAudio: "Audio abspielen ({{cost}} Credits)",
      },
      assistantMessageActions: {
        answerAsAI: "Als KI antworten",
        cancelLoading: "Laden abbrechen",
        stopAudio: "Audio stoppen",
        playAudio: "Audio abspielen ({{cost}} Credits)",
        actualCostUsed: "Tatsächlich verbrauchte Kosten",
        credits: "Credits",
        creditsAcrossTurns: "Credits für mehrere Nachrichten",
        tokens: "Tokens",
        tokensUsed: "Verwendete Tokens",
        inputTokens: "Eingabe",
        outputTokens: "Ausgabe",
        cachedTokens: "Gecacht",
        cachedPercent: "{{percent}}% gecacht",
        cachedPercentTitle:
          "{{percent}}% der Eingabe-Tokens wurden aus dem Cache abgerufen, was Kosten reduziert",
        cached: "gecacht",
        pipeline: "Pipeline",
        timeToFirstToken: "{{seconds}}s bis erstes Token",
        timeToFirstTokenTitle: "Zeit bis erstes Token",
        streamingTime: "{{seconds}}s Streaming",
        streamingTimeTitle: "Gesamte Streaming-Dauer",
        cacheWriteTokens: "Cache-Schreiben",
        cacheWrite: "{{tokens}} in Cache geschrieben",
        cacheWriteTitle:
          "{{tokens}} Tokens wurden in diesem Request in den Cache geschrieben (zum Cache-Schreibtarif abgerechnet)",
        deleteMessage: "Nachricht löschen",
        upvote: "Upvote",
        downvote: "Downvote",
      },
      generatedMediaActions: {
        copy: "Kopieren",
        copied: "Kopiert",
        download: "Herunterladen",
        showPrompt: "Prompt anzeigen",
        hidePrompt: "Prompt ausblenden",
      },
    },
    messages: {
      assistant: "Assistent",
      anonymous: "Anonym",
      you: "Sie",
      edited: "bearbeitet",
      branch: {
        previous: "Vorherige Verzweigung",
        next: "Nächste Verzweigung",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "Als KI antworten",
        description: "Eine KI-Antwort auf diese Nachricht generieren",
        inputPlaceholder: "Kontext für die KI hinzufügen...",
        confirmLabel: "Generieren",
      },
      retryModal: {
        title: "Mit anderem Modell wiederholen",
        description: "Diese Antwort mit einem anderen Modell neu generieren",
        confirmLabel: "Wiederholen",
      },
    },
    threadedView: {
      replyModal: {
        title: "Antworten",
        description: "Sende eine Nachricht als Antwort auf diesen Beitrag",
        inputPlaceholder: "Schreibe deine Antwort...",
        confirmLabel: "Antworten",
      },
      actions: {
        reply: "Antworten",
        replyToMessage: "Auf diese Nachricht antworten",
        branch: "Verzweigen",
        branchMessage: "Bearbeiten & verzweigen",
        retry: "Wiederholen",
        retryWithDifferent: "Mit anderem Modell wiederholen",
        answerAsAI: "Als KI antworten",
        generateAIResponse: "KI-Antwort generieren",
        cancelLoading: "Laden abbrechen",
        stop: "Stoppen",
        stopAudio: "Audio stoppen",
        playAudio: "Audio abspielen ({{cost}} Credits)",
        delete: "Löschen",
        deleteMessage: "Nachricht löschen",
        share: "Teilen",
        copyPermalink: "Permalink kopieren",
        upvote: "Upvote",
        downvote: "Downvote",
        play: "Abspielen",
        cancel: "Abbrechen",
        parent: "Zum Elternelement",
      },
      answerModal: {
        title: "Als KI antworten",
        description: "Eine KI-Antwort auf diese Nachricht generieren",
        inputPlaceholder: "Kontext für die KI hinzufügen...",
        confirmLabel: "Generieren",
      },
      retryModal: {
        title: "Mit anderem Modell wiederholen",
        description: "Diese Antwort mit einem anderen Modell neu generieren",
        confirmLabel: "Wiederholen",
      },
      anonymous: "Anonym",
      assistantFallback: "Assistent",
      userFallback: "Benutzer",
      youLabel: "Sie",
      authorWithId: "{{name}} ({{id}})",
      reply: "Antwort",
      replies: "Antworten",
      expandReplies: "Antworten ausklappen",
      collapseReplies: "Antworten einklappen",
      continueThread: "Thread fortsetzen ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "Antworten",
        description: "Sende eine Nachricht als Antwort auf diesen Beitrag",
        inputPlaceholder: "Schreibe deine Antwort...",
        confirmLabel: "Antworten",
      },
      actions: {
        reply: "Antworten",
        replyToMessage: "Auf diese Nachricht antworten",
        branch: "Verzweigen",
        branchMessage: "Bearbeiten & verzweigen",
        retry: "Wiederholen",
        retryWithDifferent: "Mit anderem Modell wiederholen",
        answerAsAI: "Als KI antworten",
        generateAIResponse: "KI-Antwort generieren",
        delete: "Löschen",
        deleteMessage: "Nachricht löschen",
        copyReference: "Referenz kopieren",
        upvote: "Upvote",
        downvote: "Downvote",
      },
      answerModal: {
        title: "Als KI antworten",
        description: "Eine KI-Antwort auf diese Nachricht generieren",
        inputPlaceholder: "Kontext für die KI hinzufügen...",
        confirmLabel: "Generieren",
      },
      retryModal: {
        title: "Mit anderem Modell wiederholen",
        description: "Diese Antwort mit einem anderen Modell neu generieren",
        confirmLabel: "Wiederholen",
      },
      anonymous: "Anonym",
      assistantFallback: "Assistent",
      youLabel: "Sie",
      replyingTo: "Antwortet auf",
      replies: "Antworten:",
      clickToCopyRef: "Zum Kopieren klicken",
      postsById: "{{count}} Beiträge dieser ID",
      idLabel: "ID: {{id}}",
    },
    debugView: {
      systemMessageHint: "Systemnachricht (für Benutzer verborgen)",
    },
    userProfile: {
      recentPosts: "Neueste Beiträge",
      noPostsYet: "Noch keine Beiträge",
      postCount: "{{count}} Beiträge",
    },
    screenshot: {
      capture: "Screenshot aufnehmen",
      capturing: "Wird aufgenommen...",
    },
    shareDialog: {
      title: "Thread teilen",
    },
    messageEditor: {
      filesMissingRetry:
        "Eine Datei dieser Nachricht ließ sich nicht laden. Ein neuer Versuch läuft jetzt ohne sie.",
      filesMissing:
        "Eine Datei dieser Nachricht ließ sich nicht laden. Füge sie neu hinzu oder sende noch einmal, um ohne sie weiterzumachen.",
      titles: {
        branch: "Bearbeiten & verzweigen",
        reply: "Antworten",
        cancel: "Abbrechen",
      },
      hint: {
        branch: "Bearbeiten erstellt eine neue Verzweigung",
        reply: "Schreibe deine Antwort",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "Drücken Sie",
        enter: "Enter",
        shiftEnter: "Shift+Enter",
        forNewLine: "für neue Zeile",
      },
    },
    voiceMode: {
      callMode: "Anrufmodus",
      callModeDescription: "KI antwortet mit Sprache",
      tapToRecord: "Zum Aufnehmen tippen",
    },
    steps: {
      thinking: "Denkt nach",
      working: "Arbeitet",
      runningTool: "Nutzt {{tool}}",
      thoughtProcess: "Gedankengang",
      thoughtFor: "{{duration}} nachgedacht",
      usedTools_one: "{{count}} Tool genutzt",
      usedTools_other: "{{count}} Tools genutzt",
      usedToolsIn_one: "{{count}} Tool in {{duration}} genutzt",
      usedToolsIn_other: "{{count}} Tools in {{duration}} genutzt",
      failed_one: "{{count}} fehlgeschlagen",
      failed_other: "{{count}} fehlgeschlagen",
      declined_one: "{{count}} abgelehnt",
      declined_other: "{{count}} abgelehnt",
      stopped_one: "{{count}} gestoppt",
      stopped_other: "{{count}} gestoppt",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} Datei geprüft",
          few: "{{count}} Dateien geprüft",
          other: "{{count}} Dateien geprüft",
        },
        findings: {
          one: "{{count}} Fund",
          few: "{{count}} Funde",
          other: "{{count}} Funde",
        },
        filesChanged: {
          one: "{{count}} Datei geändert",
          few: "{{count}} Dateien geändert",
          other: "{{count}} Dateien geändert",
        },
        deleted: {
          one: "{{count}} Eintrag gelöscht",
          few: "{{count}} Einträge gelöscht",
          other: "{{count}} Einträge gelöscht",
        },
        moved: {
          one: "{{count}} Eintrag verschoben",
          few: "{{count}} Einträge verschoben",
          other: "{{count}} Einträge verschoben",
        },
        images: {
          one: "{{count}} Bild",
          few: "{{count}} Bilder",
          other: "{{count}} Bilder",
        },
        videos: {
          one: "{{count}} Video",
          few: "{{count}} Videos",
          other: "{{count}} Videos",
        },
        tracks: {
          one: "{{count}} Musikstück",
          few: "{{count}} Musikstücke",
          other: "{{count}} Musikstücke",
        },
        filesRead: {
          one: "{{count}} Datei gelesen",
          few: "{{count}} Dateien gelesen",
          other: "{{count}} Dateien gelesen",
        },
        pagesRead: {
          one: "{{count}} Seite gelesen",
          few: "{{count}} Seiten gelesen",
          other: "{{count}} Seiten gelesen",
        },
        searches: {
          one: "{{count}} Suche",
          few: "{{count}} Suchen",
          other: "{{count}} Suchen",
        },
        codeRuns: {
          one: "{{count}} Mal Code ausgeführt",
          few: "{{count}} Mal Code ausgeführt",
          other: "{{count}} Mal Code ausgeführt",
        },
      },
      done: "Fertig",
      show: "Schritte anzeigen",
      hide: "Schritte ausblenden",
      durationSeconds: "{{seconds}} s",
      durationMinutes: "{{minutes}} min {{seconds}} s",
    },
    batchToolConfirmation: {
      title: "Batch-Tool-Aufrufe bestätigen",
    },
    queue: {
      badge: "Warteschlange",
      cancelTooltip:
        "Aus der Warteschlange entfernen und in Eingabe zurückholen",
      nextStep: "Das Modell liest das beim nächsten Schritt",
      afterReply: "Läuft nach dieser Antwort",
      addedToReply: "In die Antwort aufgenommen",
    },
  },
  flatView: {
    timestamp: {
      sun: "So",
      mon: "Mo",
      tue: "Di",
      wed: "Mi",
      thu: "Do",
      fri: "Fr",
      sat: "Sa",
      format:
        "{{month}}/{{day}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
  },
};
