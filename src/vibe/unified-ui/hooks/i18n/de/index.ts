import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widgets: {
    errorBoundary: {
      notLoaded: "Dieser Teil wurde nicht geladen",
      notLoadedOffline:
        "Du bist offline. Er wird geladen, sobald die Verbindung wieder da ist.",
      notLoadedOnline:
        "Versuch es noch einmal. Hilft das nicht, lade die Seite neu.",
      retry: "Noch einmal versuchen",
      title: "Etwas ist schiefgelaufen",
      defaultMessage: "Ein unerwarteter Fehler ist aufgetreten",
      errorDetails: "Fehlerdetails",
    },
    error: {
      title: "Fehler",
    },
    chart: {
      noDataAvailable: "Keine Daten verfügbar",
      noDataToDisplay: "Keine Daten zur Anzeige",
    },
    codeQualityFiles: {
      affectedFiles: "Betroffene Dateien",
      andMoreFiles: "... und {{count}} weitere Datei(en)",
    },
    codeQualityList: {
      noIssues: "Keine Probleme gefunden",
    },
    codeQualitySummary: {
      errors: "Fehler",
      files: "Dateien",
      issues: "Probleme",
      of: "von",
      summary: "Zusammenfassung",
    },
    container: {
      noContent: "Kein Inhalt",
    },
    adminForm: {
      advanced: "Weitere Optionen",
      confirmDescription:
        "Diese Änderung lässt sich möglicherweise nicht rückgängig machen.",
    },
    endpointRenderer: {
      cancel: "Abbrechen",
      submit: "Absenden",
      submitting: "Wird gesendet...",
      showResults: "Ergebnisse anzeigen",
      saveChanges: "Änderungen speichern",
      saving: "Wird gespeichert...",
      result: "Ergebnis",
      fixFields: "Prüfe die markierten Felder und versuche es erneut.",
      hiddenInvalid: "Prüfe „{{field}}“. {{reason}}",
      showMeFirst: "Erst ansehen",
    },
    toolUnavailable: {
      permissionTitle: "Hierauf hast du keinen Zugriff",
      permissionMessage:
        "Es gehört zu einem anderen Unternehmen oder deine Rolle darf es nicht öffnen. Bitte den Inhaber um Zugriff.",
      instanceTitle: "Dieses Tool läuft nicht auf dieser Instanz",
      instanceMessage:
        "Es läuft auf einer anderen verbundenen Instanz. Wechsle die Instanz in der Seitenleiste, um es zu öffnen.",
      setupTitle: "Dieses Tool muss erst eingerichtet werden",
      setupMessage:
        "Eine Pflichteinstellung fehlt. Schließe die Einrichtung ab und öffne das Tool dann erneut.",
      unknownTitle: "Dieser Link führt zu keinem Tool",
      unknownMessage: "Der Link ist veraltet oder falsch geschrieben.",
    },
    recordState: {
      loading: "Wird geladen",
      notFoundMessage: "Der Eintrag wurde gelöscht oder der Link ist veraltet.",
      loadFailed: "{{title}} konnte nicht geladen werden",
      serverError:
        "Bei uns ist etwas schiefgelaufen. Versuche es gleich noch einmal.",
      technicalDetails: "Technische Details",
      moreActions: "Weitere Aktionen",
      more: "Mehr",
      confirmCancel: "Abbrechen",
      details: "Details",
      emptyTitle: "Noch keine Einträge",
      copy: "Kopieren",
    },
    formField: {
      requiresContext: "Dieses Feld erfordert Kontext",
    },
    markdown: {
      noContent: "Kein Inhalt",
    },
    pagination: {
      itemsPerPage: "Einträge pro Seite",
      page: "Seite {{current}} von {{total}}",
      previousPage: "Vorherige Seite",
      nextPage: "Nächste Seite",
      showing: "{{start}} bis {{end}} von {{total}}",
    },
    rangeSlider: {
      max: "Max",
      min: "Min",
    },
    toolCall: {
      deniedTitle: "Nichts geändert: {{title}}",
      creditsUsed_one: "{{count}} Credit verwendet",
      creditsUsed_other: "{{count}} Credits verwendet",
      actions: {
        confirm: "Bestätigen",
        deny: "Ablehnen",
        runInBackground: "Im Hintergrund ausführen",
        resumeWhenDone: "Nach Abschluss fortsetzen",
      },
      status: {
        complete: "Abgeschlossen",
        confirmed: "Bestätigt",
        confirmedWakeUp: "Bestätigt (Aktivierung)",
        deferred: "Verschoben",
        denied: "Abgelehnt",
        deniedWakeUp: "Abgelehnt (Aktivierung)",
        stopped: "Gestoppt",
        stillBeingMade: "Wird noch erstellt",
        error: "Fehler",
        preparing: "Wird vorbereitet...",
        executing: "Wird ausgeführt",
        pendingCancellation: "Abbruch ausstehend",
        pendingConfirmation: "Bestätigung ausstehend",
        sentToBackground: "In den Hintergrund verschoben",
        waitingForConfirmation: "Warte auf Bestätigung",
        waitingForConfirmationWakeUp: "Warte auf Bestätigung (Aktivierung)",
        waitingForRemote: "Warte auf Remote",
        wakeUpBackground: "Aktivierung (Hintergrund)",
      },
      messages: {
        confirmationRequired: "Bestätigung erforderlich",
        confirmationRequiredWakeUp: "Bestätigung erforderlich (Aktivierung)",
        deferredResult: "Verschobenes Ergebnis",
        errorLabel: "Fehler",
        executingTool: "Tool wird ausgeführt...",
        noCredits: "Es wurden keine Credits abgebucht.",
        stillBeingMade:
          "Der Auftrag war schon erteilt und lässt sich nicht mehr abbrechen. Die Datei kostet den normalen Preis und erscheint hier, sobald sie fertig ist.",
        nativeInput: "Eingabe",
        nativeResult: "Ergebnis",
      },
    },
    formFields: {
      common: {
        chooseFile: "Datei auswählen",
        enterPhoneNumber: "Telefonnummer eingeben",
        required: "Pflichtfeld",
        selectDate: "Datum auswählen",
        openCalendar: "Kalender öffnen",
        time: "Uhrzeit",
        startDate: "Startdatum",
        endDate: "Enddatum",
        decreaseValue: "Wert verringern",
        increaseValue: "Wert erhöhen",
        unknownFieldType: "Unbekannter Feldtyp",
      },
      entityPicker: {
        clear: "Auswahl für {{label}} löschen",
        change: "Ändern",
        loading: "Lädt...",
        noItems: "Keine Einträge gefunden",
        required: "Pflichtfeld",
        select: "Auswählen...",
        selectLabel: "{{label}} auswählen",
        useToFind: "Mit {{alias}} finden",
      },
      markdownTextarea: {
        edit: "Bearbeiten",
        preview: "Vorschau",
        toolbar: {
          blockquote: "Zitat",
          bold: "Fett",
          bulletList: "Aufzählung",
          code: "Code",
          heading1: "Überschrift 1",
          heading2: "Überschrift 2",
          heading3: "Überschrift 3",
          horizontalRule: "Trennlinie",
          italic: "Kursiv",
          link: "Link",
          linkPrompt: "URL eingeben",
          orderedList: "Nummerierte Liste",
          strike: "Durchgestrichen",
        },
      },
    },
  },
  formErrors: {
    required: "Bitte einen Wert eingeben",
    invalid: "Dieser Wert ist ungültig",
    minLength: "Mindestens {{min}} Zeichen",
    maxLength: "Höchstens {{max}} Zeichen",
    minNumber: "Mindestens {{min}} eingeben",
    maxNumber: "Höchstens {{max}} eingeben",
    minItems: "Mindestens {{min}} hinzufügen",
    email: "Gib eine gültige E-Mail-Adresse ein.",
    url: "Vollständigen Link eingeben, z. B. https://example.com",
    choose: "Bitte auswählen",
    confirm: "Setz hier ein Häkchen, um fortzufahren",
    date: "Dieses Datum gibt es nicht oder es ist unvollständig. Schreib es so: {{example}}.",
  },
  localstorage: {
    noCallback: "Kein Callback für localStorage-Operation bereitgestellt",
  },
  apiUtils: {
    errors: {
      uploadRejected:
        "Der Upload ist zu groß. Entferne oder verkleinere Dateien und versuche es erneut.",
      netFreeBlocked:
        "NetFree hat diese Anfrage blockiert. Wende dich an deine Netzwerkverwaltung.",
      networkPortalBlocked:
        "Dein Netzwerk oder eine WLAN-Anmeldeseite hat diese Anfrage abgefangen. Melde dich im Netzwerk an oder wechsle die Verbindung und versuche es erneut.",
      http_error: "HTTP-Fehler",
      validation_error: "Validierungsfehler",
      internal_error: "Interner Fehler",
      auth_required: "Authentifizierung erforderlich",
      missingUrlParam: 'URL-Parameter "{{param}}" fehlt für {{path}}',
      httpStatus: "Anfrage an {{url}} mit Status {{status}} fehlgeschlagen",
      responseValidation: "Serverantwort ist ungültig: {{error}}",
      malformedResponse: "Fehlerhafte Antwort von {{url}}",
      recordTimeout:
        "Das Laden dieses Eintrags dauert zu lange. Versuch es noch mal.",
      creditRefusalUnread:
        "Für diese Nachricht reichen deine Credits nicht aus.",
      appUpdated:
        "Die Seite wurde aktualisiert, während du sie offen hattest. Lade sie neu, um weiterzumachen.",
      signedOut:
        "Du bist hier nicht mehr angemeldet. Lade die Seite neu und melde dich wieder an.",
      cookiesBlocked:
        "Dein Browser oder eine Erweiterung blockiert die Cookies dieser Seite. Ohne sie kommt nichts bei uns an. Erlaube sie für diese Seite und lade neu.",
      frameCookiesBlocked:
        "Der Chat konnte seine Sitzung nicht speichern. Öffne den Chat direkt in einem neuen Tab oder erlaube Cookies für die Chat-Website und lade diese Seite neu.",
      connectionLost:
        "Die Verbindung ist abgebrochen. Prüf sie und versuch es noch mal.",
      requestFailed: "Anfrage an {{path}} fehlgeschlagen: {{error}}",
      endpointFailed: "{{reason}} — {{path}}: {{error}}",
    },
  },
  mutationForm: {
    post: {
      errors: {
        mutation_failed: {
          title: "Mutation fehlgeschlagen",
        },
        validation_error: {
          title: "Validierungsfehler",
          detail: "Formularprüfung fehlgeschlagen: {{errors}}",
        },
      },
    },
  },
  queryForm: {
    errors: {
      network_failure: "Netzwerkfehler im Formular {{formId}}: {{error}}",
      validation_failed: "Validierung fehlgeschlagen",
      validationFailedDetail:
        "Validierung im Formular {{formId}} fehlgeschlagen: {{error}}",
    },
  },
  store: {
    errors: {
      validation_failed: "Validierung fehlgeschlagen",
      request_failed: "Anfrage fehlgeschlagen",
      mutation_failed: "Mutation fehlgeschlagen",
      unexpected_failure: "Unerwarteter Fehler",
      refetch_failed: "Erneutes Abrufen fehlgeschlagen",
    },
    status: {
      loading_data: "Daten werden geladen...",
      cached_data: "Zwischengespeicherte Daten werden verwendet",
      success: "Erfolgreich",
      mutation_pending: "Mutation ausstehend...",
      mutation_success: "Mutation erfolgreich",
    },
  },
};
