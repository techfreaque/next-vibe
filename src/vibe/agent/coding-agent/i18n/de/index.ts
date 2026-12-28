import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "Inaktiv",
  running: "Läuft",
  completed: "Abgeschlossen",
  interrupted: "Unterbrochen",
  failed: "Fehlgeschlagen",
  "read-only": "Schreibgeschützt",
  "workspace-write": "Schreibzugriff im Projekt",
  "danger-full-access": "Vollzugriff",
  start: "Gestartet",
  message: "Nachricht",
  tool: "Werkzeugaktivität",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "Coding-Agenten verfolgen",
      description:
        "Die CLI streamt Agentenereignisse als JSON-Zeilen. Mit einer Cursor-Abfrage lassen sich Ereignisse auf jeder Oberfläche nachlesen.",
      all: "Alle Agenten",
      since: "Nach Cursor",
      sinceDescription:
        "Letzten zurückgegebenen Cursor zum Fortsetzen verwenden. Mit 0 beginnt die Abfrage beim ersten Ereignis.",
      poll: "Einmal abfragen",
      pollDescription: "Eine Seite mit Folgecursor abrufen und beenden.",
      events: "Ereignisse",
      cursor: "Cursor",
      nextCursor: "Folgecursor",
      more: "Weitere Ereignisse verfügbar",
      turnId: "Runden-ID",
      at: "Zeitpunkt",
      type: "Ereignis",
      text: "Nachricht oder Werkzeugaktivität",
      invalidFilter: "Wähle einen Agentennamen oder alle Agenten.",
      readFailed: "Das Ereignisprotokoll der Coding-Agenten ist nicht lesbar.",
    },
    accounts: {
      title: "Claude-Konten",
      description:
        "Zeigt die Claude-Konten für Agenten, ihr Kontingent und welches Konto der nächste Lauf nutzt.",
      intro:
        "Jeder Lauf nutzt das Konto, das am schnellsten verbraucht werden muss, um bis zu seinem Wochen-Reset 100 % zu erreichen. Ein laufendes Gespräch bleibt auf seinem Konto, solange der Cache warm ist.",
      refresh: "Neu messen",
      refreshDescription:
        "Prüft Konten, deren letzte Messung mindestens eine Stunde alt ist. Kostet pro Konto eine kurze Antwort.",
      account: "Konto",
      email: "E-Mail",
      main: "Hauptkonto",
      numbered: "Konto {{number}}",
      add: "Konto hinzufügen",
      back: "Zurück",
      next: "Als Nächstes dran",
      signedOut: "Nicht angemeldet",
      signInAgain: "Erneut anmelden",
      unmeasured: "In der letzten Stunde nicht gemessen.",
      providers: {
        "claude-code": "Claude Code",
        codex: "Codex",
        antigravity: "Antigravity",
      },
      signIn: {
        newLink: "Neuen Link holen",
        titleFor: "Bei {{provider}} anmelden",
        provider: "Abo",
        providerDescription:
          "Bei welchem Abo du dich anmeldest. Leer bedeutet Claude Code.",
        finish: "Anmeldung abschließen",
        finishDescription:
          "Für Codex: setzen, nachdem der Code auf der Website eingegeben wurde.",
        introSingle:
          "Du bekommst einen Link, über den du dich mit deinem Konto anmeldest. Bist du schon angemeldet, ersetzt die neue Anmeldung die alte.",
        stepOpenSingle: "1. Öffne den Link und melde dich an.",
        userCode: "Code für die Website",
        stepUserCode: "2. Gib diesen Code auf der Seite ein:",
        stepReturn: "3. Komm hierher zurück, sobald die Seite fertig meldet.",
        signedInButton: "Ich habe mich angemeldet",
        title: "Bei einem Abo anmelden",
        description:
          "Meldet dich bei Claude, Codex oder Antigravity an oder fügt ein Claude-Konto hinzu. Ohne Code gibt es einen Link. Danach mit dem Code aus dem Browser erneut aufrufen, bei Codex mit finish.",
        accountDescription:
          "Nummer des Kontos, das neu angemeldet wird. Leer lassen, um ein neues hinzuzufügen.",
        intro:
          "Du bekommst einen Link, über den du dich mit dem neuen Konto anmeldest. Deine anderen Konten bleiben angemeldet.",
        getLink: "Anmeldelink holen",
        gettingLink: "Link wird geholt…",
        stepOpen:
          "1. Öffne den Link und melde dich mit dem Konto an, das du hinzufügen willst.",
        openLink: "Anmeldeseite öffnen",
        stepCode: "2. Kopiere den Code von der Seite und füge ihn hier ein.",
        code: "Code",
        codeDescription:
          "Der Code aus dem Browser. Er gilt einmal und nur für den letzten Link.",
        done: "{{account}} ist angemeldet. Die nächsten Läufe können das Konto nutzen.",
      },
      remove: {
        title: "Claude-Konto entfernen",
        description:
          "Meldet das Konto auf diesem Rechner ab und löscht seine gespeicherten Agenten-Sitzungen. Chats bleiben erhalten.",
        accountDescription: "Nummer des Kontos, das entfernt wird.",
        submit: "Entfernen",
        done: "Konto entfernt.",
      },
      errors: {
        waiting:
          "Die Anmeldung ist noch nicht abgeschlossen. Gib den Code auf der Seite ein und versuch es dann noch einmal.",
        unsupported:
          "Unter Windows funktioniert die Anmeldung hier nicht. Starte den Server unter Linux oder macOS.",
        noCli:
          "{{provider}} ist auf diesem Rechner nicht installiert. Installiere es zuerst.",
        mainAccount:
          "Das Hauptkonto ist schon angemeldet. Zum Wechseln `claude auth login` im Terminal ausführen.",
        unknownAccount: "Dieses Konto gibt es nicht.",
        noLink: "{{provider}} hat keinen Anmeldelink geliefert. {{detail}}",
        expired: "Dieser Anmeldelink ist abgelaufen. Hol dir einen neuen.",
        rejected:
          "Anmeldung fehlgeschlagen. {{detail}} Hol dir einen neuen Link und versuche es noch einmal.",
        duplicate:
          "{{email}} ist bereits angemeldet. Wechsle im Browser zuerst zum anderen Claude-Konto.",
      },
    },
    usage: {
      title: "Kontingente der Coding-Agenten",
      description:
        "Prüfe Wochen- und Fünf-Stunden-Kontingente, Rücksetzzeiten und Sollwerte. Die Empfehlung zeigt das größte verbleibende Wochenkontingent.",
      refresh: "Kontingente aktualisieren",
      refreshDescription:
        "Misst Antigravity sofort neu. Claude Code und Codex nur, wenn ihre letzte Messung mindestens eine Stunde zurückliegt.",
      weekly: "Woche",
      fiveHour: "Fünf Stunden",
      capturedAt: "Erfasst am",
      snapshotAgeHours: "Alter der Messung in Stunden",
      stale: "Veraltete Messung",
      probeError: "Letzte Kontingentprüfung fehlgeschlagen",
      probeErrorSummary: "Kontingentprüfung fehlgeschlagen: {{error}}",
      recommend: "Empfohlener Anbieter",
      unavailable: "Nicht verfügbar",
      windowSummary:
        "{{title}} · {{used}} % verbraucht · Soll {{target}} · Rücksetzung {{reset}}",
      windowSummaryNoTarget:
        "{{title}} · {{used}} % verbraucht · Rücksetzung {{reset}}",
      snapshot: "Erfasst am {{at}}",
      recommended: "Größtes verbleibendes Wochenkontingent: {{provider}}",
      recommendOwner: "Empfehlung für Eigentümer",
      recommendedOwner: "Interaktive Eigentümer-Empfehlung: {{provider}}",
      evaluatedAt: "Ausgewertet am",
      policy: "Steuerungsrichtlinie",
      reserve: "Eigentümer-Reserve",
      reserveSummary: "{{percent}} % Reserve",
      override: "Aktive Ausnahme",
      overrideActive: "{{mode}} bis {{expiresAt}}",
      overrideNone: "Keine",
      status: "Status",
      ceiling: "Autonome Obergrenze {{ceiling}} %",
      manageProviders: "KI-Anbieter",
      managePolicy: "Richtlinien",
      overrideModes: {
        "free-today": "Heute frei",
        "burn-until-reset": "Bis Rücksetzung verbrauchen",
        pause: "Pausiert",
      },
      reasons: {
        eligible: "Verfügbar",
        paused: "Pausiert",
        unknown: "Kontingent unbekannt",
        exhausted: "Erschöpft",
        reserve: "Eigentümer-Reserve",
        pace: "Über dem Tempo",
        source_weekly_budget: "Wochenbudget erreicht",
      },
    },
    tags: {
      tasks: "Aufgaben",
    },
    run: {
      post: {
        standaloneNotice:
          "Der Agent lief eigenständig. Die App hat für diesen Lauf weder einen Chat gespeichert noch die Nutzung erfasst.",
        title: "Coding-Agent ausführen",
        titleShort: "Coding-Agent",
        dynamicTitle: "Coding-Agent: {{prompt}}",
        description:
          "Starte Claude Code, OpenCode, Codex oder Antigravity. Claude Code, Codex und Antigravity setzen ihre Sitzung unter demselben Namen fort. interactiveMode=true öffnet ein Terminal.",
        fields: {
          name: {
            label: "Agentenname",
            description:
              "Optionaler dauerhafter Name (1 bis 40 Buchstaben, Ziffern, Binde- oder Unterstriche). Derselbe Name setzt das Gespräch fort.",
          },
          prompt: {
            label: "Aufgabe",
            description:
              "Aufgabe oder Frage für den Coding-Agent. Dateipfade, Kontext und erwartete Prüfung angeben.",
          },
          promptFile: {
            label: "Aufgabendatei",
            description:
              "Pfad zu einer Aufgabendatei relativ zum Arbeitsverzeichnis. Alternative zum direkten Prompt.",
          },
          provider: {
            label: "Anbieter",
            description:
              "Welches CLI genutzt wird: claude-code, open-code, codex oder antigravity. Standard ist codex für neue benannte Agenten und claude-code für unbenannte Läufe.",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "Modell",
            description:
              "Modell-ID des Anbieters. Leer lassen für Standard (Antigravity nutzt Gemini 4 Neon High; Codex nutzt gpt-6.2-sol).",
          },
          effort: {
            label: "Denktiefe",
            description:
              "Denktiefe für Codex oder Antigravity (z. B. low, medium, high).",
          },
          sandbox: {
            label: "Codex-Sandbox",
            description:
              "Dateisystem-Sandbox für Codex (read-only, workspace-write oder danger-full-access).",
          },
          cwd: {
            label: "Arbeitsverzeichnis",
            description:
              "Verzeichnis, in dem der Agent arbeitet. Standard ist das aktuelle Verzeichnis.",
          },
          fresh: {
            label: "Neu starten",
            description:
              "Neues Gespräch beginnen, statt den gespeicherten Verlauf dieses Agenten fortzusetzen.",
          },
          taskTitle: {
            label: "Aufgabentitel",
            description:
              "Kurzer Titel zur Archivierung. Wird automatisch aus der Aufgabe erzeugt, falls leer.",
          },
          interactiveMode: {
            label: "Interaktiver Modus",
            description:
              "false (STANDARD): läuft headless und liefert die Ausgabe zurück. true: öffnet ein Terminal-Fenster für eine Live-Sitzung.",
          },
          output: {
            label: "Ausgabe",
            description:
              "Antwort oder kombinierter stdout des Coding-Agents. Leer, wenn im Hintergrund gestartet.",
          },
          durationMs: {
            label: "Dauer (ms)",
            description: "Gesamte Laufzeit des Prozesses.",
          },
          threadId: {
            label: "Gesprächs-ID",
            description:
              "Gespeicherte Thread- oder Sitzungs-ID zum Fortsetzen eines benannten Agenten.",
          },
          status: {
            label: "Status",
            description: "Ergebnis des Agenten-Durchlaufs.",
          },
          taskId: {
            label: "Aufgaben-ID",
            description:
              "Im interaktiven Modus: die Tracking-ID. Das Ergebnis wird automatisch zurückgeliefert.",
          },
          hint: {
            label: "Hinweis",
            description: "Hinweis für die KI zur Lieferung des Ergebnisses.",
          },
        },
        errors: {
          validation: {
            title: "Validierungsfehler",
            description:
              "Ungültige Eingabe. Agentenname, Aufgabe und Optionen prüfen.",
          },
          unauthorized: {
            title: "Nicht autorisiert",
            description:
              "Anmeldung erforderlich. Admin-Konto oder CLI-Anmeldung prüfen.",
          },
          internal: {
            title: "Ausführung fehlgeschlagen",
            description:
              "Coding-Agent-Prozess konnte nicht gestartet werden oder ist abgestürzt.",
          },
          binaryMissing: {
            title:
              "{{bin}} ist auf dieser Instanz nicht installiert. Installieren oder anderen Anbieter wählen.",
            description:
              "Die CLI des Coding-Agents liegt nicht im PATH dieses Servers.",
          },
          internalExitCode: {
            title: "Ausführung fehlgeschlagen (Exit {{exitCode}})",
            description:
              "Coding-Agent-Prozess wurde mit einem Fehlercode beendet.",
          },
          forbidden: {
            title: "Verboten",
            description:
              "Zugriff verweigert. Berechtigungen beim Anbieter prüfen.",
          },
          notFound: {
            title: "Nicht gefunden",
            description:
              "Agent, Aufgabendatei oder Arbeitsverzeichnis nicht gefunden.",
          },
          vibeCoderRedirect: {
            title: "Stattdessen ai-run mit vibe-coder verwenden",
            description:
              "Coding-Agent ist auf vibe-coder gesetzt. Verwende das ai-run-Tool mit dem vibe-coder-Skill.",
          },
          network: {
            title: "Netzwerkfehler",
            description:
              "Anbieter oder Coding-Agent ist derzeit nicht erreichbar.",
          },
          unknown: {
            title: "Unbekannter Fehler",
            description: "Unerwarteter Fehler während der Ausführung.",
          },
          unsaved: {
            title: "Ungespeicherte Änderungen",
            description: "Konflikt durch ungespeicherte Änderungen erkannt.",
          },
          conflict: {
            title: "Konflikt",
            description:
              "Unter diesem Namen läuft bereits ein Agent, oder das gespeicherte Gespräch nutzt einen anderen Anbieter.",
          },
          detail: "Agentenaktion fehlgeschlagen: {{detail}}",
        },
        backButton: {
          label: "Zurück",
        },
        submitButton: {
          label: "Starten",
          loadingText: "Läuft...",
        },
        success: {
          title: "Coding-Agent abgeschlossen",
          description:
            "Coding-Agent erfolgreich beendet. Falls die Ausgabe leer ist, wird das Ergebnis im Thread nachgeliefert.",
        },
        widget: {
          runningBatch: "Läuft...",
          runningInteractive: "Interaktive Terminal-Sitzung wird gestartet...",
          escalated:
            "Läuft im Hintergrund. Das Ergebnis wird nach Abschluss geliefert.",
          taskIdLabel: "Aufgaben-ID",
          outputLabel: "Ausgabe",
          interactiveSessionLaunched:
            "Interaktive Sitzung im Terminal gestartet.",
          copyOutput: "Kopieren",
          copied: "Kopiert!",
          interactive: "Interaktiv",
          emptyPromptHint: "Prompt eingeben, um den Coding-Agent zu starten",
          agentNamePlaceholder: "Agentenname (optional)",
        },
      },
    },
    say: {
      post: {
        title: "Coding-Agent steuern",
        titleShort: "Agent steuern",
        description:
          "Gib einem laufenden Agenten Anweisungen. Codex und Antigravity erhalten sie noch im laufenden Durchgang. Kann gerade kein Durchgang sie annehmen, und bei Claude Code immer, warten sie auf den nächsten Start unter diesem Namen.",
        success: {
          title: "Nachricht zugestellt",
          description:
            "Steuerungsnachricht an den laufenden Agenten übergeben.",
        },
        fields: {
          message: {
            label: "Nachricht",
            description: "Anweisung für den laufenden Durchlauf.",
          },
          messageFile: {
            label: "Nachrichtendatei",
            description:
              "Pfad zu einer Datei mit der Nachricht, relativ zum Arbeitsverzeichnis.",
          },
          queued: { label: "Für die nächste Runde gespeichert" },
          delivered: {
            label: "Zugestellt",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "Coding-Agent unterbrechen",
        titleShort: "Agent unterbrechen",
        description:
          "Brich eine laufende Runde in Codex, Antigravity oder Claude Code ab. Unter demselben Namen kannst du sie später fortsetzen.",
        success: {
          title: "Unterbrechung angefordert",
          description: "Unterbrechungssignal an den Coding-Agent übermittelt.",
        },
        fields: {
          interrupted: {
            label: "Unterbrechung gesendet",
          },
          noInterrupt: {
            label: "Kein laufender Durchlauf",
          },
        },
      },
    },
    list: {
      post: {
        title: "Coding-Agenten anzeigen",
        titleShort: "Agenten anzeigen",
        description:
          "Zeige laufende und gespeicherte Agenten. Mit --name=<name> --lines=0 rufst du die letzte Abschlussantwort ohne Protokoll ab.",
        success: {
          title: "Agenten geladen",
          description: "Aktive und gespeicherte Coding-Agenten geladen.",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "Agenten",
          },
          noAgents: {
            label: "Noch keine dauerhaften Coding-Agenten.",
          },
          lines: {
            label: "Protokollzeilen",
            description:
              "Mit einem Agentennamen und dem Wert 0 erhältst du die letzte Abschlussantwort ohne Protokoll.",
          },
          tail: {
            label: "Letzte Protokollzeilen",
          },
          emptyTail: {
            label: "Das Protokoll ist leer.",
          },
          lastMessage: {
            label: "Letzte Antwort",
          },
          lastError: {
            label: "Letzter Fehler",
          },
          startedAt: {
            label: "Startzeit",
          },
          finishedAt: {
            label: "Endzeit",
          },
        },
      },
    },
  },
};
