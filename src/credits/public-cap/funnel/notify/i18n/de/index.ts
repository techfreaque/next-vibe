import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mails: Gratis-Kapazität wieder frei",
  action: "Fällige Mails senden",
  description:
    "Schreibt angemeldeten Besuchern, die Bescheid wollten, sobald das nächste Stundenfenster mit Gratis-Credits aufgeht.",
  sent: "Gesendete Mails",
  skipped: "Übersprungen",
  mail: {
    subject: "Gratis-Credits auf {{appName}} sind wieder da",
    preview: "Das nächste Stundenfenster mit Gratis-Kapazität ist offen.",
    greeting: "Hallo {{name}},",
    body: "Auf {{appName}} ist gerade das nächste Stundenfenster mit Gratis-Kapazität aufgegangen. Deine Chats warten genau da, wo du aufgehört hast.",
    button: "Zurück zum Chat",
    plan: "Keine Lust mehr zu warten? Mit einem Plan gilt kein Gratislimit: {{planPrice}} im Monat für {{planCredits}} Credits.",
    footer:
      "Diese Mail kommt nur einmal, weil du sie im Chat angefordert hast.",
  },
  success: {
    title: "Mails gesendet",
    description: "Alle fälligen Benachrichtigungen sind raus.",
  },
  errors: {
    failed: {
      title: "Senden fehlgeschlagen",
      description: "Die Ursache steht im Serverprotokoll.",
    },
  },
};
