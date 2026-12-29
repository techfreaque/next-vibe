import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Čo urobil posledný beh pamäte",
    titleShort: "Posledný beh pamäte",
    description:
      "Čo AI naposledy prečítala a zmenila v tvojich spomienkach. Všetko sa dá vrátiť.",
    tags: { cortex: "Cortex" },
    status: { loading: "Načítava sa...", done: "Načítané" },
    response: { last: { content: "Posledné spustenie" } },
    none: "Žiadny beh pamäte zatiaľ nič neprečítal.",
    errors: {
      validation: {
        title: "Chyba validácie",
        description: "Posledný beh pamäte sa nepodarilo načítať.",
      },
      network: {
        title: "Chyba siete",
        description: "Posledný beh pamäte sa nepodarilo načítať.",
      },
      unauthorized: {
        title: "Neautorizované",
        description: "Posledný beh pamäte sa nepodarilo načítať.",
      },
      forbidden: {
        title: "Zakázané",
        description: "Posledný beh pamäte sa nepodarilo načítať.",
      },
      notFound: {
        title: "Nenájdené",
        description: "Posledný beh pamäte sa nepodarilo načítať.",
      },
      server: {
        title: "Chyba servera",
        description: "Posledný beh pamäte sa nepodarilo načítať.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Posledný beh pamäte sa nepodarilo načítať.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Posledný beh pamäte sa nepodarilo načítať.",
      },
      conflict: {
        title: "Konflikt",
        description: "Posledný beh pamäte sa nepodarilo načítať.",
      },
    },
    success: {
      title: "Načítané",
      description:
        "Čo AI naposledy prečítala a zmenila v tvojich spomienkach. Všetko sa dá vrátiť.",
    },
  },
};
