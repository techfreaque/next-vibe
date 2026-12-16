import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Betriebsübersicht",
  description:
    "Offene Projektaufgaben, Coding-Agenten, Kontingente und ungelöste Protokolleinträge für die Betriebsrunde abrufen.",
  read: "Übersicht abrufen",
  instance: "Instanz für Projekte und Protokolle",
  instanceDescription: "Leer lassen, um diese Instanz abzufragen.",
  refresh: "Kontingente aktualisieren",
  refreshDescription:
    "Neue Messwerte abrufen, wenn die gespeicherten Werte veraltet sind.",
  snapshot: "Übersicht",
  tasks: "Offene Projektaufgaben",
  agents: "Aktive Coding-Agenten",
  quota: "Abo-Kontingente",
  errors: "Offene Protokolleinträge",
  errorDescription:
    "Offene Fehler- und Warnungsgruppen zählen, ohne ihre Inhalte zu laden.",
  open: "Offene Gruppen",
  recent: "In der letzten Stunde erfasst",
  unavailable: "Nicht verfügbar",
  local: "Lokal",
  shown: "{{shown}} von {{total}} angezeigt",
  recommendation: "Empfohlene Quelle",
  error: "Die Betriebsdaten konnten nicht abgerufen werden.",
  deploy: "Deployment-Stand",
  head: "Lokaler HEAD",
  deployed: "Geprüftes Deployment",
  commitsAhead: "Commits seit dem Deployment",
  stale: "Veralteter Messwert",
};
