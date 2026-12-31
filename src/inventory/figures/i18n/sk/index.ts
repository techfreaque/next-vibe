import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    prepaidMovements: "Pohyby predplateného podľa mesiacov",
    prepaidDifference: "Predplatené: rozdiel oproti hlavnej knihe",
    prepaidLedger: "Predplatené podľa hlavnej knihy",
    stockProductValues: "Hodnota zásob podľa produktov",
    stockCurrencyTotals: "Hodnota zásob podľa mien",
  },
  tags: {
    inventory: "Skladové hospodárstvo",
  },
  get: {
    title: "Čísla skladu",
    titleShort: "Čísla",
    description:
      "Produkty na sklade, dochádzajúce a vypredané, presuny a sklady ako čísla pre prehľady.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, ktorej údaje sa zobrazia v prehľade",
      },
      range: "Obdobie",
      figures: "Len tieto čísla",
    },
    figures: {
      productsInStock: {
        label: "Produkty na sklade",
      },
      productsOutOfStock: {
        label: "Vypredané produkty",
      },
      productsLowOnStock: {
        label: "Produkty s nízkou zásobou",
      },
      transfersInTransit: {
        label: "Presuny na ceste",
      },
      warehouses: {
        label: "Sklady",
      },
      stockToWatch: {
        label: "Dnes sa míňa alebo je vypredané",
      },
      stockValue: {
        label: "Hodnota zásob",
        description:
          "Nákupná cena tovaru na sklade, najstarší sa vydáva ako prvý",
      },
      expiringValue: {
        label: "Hodnota pred koncom trvanlivosti",
        description: "Nákupná cena šarží, ktorým do 30 dní skončí trvanlivosť",
      },
      expiredValue: {
        label: "Hodnota po trvanlivosti",
        description: "Nákupná cena šarží po dátume trvanlivosti",
      },
      stockByAge: {
        label: "Zásoby podľa veku",
        description: "Ako dlho je tovar na sklade",
      },
      prepaidValue: {
        label: "Predplatené u dodávateľov",
        description: "Koľko zostáva na účtoch platených vopred",
      },
      prepaidLow: {
        label: "Zostatky na dobitie",
        description: "Predplatené účty, ktoré sú takmer alebo úplne prázdne",
      },
      prepaidBalances: {
        label: "Predplatené podľa dodávateľa",
        description: "Najväčší zostatok ako prvý",
      },
    },
    columns: {
      reorder: "Doobjednanie",
      supplier: "Dodávateľ",
      age: "Vek",
      quantity: "Množstvo",
      value: "Hodnota",
      product: "Produkt",
      warehouse: "Sklad",
      available: "Dostupné",
    },
    reorder: {
      noRule: "Minimálna zásoba nie je nastavená",
      covered: "Tovar na ceste pokryje minimum",
      needed: "Treba doobjednať",
      inactive: "Produkt nie je aktívny",
    },
    unnamedProduct: "Produkt bez názvu",
    actions: {
      newOrder: "Vytvoriť objednávku ručne",
    },
    links: {
      valuation: "Ocenenie zásob",
      stock: "Stav zásob",
      transfers: "Presuny",
      warehouses: "Sklady",
      reorder: "Čo doobjednať",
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
