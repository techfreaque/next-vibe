import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Offene Zahlungen ablaufen lassen",
    titleShort: "Offene ablaufen",
    description:
      "Checkouts, die zu lange unbezahlt blieben, als abgelaufen markieren, damit Zahlungslisten und Funnels echte Zahlen zeigen.",
    tag: "Zahlungen",
    container: {
      title: "Offene Zahlungen ablaufen lassen",
      description:
        "Checkouts, die nach der Frist noch offen sind, wurden nie bezahlt",
    },
    fields: {
      olderThanHours: {
        label: "Älter als (Stunden)",
        description:
          "Offene Checkouts, die vor mehr als so vielen Stunden gestartet wurden, laufen ab",
      },
      dryRun: {
        label: "Testlauf",
        description: "Nur zählen, nichts ändern",
      },
    },
    response: {
      expiredCount: "Abgelaufene Checkouts",
      dryRun: "Testlauf",
    },
    errors: {
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich als Admin an, um das auszuführen",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Nur Admins können Zahlungen ablaufen lassen",
      },
      server: {
        title: "Serverfehler",
        description: "Offene Zahlungen konnten nicht ablaufen",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas ist schiefgelaufen",
      },
      validation: {
        title: "Ungültige Eingabe",
        description: "Prüfe den Stundenwert",
      },
    },
    success: {
      title: "Offene Zahlungen abgelaufen",
      description: "Veraltete Checkouts sind als abgelaufen markiert",
    },
  },
  task: {
    name: "Offene Zahlungen ablaufen lassen",
    description:
      "Stündlich: Checkouts, die nach 24 Stunden noch offen sind, laufen ab",
  },
};
