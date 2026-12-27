import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
    credits: "Credits",
  },
  enum: {
    offer: {
      available: "Verfügbar",
      pendingConfirmation: "Wartet auf E-Mail-Bestätigung",
      active: "Bonus aktiv",
      notEligible: "Nicht verfügbar",
      networkLimit:
        "Dein Konto kann den Newsletter-Bonus diesen Monat nicht erhalten.",
    },
  },
  response: {
    balance: "Verfügbares Guthaben",
    offer: "Newsletter-Bonus",
    email: "Konto-E-Mail",
    bonusCredits: "Bonus-Credits pro Monat",
    freeRefillAt: "Gratis-Credits werden aufgefüllt am",
  },
  get: {
    title: "Newsletter-Credit-Bonus",
    titleShort: "Newsletter-Bonus",
    description:
      "Zeigt, ob dein Konto den monatlichen Newsletter-Credit-Bonus noch bekommen kann. Nur für Konten.",
  },
  post: {
    title: "Newsletter-Credit-Bonus sichern",
    titleShort: "Newsletter-Bonus sichern",
    description:
      "Meldet deine Konto-E-Mail für den Newsletter an und bringt dir jeden Monat zusätzliche Gratis-Credits. Nur für Konten, einmal pro Konto.",
  },
  errors: {
    validation: {
      title: "Ungültige Anfrage",
      description: "Die Anfrage konnte nicht verarbeitet werden",
    },
    unauthorized: {
      title: "Konto erforderlich",
      description:
        "Den Newsletter-Credit-Bonus gibt es nur mit Konto. Registriere dich kostenlos oder melde dich an.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Du kannst diesen Bonus nicht beanspruchen",
    },
    notFound: {
      title: "Konto nicht gefunden",
      description: "Wir konnten dein Konto nicht finden",
    },
    internal: {
      title: "Da ging was schief",
      description:
        "Der Newsletter-Bonus konnte nicht geprüft werden. Versuch es nochmal.",
    },
  },
  success: {
    title: "Erledigt",
    description: "Status des Newsletter-Bonus geladen",
  },
  widget: {
    available:
      "Berechtigte Konten können monatlich {{bonusCredits}} zusätzliche Gratis-Credits erhalten",
    availableHint:
      "Melde {{email}} für den Newsletter an. Vorher bekommst du einen Bestätigungslink.",
    claim: "Bestätige dein Newsletter-Abo",
    pending:
      "Schau in das Postfach von {{email}}. Sobald du den Link bestätigt hast, kannst du nachsehen, ob der Bonus gutgeschrieben wurde.",
    notEligible: "Für dieses Konto gibt es keinen Newsletter-Bonus.",
    refill: "Deine Gratis-Credits werden am {{date}} aufgefüllt.",
  },
};
