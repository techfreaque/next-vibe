import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Auslieferungsstatus",
  description:
    "Zeigt laufende Revisionen, ausstehende Commits, den Auslieferungsfortschritt und gespeicherte Browsertests.",
  error: "Auslieferungsstatus konnte nicht gelesen werden.",
  head: "Lokales HEAD",
  nodes: "Produktionsknoten",
  activity: "Lokale Auslieferungsaktivität",
  smoke: "Gespeicherte Browsertests",
  s1: "S1",
  s2: "S2",
  combined: "Beide Knoten",
  unavailable: "Nicht verfügbar",
  pending: "Ausstehende Commits",
  target: "Zielrevision",
  checked: "Geprüft um",
  passed: "Bestanden",
  failed: "Fehlgeschlagen",
  gate: "Sicherheitsprüfung läuft",
  testsRunning: "Wartet auf die GitHub-Tests",
  testRun: "GitHub-Testlauf",
  push: "Image-Build oder Push läuft",
  running: "Auslieferungsprozess läuft",
  idle: "Kein Auslieferungsprozess auf diesem Host gefunden",
  smokeRunning: "Browsertests laufen",
};
