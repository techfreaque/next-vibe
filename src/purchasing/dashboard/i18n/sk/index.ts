import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Nákup",
    dashboard: "prehľad",
  },
  get: {
    title: "Prehľad nákupu",
    titleShort: "Prehľad",
    description:
      "Platby dodávateľom, najnovšie faktúry, otvorené objednávky a dodávky vašej firmy.",
    companyId: {
      label: "Firma",
      description: "Firma, ktorej údaje sa zobrazia v prehľade",
    },
    period: "Obdobie",
    noCompany:
      "Zatiaľ nepatríte do žiadnej firmy. Založte si ju alebo požiadajte o pozvánku.",
    actions: {
      newOrder: "Nová nákupná objednávka",
      newSupplier: "Nový dodávateľ",
    },
    links: {
      orders: "Všetky nákupné objednávky",
      suppliers: "Dodávatelia",
      bills: "Dodávateľské faktúry",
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
