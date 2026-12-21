import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { credits: "Kredity", admin: "Správa" },
  title: "Stornovať čerpanie hosťa",
  description: "Vráťte jedno čerpanie hosťa do pôvodného mesačného limitu.",
  fields: {
    debitId: "ID čerpania",
    spendingLeadId: "ID návštevníka, ktorý použil kredity",
    caseReference: "Označenie prípadu",
  },
  submit: "Stornovať čerpanie",
  result: {
    restored: "Vrátené bezplatné kredity",
    periodId: "Mesiac čerpania",
    replayed: "Čerpanie už bolo stornované",
  },
  errors: {
    validation: {
      title: "Neplatný vstup",
      description: "Skontrolujte ID čerpania a návštevníka.",
    },
    unauthorized: {
      title: "Neprihlásený",
      description: "Vráťte jedno čerpanie hosťa do pôvodného mesačného limitu.",
    },
    forbidden: {
      title: "Len pre adminov",
      description: "Vráťte jedno čerpanie hosťa do pôvodného mesačného limitu.",
    },
    notFound: {
      title: "Čerpanie sa nenašlo",
      description: "Skontrolujte ID čerpania a návštevníka.",
    },
    conflict: {
      title: "Čerpanie nemožno stornovať",
      description:
        "Pôvodnú peňaženku hosťa, zdieľaný limit alebo aktuálny mesiac sa nepodarilo overiť.",
    },
    server: {
      title: "Chyba servera",
      description: "Čerpanie sa nepodarilo stornovať.",
    },
    network: {
      title: "Chyba siete",
      description: "Požiadavka sa nedostala na server",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Niečo nečakane zlyhalo",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte",
    },
  },
  success: {
    title: "Čerpanie bolo stornované",
    description: "Storno je zaznamenané v audite.",
  },
};
