import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
    dashboard: "prehľad",
  },
  get: {
    title: "Pokladne a denné tržby",
    titleShort: "Prehľad",
    description:
      "Otvorte alebo zatvorte pokladňu, skontrolujte zmenu a pozrite si predaje a vrátené platby podľa meny.",
    companyId: {
      label: "Firma",
      description: "Firma, ktorej údaje sa zobrazia v prehľade",
    },
    period: "Obdobie",
    noCompany:
      "Zatiaľ nepatríte do žiadnej firmy. Založte si ju alebo požiadajte o pozvánku.",
    noTills: {
      title: "Zatiaľ žiadna pokladňa",
      message: "Pridajte pokladňu a predávajte pri pulte.",
    },
    actions: {
      salesHistory: "Predaje a účtenky",
      newTill: "Nová pokladňa",
      createTill: "Pridať pokladňu",
    },
    links: {
      sales: "Predaje a účtenky",
      tills: "Spravovať pokladne",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné parametre požiadavky",
      },
      network: {
        title: "Chyba siete",
        description: "Chyba sieťového pripojenia",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Musíte byť členom tejto firmy.",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Firma sa nenašla",
      },
      server: {
        title: "Chyba servera",
        description: "Nastala interná chyba servera.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Údaje sa medzičasom zmenili.",
      },
    },
    success: {
      title: "Úspech",
      description: "Údaje prehľadu boli načítané.",
    },
  },
};
