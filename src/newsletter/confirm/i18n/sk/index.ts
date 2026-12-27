import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
  },
  token: {
    label: "Potvrdzovací kód",
    description: "Kód z odkazu v uvítacom e-maile",
    placeholder: "Vlož kód z e-mailu",
  },
  response: {
    alreadyConfirmed: "Odkaz už bol použitý",
    creditBonus: "Stav bonusu za odber noviniek",
    balance: "Dostupný zostatok kreditov",
    confirmed: "Potvrdené",
    email: "E-mail",
    bonusCredits: "Bonusové kredity mesačne",
  },
  post: {
    title: "Potvrdiť adresu odberu newslettera",
    titleShort: "Potvrdiť e-mail",
    description:
      "Potvrď e-mailovú adresu a dokonči prihlásenie na odber noviniek.",
    errors: {
      validation: {
        title: "Neplatný kód",
        description: "Potvrdzovací kód chýba alebo má neplatný formát",
      },
      notFound: {
        title: "Neplatný potvrdzovací odkaz",
        description:
          "Potvrdzovací odkaz je neplatný. Prihlás sa na odber znova a dostaneš nový.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Vyžaduje sa prihlásenie",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Prístup zamietnutý",
      },
      internal: {
        title: "Potvrdenie zlyhalo",
        description: "U nás nastala chyba. Skús odkaz otvoriť znova.",
      },
    },
    success: {
      title: "E-mail potvrdený",
      description: "Odber noviniek je potvrdený",
    },
  },
  widget: {
    bonusActive:
      "Tvoj mesačný limit zahŕňa {{bonusCredits}} bonusových kreditov za odber noviniek.",
    bonusUnavailable:
      "Tvoj účet tento mesiac nemôže získať bonus za odber noviniek.",
    bonusGuest:
      "Bonus za odber noviniek môžu získať účty, ktoré spĺňajú podmienky. Prihlás sa pomocou tejto e-mailovej adresy a skontroluj si kredity.",
    bonusOtherAccount: "Stav bonusu nájdeš v účte prepojenom s týmto odberom.",
    bonusCheckBalance: "Skontroluj si kredity a zisti, či sa bonus pripísal.",
    availableBalance: "Dostupný zostatok: {{balance}} kreditov.",
    heroTitle: "Potvrď odber noviniek",
    heroDescription:
      "Potvrď e-mailovú adresu a dokonči prihlásenie na odber noviniek.",
    confirmButton: "Potvrdiť môj e-mail",
    confirming: "Potvrdzuje sa…",
    confirmedTitle: "Odber noviniek je potvrdený",
    confirmedDescription: "Týmto odkazom už bol odber noviniek potvrdený.",
    startChatting: "Začať chatovať",
  },
};
