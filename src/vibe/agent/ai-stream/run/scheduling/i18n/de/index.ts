import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Hintergrundagent",
  description:
    "Hauptthread festlegen, wiederkehrenden Prompt planen oder einen registrierten Job einreihen.",
  setup: "Konfiguration",
  setupDescription: "Wähle für action den Wert main, schedule oder job.",
  threadId: "Thread-ID",
  scheduleId: "Zeitplan-ID",
  executionId: "Ausführungs-ID",
  failure: "Einrichtung fehlgeschlagen",
  failureDescription:
    "Prüfe die Konfiguration und den Zugriff auf den ausgewählten Thread.",
  saved: "Gespeichert",
  savedDescription:
    "Die Einstellungen des Hintergrundagenten sind gespeichert.",
};
