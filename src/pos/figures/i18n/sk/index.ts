import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
  },
  get: {
    title: "Čísla pokladní",
    titleShort: "Čísla",
    description:
      "Tržby, vrátené platby a otvorené pokladne ako čísla pre prehľady.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, ktorej údaje sa zobrazia v prehľade",
      },
      range: "Obdobie",
      figures: "Len tieto čísla",
    },
    figures: {
      grossSales: {
        label: "Tržby z pokladnice pred vrátením",
      },
      netSales: {
        label: "Tržby z pokladnice po vrátení",
        description:
          "Dokončené predaje po odpočítaní platieb vrátených v tom istom období",
      },
      refunds: {
        label: "Vrátenia v pokladnici",
      },
      openTills: {
        label: "Otvorené pokladne",
      },
      tills: {
        label: "Pokladne",
      },
    },
    sales: {
      one: "1 predaj",
      many: "Predaje: {{count}}",
    },
    refunds: {
      one: "1 vrátená platba",
      many: "Vrátené platby: {{count}}",
    },
    tillsActive: "Aktívne: {{active}} z {{total}}",
    columns: {
      till: "Pokladňa",
      location: "Umiestnenie",
      currency: "Mena",
      expectedCash: "Hotovosť, ktorá má byť v pokladnici",
      status: "Stav",
    },
    states: {
      selling: "Predáva",
      ready: "Pripravená",
      inactive: "Neaktívna",
    },
    actions: {
      openRegister: "Predávať",
      reviewShift: "Skontrolovať hotovosť",
      closeTill: "Spočítať hotovosť",
      openTill: "Otvoriť zmenu",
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
