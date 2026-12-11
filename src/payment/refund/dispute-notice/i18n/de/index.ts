import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Hinweis zur beanstandeten Zahlung",
    description:
      "Geht einmal raus, wenn eine Kartenbank eine Zahlung beanstandet oder meldet und das Geld zurückgeht: Credits entfernt, Abo beendet",
    category: "Zahlungen",
    preview: {
      privateName: {
        label: "Name",
        description: "Vorname der Kundin oder des Kunden",
      },
      planEnded: {
        label: "Abo beendet",
        description: "Ob die Mail sagt, dass das Abo beendet ist",
      },
    },
  },

  email: {
    subject: "Deine Zahlung an {{appName}} ist zurück auf deiner Karte",
    previewText:
      "Deine Kartenbank hat eine Zahlung beanstandet. Das Geld ist zurück, die Credits daraus sind entfernt.",
    headline: "Deine Zahlung ist zurück auf deiner Karte",
    greeting: "Hallo {{privateName}},",
    returned:
      "Deine Kartenbank hat eine Zahlung an {{appName}} beanstandet. Deshalb ging das Geld zurück auf deine Karte.",
    creditsRemoved:
      "Die Credits aus dieser Zahlung haben wir von deinem Konto entfernt.",
    planEnded: "Dein Abo ist damit ebenfalls beendet.",
    notYou:
      "Falls du diese Zahlung nicht selbst getätigt hast, musst du nichts weiter tun.",
    wasYou:
      "Falls doch, kannst du jederzeit mit demselben Konto wieder ein Abo abschließen.",
    cta: "Abos ansehen",
    help: "Fragen? Antworte einfach auf diese Mail.",
    signoff: "Dein {{appName}}-Team",
  },
};
