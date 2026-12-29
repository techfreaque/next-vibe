import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "Skladové hospodárstvo",
    dashboard: "prehľad",
  },
  get: {
    title: "Prehľad zásob",
    titleShort: "Prehľad",
    description: "Čo je na sklade, čo dochádza a ktoré presuny sú na ceste.",
    companyId: {
      label: "Firma",
      description: "Firma, ktorej údaje sa zobrazia v prehľade",
    },
    period: "Obdobie",
    noCompany:
      "Zatiaľ nepatríte do žiadnej firmy. Založte si ju alebo požiadajte o pozvánku.",
    noWarehouses: {
      title: "Zatiaľ žiadne sklady",
      message: "Vytvorte sklad a začnite prijímať a presúvať zásoby.",
    },
    actions: {
      createProduct: "Pridať produkt",
      reorder: "Doobjednať",
      newTransfer: "Nový presun",
      receiveStock: "Prijať zásoby",
      createWarehouse: "Vytvoriť sklad",
    },
    links: {
      stock: "Stav zásob",
      transfers: "Presuny",
      warehouses: "Sklady",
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
