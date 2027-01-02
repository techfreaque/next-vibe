import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    fiveHourQuotas: "KI-Kontingente je fünf Stunden",
    weeklyQuotas: "KI-Kontingente pro Woche",
  },
  tags: { providers: "KI-Anbieter" },
  "claude-code": "Claude Code",
  codex: "Codex",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  list: {
    removeKey: "Schlüssel entfernen",
    models: "Modelle: {{count}}.",
    more: "Weitere Anbieter: {{group}}",
    connected: "Verbunden",
    title: "KI-Anbieter",
    description:
      "Alle KI-Anbieter an einem Ort: Anmeldungen, Kontingente, API-Schlüssel und Guthaben. Was Aufmerksamkeit braucht, steht oben.",
    refresh: "Neu prüfen",
    refreshDescription:
      "Alle Anbieter neu abfragen, statt Werte aus der letzten Minute zu zeigen.",
    subscriptions: "Programmier-Abos auf diesem Server",
    subscriptionsHint:
      "Claude-, Codex- und Antigravity-Konten, auf denen die Agenten des Administrators laufen.",
    servers: "Eigene KI-Server",
    facts: "Standort und Vertrag",
    editFacts: "Standort und Vertrag",
    quotas: "Kontingente",
    keys: "API-Schlüssel",
    writable: "Schlüssel lassen sich hier speichern",
    attention: "Braucht Aufmerksamkeit",
    rules: "Nutzungsregeln",
    back: "Zurück",
    signedOut: "Abgemeldet",
    signedIn: "Angemeldet",
    signIn: "Anmelden",
    signInAgain: "Neu anmelden",
    addAccount: "Konto hinzufügen",
    addKey: "Schlüssel hinzufügen",
    replaceKey: "Schlüssel ersetzen",
    topUp: "Guthaben aufladen",
    moreActions: "Mehr zu {{name}}",
    openAccount: "Konto öffnen",
    readOnly:
      "Dieser Server liest seine Schlüssel aus der Umgebung. Ändere sie dort.",
    balance: "Guthaben {{amount}}",
    credits: "{{amount}} Credits",
    lowBelow: "Niedrig bis {{amount}}",
    pausedUntil: "Pausiert bis {{time}}",
    asOf: "Stand {{time}}",
    search: "Nach Anbieter oder Angebot suchen",
    noMatch: "Kein Anbieter passt zu deiner Suche.",
    states: {
      removed: "Entfernt, bis zum Neustart noch in Gebrauch",
      rejected: "Schlüssel abgelehnt",
      empty: "Guthaben aufgebraucht",
      paused: "Vom Anbieter abgewiesen",
      low: "Guthaben niedrig",
      unreachable: "Nicht erreichbar",
      restart: "Gespeichert, aktiv nach Neustart",
      working: "Funktioniert",
      saved: "Gespeichert, nicht geprüft",
      missing: "Kein Schlüssel",
    },
  },
  key: {
    remove: {
      done: "Schlüssel entfernt. Starte den Server neu, damit er ihn nicht mehr nutzt.",
      submit: "Schlüssel entfernen",
      description:
        "Der Schlüssel wird hier gelöscht. Nach dem nächsten Neustart antworten Modelle nicht mehr, die nur bei diesem Anbieter laufen. Beim Anbieter bleibt der Schlüssel gültig, bis du ihn dort löschst.",
      title: "Anbieter-Schlüssel entfernen",
    },
    bringsSome: "Modelle mit diesem Schlüssel: {{count}}, darunter {{models}}.",
    brings: "Dieser Schlüssel bringt: {{models}}.",
    title: "Anbieter-Schlüssel",
    description:
      "Prüft einen API-Schlüssel beim Anbieter und speichert ihn. Abgelehnte Schlüssel werden nicht gespeichert.",
    envKey: "Einstellung",
    envKeyDescription: "Name der Einstellung, zum Beispiel OPENROUTER_API_KEY.",
    apiKey: "API-Schlüssel",
    apiKeyDescription:
      "Wird vor dem Speichern mit einer kostenlosen Anfrage geprüft.",
    provider: "Anbieter",
    checked: "Vom Anbieter geprüft",
    balance: "Guthaben",
    submit: "Prüfen und speichern",
    checking: "Schlüssel wird geprüft…",
    saved: "Schlüssel gespeichert.",
    savedWorks:
      "{{provider}} hat den Schlüssel angenommen. Er ist gespeichert.",
    savedUnchecked:
      "Der Schlüssel für {{provider}} ist gespeichert. Eine kostenlose Prüfung gibt es hier nicht, erst die erste Anfrage zeigt, ob er funktioniert.",
    restart: "Starte den Server neu, um ihn zu nutzen.",
    restartInSetup:
      "Am Ende der Einrichtung startet der Server neu und nutzt ihn dann. Jetzt musst du nichts weiter tun.",
    getKey: "Schlüssel bei {{provider}} holen",
    errors: {
      unknownProvider: "Zu dieser Einstellung gibt es keinen Anbieter.",
      rejected:
        "{{provider}} hat diesen Schlüssel abgelehnt. Es wurde nichts geändert. Prüfe, ob du ihn vollständig kopiert hast.",
    },
  },
  accounts: {
    title: "Claude-Konten",
    description:
      "Zeigt die Claude-Konten für Agenten, ihr Kontingent und welches Konto der nächste Lauf nutzt.",
    intro:
      "Jeder Lauf nutzt das Konto, das am schnellsten verbraucht werden muss, um bis zu seinem Wochen-Reset 100 % zu erreichen. Ein laufendes Gespräch bleibt auf seinem Konto, solange der Cache warm ist.",
    refresh: "Neu messen",
    refreshDescription:
      "Prüft Konten, deren letzte Messung mindestens eine Stunde alt ist. Kostet pro Konto eine kurze Antwort. Ein Wert von vor einem Reset wird sofort neu geprüft.",
    account: "Konto",
    email: "E-Mail",
    main: "Hauptkonto",
    numbered: "Konto {{number}}",
    add: "Konto hinzufügen",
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
      "Misst Antigravity sofort neu. Claude Code und Codex nur, wenn ihre letzte Messung mindestens eine Stunde zurückliegt. Ein Wert von vor einem Reset wird sofort neu geprüft.",
    weekly: "Woche",
    fiveHour: "Fünf Stunden",
    capturedAt: "Erfasst am",
    snapshotAgeHours: "Alter der Messung in Stunden",
    stale: "Veraltete Messung",
    probeError: "Letzte Kontingentprüfung fehlgeschlagen",
    recommend: "Empfohlener Anbieter",
    unavailable: "Nicht verfügbar",
    windowSummary:
      "{{title}} · {{used}} % verbraucht · Soll {{target}} · Rücksetzung {{reset}}",
    windowReset: "{{title}} · zurückgesetzt, noch nicht gemessen",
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
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Ein Wert fehlt oder ist ungültig.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Der Server ist nicht erreichbar.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um Anbieter zu verwalten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Nur Admins können Anbieter verwalten.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Diesen Anbieter gibt es nicht.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Anbieter konnten nicht geladen oder gespeichert werden.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas Unerwartetes ist schiefgelaufen.",
    },
    unsavedChanges: {
      title: "Nicht gespeichert",
      description: "Du hast ungespeicherte Änderungen.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Einstellungen wurden inzwischen geändert. Lade neu und versuch es noch einmal.",
    },
  },
};
