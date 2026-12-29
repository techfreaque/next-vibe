import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Periode wieder öffnen",
  titleShort: "Periode wieder öffnen",
  description:
    "Gib eine betrieblich gesperrte Buchungsperiode wieder für Buchungen frei. Prüfe vorher den Abschlussstatus des Geschäftsjahres.",
  tag: "Buchungsperiode",
  periodId: {
    label: "Buchungsperiode",
    description: "Wähle eine geschlossene Buchungsperiode.",
    placeholder: "Periode auswählen",
  },
  closedAt: "Zeitpunkt der Sperre",
  reason: {
    label: "Grund für die Wiederöffnung",
    description: "Halte fest, warum die Periode wieder geöffnet werden muss.",
  },
  confirm: {
    label:
      "Ich habe geprüft, dass diese Sperre rein betrieblich ist und alle betroffenen Geschäftsjahre noch geändert werden dürfen.",
    description:
      "Prüfe vor der Bestätigung die Freigabe- und Einreichungsnachweise.",
  },
  success: {
    title: "Periode wieder geöffnet",
    description:
      "Buchungen sind wieder möglich. Der Grund steht im Verlauf der Periode.",
  },
  widget: {
    back: "Zurück",
    loading: "Buchungsperiode wird geprüft…",
  },
  history: {
    title: "Letzte Wiederöffnungen",
    event: "{{reopenedAt}} UTC · Benutzer-ID {{actor}}",
  },
  errors: {
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um eine Periode wieder zu öffnen.",
    },
    validation: {
      title: "Bestätigung fehlt",
      description:
        "Gib einen Grund an und bestätige, dass die Periode wieder geöffnet werden darf.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Nur die Unternehmensadministration oder der Inhaber darf die Periode wieder öffnen.",
    },
    server: {
      title: "Wiederöffnung fehlgeschlagen",
      description: "Versuch es erneut oder wende dich an den Support.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Versuch erneut, die Periode zu öffnen.",
    },
    conflict: {
      title: "Wiederöffnung gesperrt",
      description:
        "Die Sperre wurde geändert, ein Abschluss ist belegt oder die betriebliche Sperre lässt sich nicht nachweisen. Lade die Periode neu.",
    },
    network: {
      title: "Verbindung unterbrochen",
      description: "Prüfe deine Verbindung und versuch es erneut.",
    },
    notFound: {
      title: "Periode nicht verfügbar",
      description: "Die Buchungsperiode konnte nicht geladen werden.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast den Grund noch nicht gespeichert.",
    },
  },
};
