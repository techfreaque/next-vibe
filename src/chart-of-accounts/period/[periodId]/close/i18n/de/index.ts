import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Periode abschließen",
    titleShort: "Periode abschließen",
    description:
      "Schließt eine Buchungsperiode ab, sobald alle Entwurfsbuchungen gebucht oder entfernt wurden.",
    periodId: {
      label: "Buchungsperiode",
      description: "Offene Buchungsperiode auswählen",
      placeholder: "Periode wählen",
    },
    errors: {
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmeldung erforderlich",
      },
      validation: {
        title: "Eingabefehler",
        description: "Bitte eine gültige Buchungsperiode auswählen",
      },
      forbidden: {
        title: "Kein Zugriff",
        description:
          "Zum Abschließen von Buchungsperioden ist die Rolle Buchhalter erforderlich",
      },
      server: {
        title: "Serverfehler",
        description: "Periode konnte nicht abgeschlossen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Offene Entwürfe vorhanden",
        description:
          "Alle Buchungen müssen vor dem Abschluss festgeschrieben sein",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Buchungsperiode nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es liegen ungespeicherte Änderungen vor",
      },
    },
    success: {
      title: "Periode abgeschlossen",
      description: "Die Buchungsperiode wurde abgeschlossen",
    },
    widget: {
      closeNamed: "{{name}} abschließen",
      draftCount: "Offene Entwürfe",
      reviewDrafts: "Entwürfe prüfen",
      checkingPeriod: "Buchungsperiode wird geprüft…",
      checkingDrafts: "Offene Entwurfsbuchungen werden geprüft…",
      previewFailed: "Buchungsperiode konnte nicht geladen werden",
      draftCheckFailed: "Offene Entwürfe konnten nicht geprüft werden",
      alreadyClosedTitle: "Periode bereits abgeschlossen",
      alreadyClosedMessage:
        "Diese Buchungsperiode ist bereits abgeschlossen. Es ist keine weitere Aktion erforderlich.",
      notOpenTitle: "Periode kann nicht abgeschlossen werden",
      notOpenMessage:
        "Nur offene Buchungsperioden lassen sich abschließen. Gesperrte Perioden können nicht erneut abgeschlossen werden.",
      draftsBlocking:
        "In dieser Periode sind noch {{count}} Entwurfsbuchungen offen. Buchen oder entfernen Sie diese vor dem Abschluss.",
      unbalancedWarning:
        "Soll und Haben sind für diese Periode nicht ausgeglichen. Prüfen Sie Summen- und Saldenliste sowie Buchungsprüfung vor dem Abschluss.",
      closedLabel: "Abgeschlossen",
      failedLabel: "Fehlgeschlagen",
      confirmTitle: "Buchungsperiode abschließen?",
      confirmDescription:
        "Nach dem Schließen sind keine neuen Buchungen möglich, bis ein berechtigter Administrator die Periode wieder öffnet.",
      confirmButton: "Ja, Periode abschließen",
      cancelButton: "Abbrechen",
    },
  },
  title: "Periode abschließen",
  description: "Eine Buchungsperiode abschließen",
  category: "Kontenplan",
  tag: "Periode",
};
