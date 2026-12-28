import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { providers: "KI-Anbieter" },
  list: {
    title: "KI-Anbieter",
    description:
      "Alle KI-Anbieter an einem Ort: Anmeldungen, Kontingente, API-Schlüssel und Guthaben. Was Aufmerksamkeit braucht, steht oben.",
    refresh: "Neu prüfen",
    refreshDescription:
      "Alle Anbieter neu abfragen, statt Werte aus der letzten Minute zu zeigen.",
    subscriptions: "Abos",
    quotas: "Kontingente",
    keys: "API-Schlüssel",
    writable: "Schlüssel lassen sich hier speichern",
    attention: "Braucht Aufmerksamkeit",
    rules: "Nutzungsregeln",
    back: "Zurück",
    notInstalled: "Auf diesem Server nicht installiert",
    signedOut: "Abgemeldet",
    signedIn: "Angemeldet",
    signIn: "Anmelden",
    signInAgain: "Neu anmelden",
    addAccount: "Konto hinzufügen",
    addKey: "Schlüssel hinzufügen",
    replaceKey: "Schlüssel ersetzen",
    openAccount: "Konto öffnen",
    readOnly:
      "Dieser Server liest seine Schlüssel aus der Umgebung. Ändere sie dort.",
    balance: "Guthaben {{amount}}",
    credits: "{{amount}} Credits",
    lowBelow: "Niedrig unter {{amount}}",
    pausedUntil: "Pausiert bis {{time}}",
    asOf: "Stand {{time}}",
    states: {
      rejected: "Schlüssel abgelehnt",
      empty: "Guthaben aufgebraucht",
      paused: "Vom Anbieter abgewiesen",
      low: "Guthaben niedrig",
      unreachable: "Nicht erreichbar",
      restart: "Gespeichert, aktiv nach Neustart",
      working: "Funktioniert",
      saved: "Gespeichert, keine kostenlose Prüfung",
      missing: "Kein Schlüssel",
    },
  },
  key: {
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
    saved: "Schlüssel gespeichert.",
    savedWorks:
      "{{provider}} hat den Schlüssel angenommen. Er ist gespeichert.",
    savedUnchecked:
      "Der Schlüssel für {{provider}} ist gespeichert. Eine kostenlose Prüfung gibt es hier nicht, erst die erste Anfrage zeigt, ob er funktioniert.",
    restart: "Starte den Server neu, um ihn zu nutzen.",
    getKey: "Schlüssel bei {{provider}} holen",
    errors: {
      unknownProvider: "Zu dieser Einstellung gibt es keinen Anbieter.",
      rejected:
        "{{provider}} hat diesen Schlüssel abgelehnt. Es wurde nichts geändert. Prüfe, ob du ihn vollständig kopiert hast.",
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
