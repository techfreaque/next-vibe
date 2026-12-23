import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mails: Gratis-Kapazität wieder frei",
  action: "Fällige Mails senden",
  description:
    "Schreibt angemeldeten Besuchern, die Bescheid wollten, sobald das nächste Stundenfenster mit Gratis-Credits aufgeht.",
  sent: "Gesendete Mails",
  skipped: "Übersprungen",
  mail: {
    subject: "Du kannst wieder kostenlos auf {{appName}} chatten",
    preview: "Deine Chats warten dort, wo du aufgehört hast.",
    greeting: "Hallo {{name}},",
    body: "Die kostenlose Nutzung von {{appName}} ist wieder verfügbar. Du kannst deinen Chat dort fortsetzen, wo du aufgehört hast.",
    button: "Jetzt kostenlos weiterchatten",
    plan: "Du willst selbst bestimmen, wann du chattest, statt auf die nächste kostenlose Freischaltung zu warten? Mit einem Abo für {{planPrice}} im Monat bekommst du {{planCredits}} Credits und chattest unabhängig von den Wartezeiten der kostenlosen Nutzung. Credits verbrauchst du dabei weiter, wie viele, hängt vom Modell ab.",
    planLink: "Abos ansehen",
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
