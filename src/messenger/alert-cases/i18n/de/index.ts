import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Warnungen",
  description:
    "Was gerade nicht stimmt, warum, und was zu tun ist. Gelöste Fälle bleiben mit ihrem Verlauf hier.",
  empty: "Keine Warnungen",
  fields: {
    state: "Status",
    kind: "Thema",
    id: "Fall-ID",
    limit: "Anzahl",
  },
  enums: {
    kind: {
      freePool: "Gratis-Credits",
    },
    state: {
      open: "Offen",
      solved: "Gelöst",
    },
    event: {
      opened: "Begonnen",
      worse: "Schlimmer geworden",
      newCause: "Neue Ursache",
      solved: "Gelöst",
    },
  },
  mail: {
    normal: "normal: {{value}}",
    cause: "Wahrscheinlichste Ursache",
    steps: "Was zu tun ist",
    done: "Schon erledigt: {{step}}",
    undo: "Rückgängig machen: {{how}}",
    ifNothing: "Wenn niemand etwas tut",
    next: "Nächste Mail",
    nextOpen:
      "Nur wenn es schlimmer wird, eine neue Ursache dazukommt oder der Fall gelöst ist.",
    nextSolved: "Keine. Der Fall ist abgeschlossen.",
  },
  widget: {
    history: "Verlauf",
    details: "Einzelheiten",
  },
  errors: {
    validation: {
      title: "Eingabe prüfen",
      description: "Einer der Filter hat einen Wert, den es nicht gibt.",
    },
    network: {
      title: "Keine Verbindung",
      description:
        "Die Warnungen konnten nicht geladen werden. Versuche es noch einmal.",
    },
    access: {
      title: "Kein Zugriff",
      description: "Nur Administratoren sehen die Warnungen.",
    },
    server: {
      title: "Warnungen nicht geladen",
      description: "Versuche es gleich noch einmal.",
    },
  },
};
