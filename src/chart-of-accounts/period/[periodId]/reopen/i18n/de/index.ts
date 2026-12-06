import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Periode wieder öffnen",
  titleShort: "Periode wieder öffnen",
  description:
    "Geben Sie eine betrieblich gesperrte Buchungsperiode wieder für Buchungen frei. Prüfen Sie vorher den Abschlussstatus des Geschäftsjahres.",
  tag: "Buchungsperiode",
  periodId: {
    label: "Buchungsperiode",
    description: "Wählen Sie eine geschlossene Buchungsperiode aus.",
    placeholder: "Periode auswählen",
  },
  closedAt: "Zeitpunkt der Sperre",
  reason: {
    label: "Grund für die Wiederöffnung",
    description:
      "Halten Sie fest, warum die Periode wieder geöffnet werden muss.",
  },
  confirm: {
    label:
      "Ich habe geprüft, dass diese Sperre rein betrieblich ist und alle betroffenen Geschäftsjahre noch geändert werden dürfen.",
    description:
      "Prüfen Sie vor der Bestätigung die Freigabe- und Einreichungsnachweise.",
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
      description: "Melden Sie sich an, um eine Periode wieder zu öffnen.",
    },
    validation: {
      title: "Bestätigung fehlt",
      description:
        "Geben Sie einen Grund an und bestätigen Sie, dass die Periode wieder geöffnet werden darf.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Nur die Unternehmensadministration oder der Inhaber darf die Periode wieder öffnen.",
    },
    server: {
      title: "Wiederöffnung fehlgeschlagen",
      description:
        "Versuchen Sie es erneut oder wenden Sie sich an den Support.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Versuchen Sie erneut, die Periode zu öffnen.",
    },
    conflict: {
      title: "Wiederöffnung gesperrt",
      description:
        "Die Sperre wurde geändert, ein Abschluss ist belegt oder die betriebliche Sperre lässt sich nicht nachweisen. Laden Sie die Periode neu.",
    },
    network: {
      title: "Verbindung unterbrochen",
      description: "Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    },
    notFound: {
      title: "Periode nicht verfügbar",
      description: "Die Buchungsperiode konnte nicht geladen werden.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Ihr Grund wurde noch nicht gespeichert.",
    },
  },
};
