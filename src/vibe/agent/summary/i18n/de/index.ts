import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
  conversations: "Neue Unterhaltungen",
  reported: "Gemeldete Skills",
  clear: "Keine gemeldeten Skills.",
  unavailable: "Moderationsstatus nicht verfügbar.",
  failed: "KI-Aktivität konnte nicht geladen werden.",
  moderation: "Moderation",
  reportedTotal: "Gemeldete Skills: {{count}}",
  reviewSkills: "Gemeldete Skills prüfen",
  reviewChats: "Chatmoderation öffnen",
  conversationActivity: "Neue Unterhaltungen",
  needsYou: "Zu erledigen",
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
    "Antworten abgebrochen, weil ein Anbieter dein Konto ablehnt: {{count}}",
  failedError: "Antworten mit Fehler beendet: {{count}}",
  failedErrorHint:
    "Den Grund zeigt das Fehlerprotokoll. Hört es nicht auf, biete ein anderes Modell an.",
  otherModels: "Andere Modelle",
  openErrorLog: "Fehlerprotokoll öffnen",
  failedRefused:
    "Von den Regeln eines Anbieters abgelehnte Anfragen: {{count}}",
  failedRefusedHint: "Biete dafür ein anderes Modell an.",
  openModels: "Modelle öffnen",
};
