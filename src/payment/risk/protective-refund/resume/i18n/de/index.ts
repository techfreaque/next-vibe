import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Automatische Schutz-Erstattungen",
    titleShort: "Auto-Erstattungen",
    description:
      "Prüft Credit-Pakete zu einem neuen Abo 24 Stunden nach dem Kauf: Sind unter 10 % der Abo- und Paket-Credits genutzt, startet eine Schutz-Erstattung. Sendet außerdem Erstattungen erneut, die der Anbieter wegen zu niedrigem Händlerguthaben abgelehnt hat, und bringt unterbrochene Erstattungen zu Ende. Die Credits bleiben bis zur bestätigten Erstattung; die Nachricht geht raus, sobald alles erstattet ist.",
    tag: "Zahlungen",
    submit: "Jetzt ausführen",
    fields: {
      limit: {
        label: "Max. Fälle",
        description: "Obergrenze der Fälle pro Lauf",
      },
    },
    response: {
      packsChecked: "Pakete geprüft",
      packsRefunded: "Pakete erstattet",
      packsDropped: "Pakete verworfen",
      waitingCount: "Wartende Fälle",
      completedCount: "Vollständig erstattet",
      stillWaitingCount: "Wartet weiter",
      noticesSent: "Nachrichten gesendet",
    },
    errors: {
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich als Admin an",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Nur Admins können Erstattungen erneut senden",
      },
      server: {
        title: "Serverfehler",
        description:
          "Wartende Erstattungen konnten nicht erneut gesendet werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas ist schiefgelaufen",
      },
      validation: {
        title: "Ungültige Eingabe",
        description: "Prüfe die Obergrenze",
      },
    },
    success: {
      title: "Lauf beendet",
      description: "Wartende Erstattungen gingen erneut an den Anbieter",
    },
  },
  task: {
    name: "Automatische Schutz-Erstattungen",
    description:
      "Alle 30 Minuten: entscheidet über Pakete zu ungenutzten Abos 24 Stunden nach dem Kauf und sendet abgelehnte oder unterbrochene Erstattungen erneut",
  },
};
