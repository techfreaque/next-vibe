import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Abmelden",
  titleShort: "Abmelden",
  description:
    "Meldet den aktuellen Benutzer ab und macht seine Sitzung ungültig",
  category: "Benutzerverwaltung",
  tag: "abmelden",
  logoutButton: "Abmelden",
  loggingOut: "Wird abgemeldet…",
  retry: {
    title: "Abmelden fehlgeschlagen",
    description:
      "Sie sind noch angemeldet. Sobald Sie wieder online sind, versuchen wir es erneut.",
    action: "Erneut versuchen",
  },
  response: {
    title: "Ergebnis der Abmeldung",
    description: "Bestätigt, dass die Sitzung beendet wurde",
    success: "Erledigt",
    message: "Nachricht",
    sessionsCleaned: "Beendete Sitzungen",
    nextSteps: "Nächste Schritte nach der Abmeldung",
  },
  errors: {
    validation: {
      title: "Validierungsfehler",
      description: "Die Abmelde-Anfrage enthält ungültige Daten",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Sie müssen angemeldet sein, um sich abzumelden",
    },
    internal: {
      title: "Interner Serverfehler",
      description: "Beim Abmelden ist auf dem Server ein Fehler aufgetreten",
      detail: "Abmeldung fehlgeschlagen: {{error}} (Benutzer {{userId}})",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Beim Abmelden ist etwas schiefgegangen",
    },
    session_deletion_failed: {
      title: "Sitzung konnte nicht gelöscht werden",
      description: "Die Sitzung des Benutzers konnte nicht gelöscht werden",
    },
    conflict: {
      title: "Abmeldungskonflikt",
      description: "Ein anderer Vorgang hat die Abmeldung blockiert",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Sie dürfen diese Sitzung nicht beenden",
    },
    network_error: {
      title: "Netzwerkfehler",
      description: "Die Verbindung ist beim Abmelden abgebrochen",
    },
    not_found: {
      title: "Sitzung nicht gefunden",
      description: "Es gibt keine aktive Sitzung zum Beenden",
    },
    server_error: {
      title: "Serverfehler",
      description: "Interner Serverfehler beim Abmelden",
    },
    unsaved_changes: {
      title: "Ungespeicherte Änderungen",
      description: "Sie haben ungespeicherte Änderungen",
    },
    invalid_user: {
      title: "Ungültiger Benutzer",
      description: "Der Benutzer ist nicht gültig oder existiert nicht",
    },
  },
  success: {
    title: "Abgemeldet",
    description: "Sie wurden erfolgreich abgemeldet",
    message: "Der Benutzer wurde abgemeldet",
  },
};
