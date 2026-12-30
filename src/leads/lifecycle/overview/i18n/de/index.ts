import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Lifecycle",
  preview: "Aufnahme neuer Konten prüfen",
  settings: "Einstellungen",
  refresh: "Übersicht aktualisieren",
  loading: "Status wird geladen…",
  journeys: "E-Mail-Strecken",
  activeHelp:
    "Aktive Teilnahmen umfassen auch Kontakte, deren nächster Schritt erst später fällig ist.",
  activeCount: "{{count}} aktiv",
  noJourneys: "Keine E-Mail-Strecken vorhanden.",
  steps: "Schritte in der Strecke",
  enrolled: "Teilnahmen insgesamt",
  sent: "Gesendete E-Mails",
  sent24h: "In den letzten 24 Stunden gesendet",
  paid: "Bezahlt binnen 7 Tagen nach einer Mail",
  pausedTitle: "Geplanter Versand pausiert",
  runningTitle: "Geplanter Versand aktiv",
  pausedBody:
    "Die automatische Aufnahme und der geplante Versand sind pausiert. Du kannst weiterhin prüfen, welche neuen Konten infrage kommen, und sie manuell aufnehmen.",
  noSendsTitle: "Mails aus den Strecken sind aus",
  noSendsBody:
    "Die Höchstzahl pro Lauf ist 0, deshalb geht keine Mail aus den Strecken raus. Kontakte werden weiter aufgenommen, und Hinweise auf fehlgeschlagene Zahlungen gehen weiter raus.",
  runningBody:
    "Die geplanten Läufe nehmen geeignete Kontakte auf und verarbeiten fällige E-Mails.",
  interval: "Mindestabstand zwischen E-Mails in Stunden",
  sendLimit: "Höchstzahl pro Lauf",
  window: "Zeitraum für automatische Aufnahme in Tagen",
  consent: "Einwilligung in Werbung bei Konten",
  consentOn: "Erforderlich",
  consentOff: "Optional",
  pause: "Geplanten Versand pausieren",
  resume: "Geplanten Versand fortsetzen",
  pauseHelp:
    "Geplante Läufe nehmen keine Kontakte mehr auf und versenden keine E-Mails. Bestehende Teilnahmen bleiben erhalten.",
  resumeHelp:
    "Geplante Läufe können wieder geeignete Kontakte aufnehmen und fällige E-Mails versenden.",
  saving: "Wird gespeichert…",
  saveError: "Der geplante Versand konnte nicht geändert werden",
};
