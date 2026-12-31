import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  snapshot: "Stand: {{date}}",
  reviewErrors: "Fehler prüfen",
  reviewTasks: "Fehlgeschlagene Aufgaben prüfen",
  reviewConnections: "Verbindungen prüfen",
  title: "Betriebsübersicht",
  description:
    "Prüfen Sie offene Fehler, fehlgeschlagene Aufgaben und verbundene Instanzen.",
  errors: "Offene Fehlerklassen",
  tasks: "Fehlgeschlagene Aufgaben",
  connections: "Gestörte Verbindungen",
  errorAlert: "Offene Fehlerklassen ohne Warnungen ({{count}})",
  taskAlert: "Fehlgeschlagene geplante Aufgaben ({{count}})",
  connectionAlert: "Verbindungen mit Handlungsbedarf ({{count}})",
  attention: "Handlungsbedarf",
  clear: "Bei diesen Prüfungen sind keine Probleme offen.",
  unavailable: "Einige Statusprüfungen sind nicht verfügbar.",
  recent: "Letzte Aktivitäten",
  loading: "Systemzustand wird geladen",
  retry: "Erneut versuchen",
  figures: {
    errorsOverTime: "Fehler im Zeitverlauf",
    errorsAttention: "Fehler, die Aufmerksamkeit brauchen",
    recentUnresolved: "Offene Fehlergruppen der letzten Stunde",
    occurrences: "Protokollierte Fehler und Warnungen",
    onlyOpen: "Nur solche, die noch niemand gelöst hat",
    withoutWarnings: "Ohne Warnungen",
  },
};
