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
      payment: "Zahlungen und Betrug",
      provider: "KI-Anbieter",
      finance: "Umsatz und Marge",
      system: "App und Server",
      signups: "Anmeldungen und Missbrauch",
      model: "KI-Modelle",
      apiAccess: "Gesperrte API-Konten",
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
    note: "Notiz",
    normal: "normal: {{value}}",
    cause: "Wahrscheinlichste Ursache",
    causeCounted: "Ursache",
    steps: "Was zu tun ist",
    done: "Schon erledigt: {{step}}",
    undo: "Rückgängig machen: {{how}}",
    ifNothing: "Wenn niemand etwas tut",
    next: "Nächste Mail",
    nextOpen:
      "Nur wenn es schlimmer wird, eine neue Ursache dazukommt oder der Fall gelöst ist.",
    nextSolved: "Keine. Der Fall ist abgeschlossen.",
  },
  close: {
    title: "Warnung schließen",
    description:
      "Beendet eine offene Warnung, wenn du entschieden hast und nichts mehr zu tun ist. Die Notiz bleibt im Verlauf und steht in der letzten Mail.",
    note: "Was hast du entschieden?",
    notePlaceholder: "Geprüft: ein echter Mensch, Zahlungen behalten.",
    submit: "Warnung schließen",
    done: "Warnung geschlossen",
    gone: "Diese Warnung gibt es nicht oder sie ist schon geschlossen.",
  },
  check: {
    title: "Offene Warnungen prüfen",
    description:
      "Schließt erledigte Warnungen und verschickt Mails, die nicht rausgehen konnten.",
    closed: "Geschlossen",
    waiting: "Wartende Mails",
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
