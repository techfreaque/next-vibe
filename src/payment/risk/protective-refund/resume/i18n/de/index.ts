import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Wartende Erstattungen erneut senden",
    titleShort: "Erstattungen erneut senden",
    description:
      "Schutz-Erstattungen erneut senden, die der Anbieter wegen zu niedrigem Händlerguthaben abgelehnt hat. Die Credits bleiben, bis eine Erstattung bestätigt ist; die Kundin oder der Kunde bekommt die Nachricht, sobald alles erstattet ist.",
    tag: "Zahlungen",
    submit: "Jetzt ausführen",
    fields: {
      limit: {
        label: "Max. Fälle",
        description: "Obergrenze der Fälle pro Lauf",
      },
    },
    response: {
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
    name: "Wartende Erstattungen erneut senden",
    description:
      "Alle 30 Minuten: sendet Schutz-Erstattungen erneut, die wegen zu niedrigem Guthaben abgelehnt wurden",
  },
};
