import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
  },
  token: {
    label: "Bestätigungscode",
    description: "Der Code aus dem Link in deiner Willkommens-E-Mail",
    placeholder: "Code aus der E-Mail einfügen",
  },
  response: {
    alreadyConfirmed: "Link bereits verwendet",
    creditBonus: "Status des Newsletter-Bonus",
    balance: "Verfügbares Guthaben",
    confirmed: "Bestätigt",
    email: "E-Mail",
    bonusCredits: "Bonus-Credits pro Monat",
  },
  post: {
    title: "Newsletter-E-Mail bestätigen",
    titleShort: "E-Mail bestätigen",
    description:
      "Bestätige deine E-Mail-Adresse, um die Newsletter-Anmeldung abzuschließen.",
    errors: {
      validation: {
        title: "Ungültiger Code",
        description: "Der Bestätigungscode fehlt oder ist fehlerhaft",
      },
      notFound: {
        title: "Link abgelaufen oder ungültig",
        description:
          "Dieser Bestätigungslink ist nicht gültig. Melde dich erneut an, um einen neuen zu bekommen.",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Anmeldung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verweigert",
      },
      internal: {
        title: "Bestätigung fehlgeschlagen",
        description: "Bei uns ist etwas schiefgelaufen. Öffne den Link erneut.",
      },
    },
    success: {
      title: "E-Mail bestätigt",
      description: "Newsletter-Abo bestätigt",
    },
  },
  widget: {
    bonusActive:
      "In deinem monatlichen Kontingent sind {{bonusCredits}} Newsletter-Bonus-Credits enthalten.",
    bonusUnavailable:
      "Dein Konto kann den Newsletter-Bonus diesen Monat nicht erhalten.",
    bonusGuest:
      "Berechtigte Konten können den Newsletter-Bonus erhalten. Melde dich mit dieser E-Mail-Adresse an, um dein Guthaben zu prüfen.",
    bonusOtherAccount:
      "Den Newsletter-Bonus siehst du im Konto, das mit diesem Abo verknüpft ist.",
    bonusCheckBalance:
      "In deiner Guthabenübersicht siehst du, ob der Bonus gutgeschrieben wurde.",
    availableBalance: "Verfügbares Guthaben: {{balance}} Credits.",
    heroTitle: "Bestätige dein Newsletter-Abo",
    heroDescription:
      "Bestätige deine E-Mail-Adresse, um die Newsletter-Anmeldung abzuschließen.",
    confirmButton: "E-Mail bestätigen",
    confirming: "Wird bestätigt...",
    confirmedTitle: "Newsletter-Abo bestätigt",
    confirmedDescription:
      "Dein Newsletter-Abo wurde mit diesem Link bereits bestätigt.",
    startChatting: "Loschatten",
  },
};
