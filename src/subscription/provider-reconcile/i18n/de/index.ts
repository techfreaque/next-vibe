import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Abos abgleichen",
    titleShort: "Abos abgleichen",
    description:
      "Stripe- und Whop-Abos, die nach ihrem Enddatum noch aktiv sind, beim Anbieter neu auslesen und über den Webhook-Weg anwenden. Stoppt außerdem Abos, die wir beendet haben und die beim Anbieter weiterlaufen.",
    tag: "Zahlungen",
    container: {
      title: "Abos abgleichen",
      description:
        "Abos nach Kündigungsdatum oder Periodenende werden beim Anbieter geprüft",
    },
    fields: {
      graceHours: {
        label: "Karenz (Stunden)",
        description: "Nur Abos, die mindestens so lange überfällig sind",
      },
      limit: {
        label: "Max. Abos",
        description: "Obergrenze der Abos pro Lauf",
      },
      dryRun: {
        label: "Probelauf",
        description: "Nur abfragen und zählen, nichts ändern",
      },
    },
    response: {
      checkedCount: "Geprüfte Abos",
      endedCount: "Beendete Abos",
      updatedCount: "Aktualisierte Abos",
      failedCount: "Fehlgeschlagene Abfragen",
      dryRun: "Probelauf",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Als Admin anmelden, um das auszuführen",
      },
      forbidden: {
        title: "Verboten",
        description: "Nur Admins können Abos abgleichen",
      },
      server: {
        title: "Serverfehler",
        description: "Abos konnten nicht abgeglichen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas ist schiefgelaufen",
      },
      validation: {
        title: "Ungültige Eingabe",
        description: "Stunden- und Limitwerte prüfen",
      },
    },
    success: {
      title: "Abos abgeglichen",
      description: "Überfällige Abos wurden bei Stripe und Whop geprüft",
    },
  },
  task: {
    name: "Abos abgleichen",
    description:
      "Stündlich: liest Stripe- und Whop-Abos neu, die nach ihrem Enddatum noch aktiv sind, und stoppt beendete Abos, die sich beim Anbieter noch verlängern",
  },
};
