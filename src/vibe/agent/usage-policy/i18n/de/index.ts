import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  tags: {
    policy: "Nutzungsrichtlinie",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "Heute frei (bis Mitternacht)",
    "burn-until-reset": "Bis Rücksetzung verbrauchen",
    pause: "Quelle pausieren",
    clear: "Ausnahme aufheben",
    none: "Keine",
  },
  reasons: {
    eligible: "Verfügbar",
    paused: "Pausiert",
    unknown: "Kontingent unbekannt",
    exhausted: "Erschöpft",
    reserve: "Eigentümer-Reserve",
    pace: "Über dem Tempo",
    source_weekly_budget: "Wochenbudget der Quelle erreicht",
    source_run_budget: "Lauf-Wertgrenze überschritten",
    grant_required: "Benutzerfreigabe erforderlich",
    grant_denied: "Benutzerfreigabe deaktiviert",
    grant_weekly_budget: "Wöchentliches Benutzerbudget erreicht",
    raw_host_tools_forbidden: "Host-Werkzeuge nur für Eigentümer",
  },
  windows: {
    weekly: "Woche",
    fiveHour: "Fünf Stunden",
  },
  settings: {
    get: {
      title: "Quellen-Nutzungsrichtlinien",
      titleShort: "Nutzungsrichtlinie",
      description:
        "Kontingent-Steuerung pro Quelle, Eigentümer-Reserve, aktive Ausnahmen, Budgets und Benutzerfreigaben anzeigen.",
      success: {
        title: "Richtlinien geladen",
        description: "Quellen-Richtlinien und Benutzerfreigaben geladen.",
      },
      fields: {
        refresh: {
          label: "Kontingente aktualisieren",
          description:
            "Aktuelle Codex- und Antigravity-Stände vor der Auswertung abfragen.",
        },
        policies: { label: "Quellenrichtlinien" },
        grants: { label: "Benutzerfreigaben" },
        recommend: { label: "Empfohlene autonome Quelle" },
        recommendOwnerInteractive: { label: "Empfohlene Eigentümer-Quelle" },
        evaluatedAt: { label: "Ausgewertet am" },
      },
      widget: {
        back: "Zurück",
        refreshButton: "Aktualisieren",
        editPolicy: "Richtlinie bearbeiten",
        setOverride: "Ausnahme",
        manageGrants: "Freigaben",
        configuredSources: "Konfigurierte Quellen",
        activeOverrides: "Aktive Ausnahmen",
        grantedUsers: "Aktive Freigaben",
        recommendedLabel: "Autonome Empfehlung",
        ownerRecommendedLabel: "Eigentümer-Empfehlung",
        unavailable: "Nicht verfügbar",
        usedTargetSummary: "{{used}} % verbraucht / Soll {{target}} %",
        usedNoTargetSummary: "{{used}} % verbraucht",
        ceilingSummary: "Autonome Obergrenze {{ceiling}} %",
        reserveValue: "{{percent}} % Reserve",
        resetDayReserveValue: "{{percent}} % Rücksetztag-Reserve",
        burnHoursValue: "{{hours}} Std. Endspurt",
        overrideActive: "{{mode}} bis {{expiresAt}}",
        overrideNone: "Keine aktive Ausnahme",
        budgetsSummary: "Woche {{weekly}} · Pro Lauf {{perRun}}",
        noLimit: "Kein Limit",
        hostToolsNotice:
          "Benutzerfreigaben erlauben nur Modellzugriff und schalten niemals Host-Werkzeuge oder Repository-Optionen frei.",
        emptyGrants: "Noch keine Benutzerfreigaben eingerichtet.",
        grantAllowed: "Erlaubt",
        grantDenied: "Gesperrt",
        grantBudget: "Wöchentliches Wertlimit: {{budget}}",
        noGrantsYet:
          "Bis zur Einrichtung einer Freigabe darf nur der Instanz-Eigentümer Abonnementquellen nutzen.",
        pausedLabel: "Pausiert",
        enabledLabel: "Steuerung aktiv",
        disabledLabel: "Steuerung inaktiv",
        timezoneLabel: "Zeitzone",
        resetsAtLabel: "Rücksetzung",
        statusLabel: "Status",
        reserveLabel: "Wirksame Reserve",
        overrideLabel: "Aktive Ausnahme",
        budgetsLabel: "Budgets",
      },
    },
    put: {
      title: "Quellenrichtlinie aktualisieren",
      titleShort: "Richtlinie bearbeiten",
      description:
        "Steuerung, Eigentümer-Reserve, Rücksetztag-Reserve, Endspurt-Stunden, Zeitzone und optionale USD-Budgets konfigurieren.",
      success: {
        title: "Richtlinie gespeichert",
        description: "Steuerungs- und Budgetrichtlinie aktualisiert.",
      },
      submit: "Richtlinie speichern",
      fields: {
        source: {
          label: "Quelle",
          description:
            "Quellenkennung (z. B. claude-code, codex, antigravity-google, antigravity-claude).",
        },
        enabled: {
          label: "Steuerung aktiv",
          description:
            "Autonome Nutzung gleichmäßig über Wochen- und Fünf-Stunden-Fenster verteilen.",
        },
        reservePercent: {
          label: "Eigentümer-Reserve (%)",
          description:
            "Anteil, der für direkte interaktive Eigentümer-Anfragen reserviert bleibt (1-100).",
        },
        resetDayReservePercent: {
          label: "Rücksetztag-Reserve (%)",
          description:
            "Optionale niedrigere Reserve nach lokaler Mitternacht am Wochen-Rücksetztag.",
        },
        burnHours: {
          label: "Endspurt-Stunden",
          description:
            "Stunden vor der Wochen-Rücksetzung, in denen die lineare Steuerung bis zur Reserve aufgehoben wird (0-168).",
        },
        timezone: {
          label: "Zeitzone des Eigentümers",
          description:
            "IANA-Zeitzone für Mitternachts-Ablauf und Rücksetztag-Reserve (z. B. Europe/Vienna).",
        },
        maxValuePerRunUsd: {
          label: "Maximalwert pro Lauf (USD)",
          description:
            "Optionale Obergrenze für den Wert eines Laufs zum Listenpreis in US-Dollar.",
        },
        weeklyBudgetUsd: {
          label: "Wöchentliches Wertbudget (USD)",
          description: "Optionales wöchentliches USD-Budget für diese Quelle.",
        },
      },
    },
  },
  override: {
    post: {
      title: "Quellen-Ausnahme setzen",
      titleShort: "Ausnahme setzen",
      description:
        "Quellensteuerung vorübergehend mit free-today, burn-until-reset oder pause überschreiben oder aufheben.",
      success: {
        title: "Ausnahme aktualisiert",
        description: "Die Ausnahme für die Quelle wurde aktualisiert.",
      },
      submit: "Ausnahme anwenden",
      cleared: "Ausnahme für {{source}} aufgehoben.",
      applied: "Ausnahme {{mode}} für {{source}} aktiv bis {{expiresAt}}.",
      fields: {
        source: {
          label: "Quelle",
          description: "Quelle für die Ausnahme.",
        },
        mode: {
          label: "Ausnahmemodus",
          description:
            "free-today endet um lokale Mitternacht oder Rücksetzung; burn-until-reset endet bei Wochen-Rücksetzung; pause blockiert alle Aufrufe; clear hebt auf.",
        },
        override: { label: "Aktive Ausnahme" },
        timezone: { label: "Zeitzone" },
      },
      errors: {
        burnRequiresReset:
          "burn-until-reset kann für {{source}} nicht gesetzt werden: kein zukünftiger Wochen-Rücksetzzeitpunkt vorhanden. Bitte zuerst Kontingente aktualisieren.",
      },
    },
  },
  grants: {
    get: {
      title: "Benutzer-Quellenfreigaben",
      titleShort: "Freigaben",
      description:
        "Benutzerspezifische Quellenfreigaben und optionale Wochenbudgets auflisten.",
      success: {
        title: "Freigaben geladen",
        description: "Benutzerfreigaben wurden geladen.",
      },
      fields: {
        userId: {
          label: "Benutzer-ID",
          description: "Optionaler Benutzer-UUID-Filter.",
        },
        source: {
          label: "Quelle",
          description: "Optionaler Quellenfilter.",
        },
        grants: { label: "Freigaben" },
      },
      widget: {
        back: "Zurück",
        addGrant: "Freigabe setzen",
        revoke: "Entziehen",
        empty: "Keine passenden Benutzerfreigaben gefunden.",
        hostToolsNotice:
          "Freigaben erlauben nur Modellzugriff; Host-Werkzeuge und Repository-Optionen bleiben dem Eigentümer vorbehalten.",
      },
    },
    put: {
      title: "Benutzerfreigabe setzen",
      titleShort: "Freigabe setzen",
      description:
        "Einem Benutzer Zugriff auf eine Quelle mit optionalem wöchentlichem USD-Budget gewähren oder entziehen. Schaltet niemals Host-Werkzeuge frei.",
      success: {
        title: "Freigabe gespeichert",
        description: "Benutzerfreigabe wurde gespeichert.",
      },
      submit: "Freigabe speichern",
      fields: {
        userId: {
          label: "Benutzer-ID",
          description: "UUID des lokalen Benutzers.",
        },
        source: {
          label: "Quelle",
          description: "Quellenkennung (z. B. claude-code oder codex).",
        },
        allowed: {
          label: "Erlaubt",
          description: "Zugriff auf diese Quelle erlauben oder sperren.",
        },
        weeklyValueBudgetUsd: {
          label: "Wöchentliches Wertbudget (USD)",
          description:
            "Optionales wöchentliches Listenwert-Budget in USD für diesen Benutzer.",
        },
      },
      errors: {
        userNotFound: "Benutzer {{userId}} wurde nicht gefunden.",
      },
    },
    delete: {
      title: "Benutzerfreigabe löschen",
      titleShort: "Freigabe löschen",
      description: "Eine Benutzerfreigabe entfernen.",
      success: {
        title: "Freigabe gelöscht",
        description: "Benutzerfreigabe wurde entfernt.",
      },
      submit: "Freigabe löschen",
      fields: {
        userId: {
          label: "Benutzer-ID",
          description: "UUID des Benutzers.",
        },
        source: {
          label: "Quelle",
          description: "Quellenkennung.",
        },
        deleted: { label: "Gelöscht" },
      },
    },
  },
  errors: {
    unknownSource:
      "Unbekannte Quelle '{{source}}'. Gültige Quellen: {{validSources}}.",
    policyUnavailable:
      "Die Nutzungsregeln sind gerade nicht abrufbar. Versuche es erneut, sobald sie wieder verfügbar sind.",
    validation: {
      title: "Validierungsfehler",
      description:
        "Quelle, Steuerungswerte, Zeitzone oder Freigabe-Eingaben prüfen.",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description:
        "Als Instanz-Eigentümer anmelden, um Nutzungsrichtlinien zu verwalten.",
    },
    forbidden: {
      title: "Verboten",
      description:
        "Nur Instanz-Eigentümer dürfen Nutzungsrichtlinien anzeigen oder ändern.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Benutzer oder Richtlinieneintrag wurde nicht gefunden.",
    },
    internal: {
      title: "Richtlinienfehler",
      description:
        "Nutzungsrichtlinie konnte nicht gelesen oder gespeichert werden.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server konnte nicht erreicht werden.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten.",
    },
    unsaved: {
      title: "Ungespeicherte Änderungen",
      description: "Konflikt durch ungespeicherte Änderungen erkannt.",
    },
    conflict: {
      title: "Konflikt",
      description: "Eine widersprüchliche Aktualisierung ist aufgetreten.",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) ist per Ausnahme bis {{overrideExpiry}} pausiert. {{details}}",
      exhausted:
        "Das {{window}}-Kontingent von {{model}} ({{source}}) ist erschöpft ({{used}} % verbraucht, Rücksetzung {{resetsAt}}). {{details}}",
      reserve:
        "Das {{window}}-Kontingent von {{model}} ({{source}}) hat die Eigentümer-Reserve erreicht ({{used}} % verbraucht, {{reserve}} % Reserve, Soll {{target}}, Rücksetzung {{resetsAt}}). Direkte interaktive Eigentümer-Anfragen dürfen die Reserve weiterhin nutzen. {{details}}",
      pace: "Das {{window}}-Kontingent von {{model}} ({{source}}) liegt über dem Soll-Tempo ({{used}} % verbraucht vs. {{target}} Soll, {{reserve}} % Reserve, Rücksetzung {{resetsAt}}). Neue autonome Läufe starten wieder ab {{resumesAt}}. {{details}}",
      unknown:
        "Für {{model}} ({{source}}) liegt kein aktueller Kontingent-Stand für autonome Steuerung vor ({{reserve}} % Reserve). Kontingente aktualisieren oder interaktiv als Eigentümer ausführen. {{details}}",
      probeFailed:
        "Für {{model}} ({{source}}) fehlt ein aktueller Kontingent-Stand für die autonome Steuerung ({{reserve}} % Reserve): Die Live-Prüfung ist mit {{error}} gescheitert. Interaktiv als Eigentümer ausführen oder die CLI reparieren. {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) hat das Wochenbudget erreicht ({{usedUsd}} / {{budgetUsd}}). {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) überschreitet das Lauf-Wertlimit ({{estimatedUsd}} > {{maxUsd}}). {{details}}",
      grantRequired:
        "{{model}} ({{source}}) erfordert eine ausdrückliche Eigentümer-Freigabe für dein Konto.",
      grantDenied:
        "Der Zugriff deines Kontos auf {{model}} ({{source}}) ist durch die Eigentümer-Richtlinie deaktiviert.",
      grantWeeklyBudget:
        "Dein wöchentliches Wertbudget für {{model}} ({{source}}) ist erreicht ({{usedUsd}} / {{budgetUsd}}).",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) darf für Nicht-Eigentümer keine Host-Werkzeuge freischalten.",
      overrideDetail: "Aktive Ausnahme: {{mode}} bis {{expiresAt}}.",
      noOverrideDetail: "Aktive Ausnahme: keine.",
      unavailable: "nicht verfügbar",
    },
    noEligibleRoute: {
      header:
        "Derzeit ist kein installiertes natives Abonnement zulässig: {{summary}}",
      notInstalled: "{{source}}: CLI nicht installiert",
      candidateDetail:
        "{{source}}: {{reason}} (verbraucht {{used}}, Soll {{target}}, Reserve {{reserve}} %, Ausnahme {{override}})",
    },
  },
};
