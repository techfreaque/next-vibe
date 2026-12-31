import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stav odberu newslettera",
  titleShort: "Stav odberu newslettera",
  description: "Ukáže, či dostávate newsletter a či je vaša adresa potvrdená",
  category: "Newsletter",
  tags: {
    status: "Stav",
  },
  response: {
    subscribed: "Stav odberu",
    status: "Aktuálny stav",
    confirmed: "Potvrdené",
    confirmsAtOnce: "Potvrdenie bez odkazu v e-maile",
    email: "E-mailová adresa",
  },
  errors: {
    validation: {
      title: "Neplatný e-mail",
      description: "Zadajte platnú e-mailovú adresu",
    },
    internal: {
      title: "Interná chyba",
      description: "Pri overovaní stavu odberu nastala chyba",
      detail: "Overenie stavu odberu zlyhalo: {{error}}",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Nemáte oprávnenie overiť stav tohto odberu",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Pre túto e-mailovú adresu sa nenašli údaje o odbere",
    },
  },
  success: {
    title: "Stav načítaný",
    description: "Stav odberu newslettera bol načítaný",
  },
};
