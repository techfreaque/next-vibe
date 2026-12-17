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
  release: {
    title: "Produktionsrelease",
    description:
      "Prüfe einen Commit, aktualisiere beide Produktivknoten und verifiziere das Release über beide Edges.",
    commit: "Commit",
    mode: "Aktion",
    modeDescription:
      "Live-Release verifizieren, Commit prüfen, ausrollen oder die Verifikation fortsetzen.",
    checked: "Commit hat die Freigabeprüfung bestanden",
    verified: "Beide Knoten und Edges verifiziert",
    complete: "Release abgeschlossen",
    blocked: "Release benötigt Aufmerksamkeit",
    nodeMismatch: "Die laufenden Knoten entsprechen nicht dem Ziel-Commit.",
    browserFailed:
      "Die Browserprüfung ist an mindestens einer Edge fehlgeschlagen.",
    edgeReportFailed:
      "Der Bericht zu Edge-Fehlern konnte nicht gelesen werden.",
    rollFailed:
      "Das Rollout ist fehlgeschlagen. Prüfe das image-push-Protokoll.",
    interruptedRoll:
      "Das Rollout wurde begonnen. Prüfe beide Knoten vor einem neuen Versuch.",
    browser: "Browserprüfungen bestanden · S1 {{s1}} · S2 {{s2}}",
    edge: "Antworten an Nutzer · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    configMissing: "Konfiguriere beide HA-Knoten sowie die Prüfkommandos.",
    locked: "Ein Release-Vorgang läuft bereits.",
    noCheckpoint: "Für diesen Commit gibt es kein gespeichertes Release.",
  },
};
