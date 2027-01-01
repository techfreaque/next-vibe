import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Nächste Perioden öffnen",
    titleShort: "Folgeperioden",
    description:
      "Legt die nächste Buchungsperiode an, bevor die laufende endet, damit zum Jahreswechsel keine Buchung abgewiesen wird.",
    tag: "Periode",
    submit: "Jetzt anlegen",
    fields: {
      dryRun: {
        label: "Probelauf",
        description: "Nur anzeigen, was angelegt würde",
      },
    },
    response: {
      company: "Firma",
      period: "Periode",
      startDate: "Von",
      endDate: "Bis",
      failedCount: "Firmen mit Fehler",
      dryRun: "Probelauf",
      none: "Jede Firma hat ihre nächste Periode schon oder ist noch nicht an der Reihe.",
    },
    errors: {
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich als Admin an, um das auszuführen",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Nur Admins können das ausführen",
      },
      server: {
        title: "Serverfehler",
        description: "Die nächsten Perioden konnten nicht angelegt werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas ist schiefgelaufen",
      },
    },
    success: {
      title: "Perioden geprüft",
      description: "Die kommenden Perioden sind offen",
    },
  },
  task: {
    name: "Kommende Buchungsperioden öffnen",
    description:
      "Täglich: legt die nächste Buchungsperiode an, bevor die laufende endet",
  },
};
