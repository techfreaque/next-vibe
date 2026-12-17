import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Betriebsübersicht",
  description:
    "Offene Projektaufgaben, Coding-Agenten, Kontingente und ungelöste Protokolleinträge für die Betriebsrunde abrufen.",
  read: "Übersicht abrufen",
  instance: "Produktivinstanz",
  instanceDescription:
    "Ohne Eingabe wird die konfigurierte Produktivinstanz verwendet.",
  refresh: "Kontingente aktualisieren",
  refreshDescription:
    "Neue Messwerte abrufen, wenn die gespeicherten Werte veraltet sind.",
  snapshot: "Übersicht",
  tasks: "Offene Projektaufgaben",
  agents: "Coding-Agenten und aktuelle Ergebnisse",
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
  deploy: "Live-Revision",
  head: "Lokaler HEAD",
  deployed: "Laufende Revision",
  commitsAhead: "Commits seit dem Deployment",
  stale: "Veralteter Messwert",
  started: "Gestartet",
  readOnlyQuery: "Schreibgeschützte Abfrage",
  quotaAge: "Vor {{hours}} Std. erfasst",
};
