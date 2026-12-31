import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailPlaceholder: "Gib deine E-Mail ein",
  page: {
    eyebrow: "Der {{appName}}-Newsletter",
    title: "Eine Mail im Monat. Nur was neu ist.",
    description:
      "Eine Mail im Monat von {{appName}}: neue unzensierte und Mainstream-KI-Modelle, Plattform-Updates und bewährte Prompts. Kein Spam.",
    subtitle: "Neue Modelle, neue Features, Prompts, die funktionieren.",
    heroDescription:
      "Neue Modelle am Tag ihres Starts, Features, die du kennen solltest, Setups mit echten Ergebnissen. Einmal im Monat. Abmeldung mit einem Klick.",
    invalidEmail: {
      title: "Ungültige E-Mail",
      description:
        "Diese Adresse sieht nicht richtig aus. Prüf sie und versuch es nochmal.",
    },
    emailProvided: {
      title: "Abo verwalten",
      description: "Newsletter-Einstellungen ändern oder jederzeit abmelden.",
    },
    unsubscribeText: "Genug gelesen?",
    unsubscribeLink: "Hier abmelden",
    privacyNote: "Kein Spam. Keine Weitergabe deiner Adresse. Niemals.",
    cta: {
      title: "Hol dir die nächste Ausgabe.",
      description: "Eine Mail im Monat. Null Füllstoff.",
      subscribeButton: "Abonnieren",
    },
    benefits: {
      title: "Was in deinem Postfach landet",
      subtitle: "Vier Dinge. Sonst nichts.",
      benefit1: {
        title: "Neue Modelle zuerst",
        description:
          "Jedes neue Modell: wofür es taugt, was es kostet, wann du es wählst.",
      },
      benefit2: {
        title: "Ausgelieferte Features",
        description:
          "Was sich geändert hat, warum es zählt, wie du es heute nutzt.",
      },
      benefit3: {
        title: "Prompts, die funktionieren",
        description:
          "Echte Setups und Skills mit Ergebnissen: kopieren, anpassen, loslegen.",
      },
      benefit4: {
        title: "Exklusive Angebote",
        description: "Rabatte und Frühzugang vor allen anderen.",
      },
    },
    frequency: {
      title: "Monatlich. Das war's.",
      description:
        "Eine Mail pro Monat. Abmeldung jederzeit: ein Klick, keine Rückfragen.",
    },
  },
  subscription: {
    unsubscribe: {
      title: "Abmelden",
      confirmButton: "Abmeldung bestätigen",
      success: "Du bist abgemeldet",
      error: "Abmeldung fehlgeschlagen",
    },
  },
  unsubscribe: {
    page: {
      title: "Vom Newsletter abmelden",
      description: "Schade, dass du gehst",
      subtitle: "Dein Newsletter-Abo im Griff",
      emailProvided: {
        title: "Abmeldung bestätigen",
        description: "Willst du dich wirklich vom Newsletter abmelden?",
      },
      unsubscribeButton: "Abmelden",
      subscribeText: "Doch anders entschieden?",
      subscribeLink: "Erneut abonnieren",
      info: {
        title: "Was als Nächstes passiert",
        description: "Das passiert nach der Abmeldung:",
        immediate: {
          title: "Sofortige Wirkung",
          description: "Ab sofort bekommst du keine Newsletter-Mails mehr.",
        },
        resubscribe: {
          title: "Einfach wieder abonnieren",
          description: "Ein Klick genügt, und du bist wieder dabei.",
        },
      },
      alternatives: {
        title: "Bevor du gehst",
        description: "Vielleicht passt eine dieser Optionen besser:",
        subscribe: "E-Mail-Häufigkeit anpassen",
        contact: "Schick uns dein Feedback",
      },
    },
  },
};
