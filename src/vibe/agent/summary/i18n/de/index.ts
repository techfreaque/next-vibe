import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  modelsNote:
    "{{total}} mit allen Anbietern. Die Stimmen einer Engine zählen einmal.",
  get: {
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Melde dich an, um das zu sehen",
      },
      forbidden: {
        title: "Verboten",
        description: "Du darfst das nicht öffnen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Die angeforderte Ressource wurde nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Beim Abrufen das Skille ist ein Fehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt mit dem aktuellen Zustand ist aufgetreten",
      },
    },
  },
  title: "KI-Übersicht",
  description: "Was zu tun ist, wer KI nutzt und was sie kostet.",
  models: "Nutzbare Modelle",
  providers: "Verbundene Anbieter",
  skills: "Veröffentlichte Community-Skills",
  conversations: "Neue Chats",
  reported: "Gemeldete Skills",
  clear: "Keine gemeldeten Skills.",
  unavailable: "Moderationsstatus nicht verfügbar.",
  failed: "KI-Aktivität konnte nicht geladen werden.",
  moderation: "Moderation",
  reportedTotal: "Gemeldete Skills: {{count}}",
  reviewSkills: "Gemeldete Skills prüfen",
  reviewChats: "Chatmoderation öffnen",
  conversationActivity: "Neue Chats",
  needsYou: "Zu erledigen, letzte 24 Stunden",
  nothingToDo: "Alles läuft. Es gibt nichts zu tun.",
  noProvider: "Kein KI-Anbieter verbunden",
  noProviderHint: "Verbinde einen, damit alle loslegen können.",
  openProviders: "Anbieter öffnen",
  providerHint: {
    key: "Gib einen neuen Schlüssel ein.",
    balance: "Lade das Guthaben auf.",
    account: "Prüfe dort Guthaben und Limits deines Kontos.",
  },
  failedAnswers: "Fehlgeschlagene Antworten",
  failedAccount:
    "Ein Anbieter lehnt dein Konto ab. Fehlgeschlagene Antworten: {{count}}",
  failedAccountOf:
    "{{provider}} lehnt dein Konto ab. Fehlgeschlagene Antworten: {{count}}",
  failedProviderUnknown:
    "Welcher Anbieter es war, wurde nicht gespeichert. Prüfe das Guthaben bei jedem.",
  failedAgentAccount:
    "Ein Programmier-Konto darf ein Modell nicht nutzen. Fehlgeschlagene Antworten: {{count}}",
  failedNotSaved: "Antworten, die nicht gespeichert wurden: {{count}}",
  openErrors: "Fehlerberichte öffnen",
  failedError: "Antworten mit Fehler beendet: {{count}}",
  failedRefused:
    "Von den Regeln eines Anbieters abgelehnte Anfragen: {{count}}",
  failedMostly: "Vor allem {{models}}.",
  failedLast: "Zuletzt {{when}}.",
  moreToDo: "Weitere Punkte: {{count}}",
  openFailed: "Antworten zeigen",
  openModels: "Modelle öffnen",
  failures: {
    days: "Ein Tag geht von Mitternacht bis Mitternacht UTC, Uhrzeiten stehen in deiner Zeitzone.",
    title: "Fehlgeschlagene Antworten",
    description:
      "Welche Antworten fehlgeschlagen sind, wann, mit welchem Modell und warum.",
    all: "Alle",
    kind: "Was passiert ist",
    kindHint: "Nur Antworten zeigen, die so fehlgeschlagen sind.",
    at: "Zeit",
    model: "Modell",
    provider: "Anbieter",
    reason: "Grund",
    total: "Fehlgeschlagen",
    last: "Zuletzt",
    byModel: "Nach Modell",
    answers: "Die Antworten",
    reasonsList: "Was fehlschlug und warum",
    next: "Nächster Schritt",
    shown: "Angezeigt wurde: „{{text}}“",
    advice: {
      agentAccount: "Melde ein Konto an, dessen Abo dieses Modell enthält.",
      errorLog: "Sieh in den Fehlerberichten dieser Installation nach.",
      passed: "Erledigt sich von selbst.",
      account: "Prüfe Guthaben und Limits beim Anbieter.",
      otherModel: "Biete ein anderes Modell an.",
      wait: "Erledigt sich von selbst. Bleibt es, biete ein anderes Modell an.",
    },
    notRecorded: "Nicht gespeichert",
    none: "In diesem Zeitraum ist keine Antwort fehlgeschlagen.",
    said: "Der Anbieter schrieb: „{{text}}“",
    kinds: {
      account: "Konto abgelehnt",
      error: "Fehler",
      refused: "Anfrage abgelehnt",
    },
    reasons: {
      agentStopped:
        "Der Programmier-Agent wurde mitten in der Antwort beendet.",
      planLimit: "Das Abo des Programmier-Agenten hat sein Limit erreicht.",
      notInPlan:
        "Das Konto des Programmier-Agenten darf dieses Modell nicht nutzen.",
      account:
        "Der Anbieter hat dein Konto abgelehnt, meist wegen Guthaben oder Limit.",
      paused: "Der Anbieter hat diese Modellgruppe für dein Konto pausiert.",
      modelDown: "Der Anbieter konnte dieses Modell nicht ausführen.",
      busy: "Der Anbieter war überlastet.",
      connection: "Die Verbindung zum Anbieter ist abgebrochen.",
      empty: "Das Modell hat aufgehört, ohne etwas zu schreiben.",
      outputLimit:
        "Das Modell hat seine Länge verbraucht, bevor es eine Antwort geschrieben hat.",
      invalid: "Der Anbieter hat die Anfrage als ungültig abgewiesen.",
      refused:
        "Der Anbieter hat die Anfrage nach seinen eigenen Regeln abgelehnt.",
      notSaved: "Die Antwort ließ sich nicht in der Datenbank speichern.",
      timeout: "Der Anbieter hat zu lange nicht geantwortet.",
      restart:
        "Der Server ist während der Antwort ausgefallen oder neu gestartet.",
      unknown: "Der Anbieter hat keinen Grund genannt.",
    },
  },
};
