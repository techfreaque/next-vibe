import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  setup: {
    install: {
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
    status: {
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
          fields: {
            success: "Betriebsstatus",
            installed: "Installiert",
            version: "CLI-Version",
            path: "Installationspfad",
            message: "Statusmeldung",
          },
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
    uninstall: {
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
    update: {
      post: {
        title: "Aktualisieren",
        description: "Aktualisierungs-Endpunkt",
        form: {
          title: "Aktualisierungskonfiguration",
          description: "Aktualisierungsparameter konfigurieren",
        },
        response: {
          title: "Antwort",
          description: "Aktualisierungsantwortdaten",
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
        },
        success: {
          title: "Erfolg",
          description: "Vorgang erfolgreich abgeschlossen",
        },
      },
    },
  },
  request: "Anfrage",
  response: {
    success: "Antwort",
    error: "Fehler",
  },
  auth: {
    errors: {
      userNotFound:
        "Der CLI-Benutzer {{email}} wurde nicht gefunden. Starten Sie die konfigurierte Instanz einmal, um ihre Datenbank einzurichten.",
      databaseError:
        "Datenbankfehler beim Abrufen des CLI-Benutzers: {{error}}",
      authNotAvailable: "Authentifizierung ist nicht verfügbar",
    },
  },
  vibe: {
    noFields: "Keine Felder anzuzeigen",
    startingUp: "Vibe CLI wird gestartet...",
    executeCommand: "Befehl wird ausgeführt",
    executing: "Wird ausgeführt",
    listCommands: "Alle verfügbaren Befehle auflisten",
    output: "Ausgabeformat",
    utils: {
      debug: {
        executionSummary:
          "Ausführung: {{executionSeconds}}s | Overhead: {{overheadSeconds}}s | Gesamt: {{totalSeconds}}s",
      },
    },
    confirmation: {
      prompt:
        "{{toolName}} verlangt eine Bestätigung, bevor es auf {{instanceId}} läuft. Jetzt ausführen? [y/N] ",
    },
    help: {
      title: "Vibe CLI Hilfe",
      description: "Vibe CLI - API-Ausführungstool der nächsten Generation",
      usage: "Verwendung: vibe <befehl> [optionen]",
      commands: "Verfügbare Befehle",
      options: "Optionen",
      examples: "Beispiele",
      locale: "Sprache angeben (en-GLOBAL, de-DE, pl-PL)",
      verbose: "Ausführliche Ausgabe aktivieren",
      target:
        "Ausführungsziel: dev (Standard) oder local (Preview-DB mit --hermes)",
      thea: "Kurzform für --remote (zielt auf die 'thea'-Instanz)",
      remote:
        "Auf einer Remote-Instanz ausführen (Standard: thea). Verbindung wird aus der aktiven DB geladen.",
      site: "Mit einer anderen Site arbeiten (Ordner unter src/_pages), neben der aus .env",
      interactive: "Interaktiven Modus aktivieren",
      yes: "Tools freigeben, die eine Bestätigung verlangen. Auf einer Remote-Instanz Pflicht, wenn keine Terminal-Abfrage möglich ist",
    },
    errors: {
      routeNotFound: "Tool nicht gefunden: {{toolName}}",
      executionFailed: "Ausführung fehlgeschlagen",
      executionFailedDetail: "Ausführung fehlgeschlagen: {{error}}",
      unreadableData:
        "--data ist leer oder kein JSON-Objekt. Es wurde nichts gesendet. Prüfen Sie den Befehl, der den Wert erzeugt.",
      unknownArgs:
        "Unbekannte Option(en): {{args}}. Es wurde nichts gesendet. Die Feldnamen stehen in der Tool-Hilfe.",
      confirmationRequired:
        "{{toolName}} läuft auf {{instanceId}} erst nach Ihrer Bestätigung. Es wurde nichts gesendet. Starten Sie den Befehl mit --yes erneut, um ihn freizugeben.",
      unknownError: "Unbekannter Fehler aufgetreten",
      publicPayloadNotSupported: "Öffentliche Nutzlast nicht unterstützt",
      invalidTokenPayload: "Ungültige Token-Nutzlast",
      invalidToken: "Ungültiges Token",
      signingFailed: "Token-Signierung fehlgeschlagen",
      userNotFound: "Benutzer nicht gefunden",
      authenticationFailed: "Authentifizierung fehlgeschlagen",
      invalidFormat: "Ungültiges Sitzungsformat",
      sessionExpired: "Sitzung abgelaufen",
      notFound: "Sitzung nicht gefunden",
      readFailed: "Sitzung konnte nicht gelesen werden",
      invalidData: "Ungültige Sitzungsdaten",
      writeFailed: "Sitzung konnte nicht geschrieben werden: {{error}}",
      deleteFailed: "Sitzung konnte nicht gelöscht werden: {{error}}",
      storeFailed: "Sitzung konnte nicht gespeichert werden: {{error}}",
      clearFailed: "Sitzung konnte nicht gelöscht werden: {{error}}",
      setLeadIdCookieFailed: "Lead-ID-Cookie konnte nicht gesetzt werden",
      remoteNoToken: "Remote-Sitzung hat kein aktives Token",
      remoteExpired: "Remote-Sitzung abgelaufen",
      remoteNotFound:
        "Keine Remote-Sitzung gefunden. Ausführen: vibe login --target remote",
      remoteReadFailed: "Remote-Sitzung konnte nicht gelesen werden",
      remoteWriteFailed: "Remote-Sitzung konnte nicht geschrieben werden",
      remoteClearFailed: "Remote-Sitzung konnte nicht gelöscht werden",
      remoteNoConnection:
        "Keine aktive Verbindung für Instanz '{{instanceId}}'. Ausführen: vibe connect <url>",
      remoteNotLoggedIn:
        "Nicht am Remote-Host angemeldet. Ausführen: vibe --remote login",
      remoteNoLeadId: "Identität vom Remote-Host konnte nicht abgerufen werden",
      remoteServerError: "Remote-Server-Fehler",
      remoteNotAvailable:
        "Remote-Ausführung ist in diesem Build nicht enthalten",
    },
    endpoints: {
      endpointHandler: {
        error: {
          form_validation_failed: "Formularvalidierung fehlgeschlagen",
          unauthorized: "Nicht autorisierter Zugriff",
          errors: {
            unknown_validation_error: "Unbekannter Validierungsfehler",
            invalid_request_data: "Ungültige Anfragedaten",
            invalid_url_parameters: "Ungültige URL-Parameter",
          },
          general: {
            internal_server_error: "Interner Serverfehler",
          },
        },
      },
      renderers: {
        cliUi: {
          noEndpoint:
            "Diese Funktion ist noch nicht verfügbar. Bitte versuchen Sie es später noch einmal",
          helpHandler: {
            noDescription: "Keine Beschreibung verfügbar",
            flagDataDesc: "Anfragedaten als JSON bereitstellen",
            flagUserTypeDesc: "Benutzertyp angeben (admin, customer, public)",
            flagLocaleDesc: "Locale angeben (en-GLOBAL, de-DE, pl-PL)",
            flagOutputDesc: "Ausgabeformat (pretty, json)",
            flagVerboseDesc: "Ausführliche Ausgabe aktivieren",
            flagDryRunDesc: "Testlauf ohne Ausführung durchführen",
            usageLabel: "Verwendung",
            availableCommandsLabel: "Verfügbare Befehle",
            globalOptionsLabel: "Globale Optionen",
            examplesLabel: "Beispiele",
          },
          widgets: {
            common: {
              noDataAvailable: "Keine Daten verfügbar",
              noIssuesFound: "Keine Probleme gefunden",
              invalidDataFormat: "Ungültiges Datenformat",
              invalidFormType:
                "Formularkontext ist kein Ink-Formularstatus. Interaktive Eingabe kann nicht gerendert werden.",
              info: "Info",
              items: "Elemente",
              andMoreItems: "und {{count}} weitere Elemente",
              affectedFiles: "Betroffene Dateien",
              summary: "Zusammenfassung",
              files: "Dateien",
              issues: "Probleme",
              other: "Andere",
              error: "Fehler",
              errors: "Fehler",
              warning: "Warnung",
              warnings: "Warnungen",
              hints: {
                spaceToToggle: "(Leertaste zum Umschalten)",
                arrowsToChange: "(←/→ zum Ändern)",
                dollarPrompt: "$ ",
                executing: "Wird ausgeführt...",
                tabNextField:
                  "Tab: nächstes Feld | Enter: absenden | q/Esc: beenden",
                ctrlCExitHint: "Drücke Ctrl+C erneut zum Beenden",
                escExitHint: "Drücke Esc erneut zum Beenden",
              },
            },
            pagination: {
              notImplemented:
                "Paginierung nicht für CLI implementiert. Verwenden Sie Filter, um Ergebnisse einzuschränken.",
            },
          },
        },
      },
    },
    interactive: {
      welcome: "Willkommen im Vibe Interaktiven Modus",
      goodbye: "Auf Wiedersehen!",
      help: {
        selectCategory: "Kategorie zum Durchsuchen der Tools wählen",
        selectTool: "Tool zum Anzeigen der Details wählen",
        category: "Kategorie  ",
        method: "Methode  ",
        credits: "Credits  ",
        callAs: "Aufrufen  ",
        fields: "Felder",
        hintsNavSelect: "Pfeile: navigieren | Enter: auswählen | q: beenden",
        hintsNavSelectBack:
          "Pfeile: navigieren | Enter: auswählen | Esc: zurück | q: beenden",
        hintsExecuteBack: "Enter: ausführen | Esc: zurück | q: beenden",
        hintsBack: "Enter/Esc: zurück | q: beenden",
        success: "Erfolg",
        error: "Fehler",
        result: "Ergebnis",
      },
      navigation: {
        rootName: "Wurzel",
        directoryIcon: "📁",
        upIcon: "⬆️",
        goUp: "Nach oben",
        routeIcon: "🔗",
        routes: "Routen",
        settingsIcon: "⚙️",
        settings: "Einstellungen",
        exitIcon: "🚪",
        exit: "Beenden",
        navigate: "Navigieren",
        route: "Route",
        method: "Methode",
        description: "Beschreibung",
        noDefinition: "Keine Definition gefunden",
        executionFailed: "Ausführung fehlgeschlagen",
        executeAnother: "Weitere ausführen",
        selectLocale: "Sprache wählen",
        englishGlobal: "Englisch (Global)",
        requestData: "Anfragedaten",
        urlParameters: "URL-Parameter",
        preview: "Vorschau",
        executeWithParams: "Mit Parametern ausführen",
        navigationError: "Navigationsfehler",
        chooseSettingToModify: "Einstellung zum Ändern wählen",
        outputFormatCurrent: "Ausgabeformat (aktuell",
        verboseModeCurrent: "Ausführlicher Modus (aktuell",
        localeCurrent: "Sprache (aktuell",
        backToMainMenu: "Zurück zum Hauptmenü",
        chooseOutputFormat: "Ausgabeformat wählen",
        prettyFormatted: "Hübsch formatiert",
        jsonRaw: "JSON (Roh)",
        enableVerboseOutput: "Ausführliche Ausgabe aktivieren",
        chooseLocale: "Sprache wählen",
        german: "Deutsch",
        polish: "Polnisch",
        settingUpdated: "Einstellung erfolgreich aktualisiert",
        viewAllRoutes: "Alle Routen anzeigen",
        selectRoute: "Wählen Sie eine Route zur Ausführung",
        backToNavigation: "Zurück zur Navigation",
      },
    },
  },
};
