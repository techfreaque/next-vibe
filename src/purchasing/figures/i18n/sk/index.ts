import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Nákup",
  },
  get: {
    title: "Čísla nákupu",
    titleShort: "Čísla",
    description:
      "Platby dodávateľom, otvorené objednávky a dodávky ako čísla pre prehľady.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, ktorej údaje sa zobrazia v prehľade",
      },
      range: "Obdobie",
      figures: "Len tieto čísla",
    },
    figures: {
      paidToSuppliers: {
        label: "Zaplatené dodávateľom",
        description: "Bankové platby priradené dodávateľovi",
      },
      paymentsWithoutBill: {
        label: "Platby bez faktúry",
        description: "Bankové platby dodávateľom, ku ktorým chýba faktúra",
      },
      topSuppliers: {
        label: "Najväčší dodávatelia",
      },
      draftOrders: {
        label: "Rozpracované nákupné objednávky",
      },
      confirmedOrders: {
        label: "Potvrdené nákupné objednávky",
      },
      ordersToReceive: {
        label: "Čakajú na dodanie",
        description:
          "Odoslané alebo potvrdené objednávky, ktorých tovar ešte neprišiel celý",
      },
      lateDeliveries: {
        label: "Meškajúce dodávky od dodávateľov",
      },
      activeSuppliers: {
        label: "Aktívni dodávatelia",
      },
      openOrderValue: {
        label: "Tovar na ceste, s daňou",
        description:
          "Čo ešte treba dodať z odoslaných a potvrdených objednávok",
      },
      upcomingDeliveries: {
        label: "Najbližšie dodávky",
      },
      supplierPerformanceRanking: "Rebríček dodávateľov",
      supplierPerformanceByMonth: "Výkon dodávateľov podľa mesiacov",
      supplierReliability: {
        label: "Spoľahlivosť dodávateľov",
        description:
          "Dodávky načas a kompletné za posledných 12 mesiacov, najslabší ako prví",
      },
    },
    payments: {
      one: "1 platba",
      many: "Platby: {{count}}",
    },
    dueSoon: {
      one: "1 s termínom do 7 dní",
      many: "{{count}} s termínom do 7 dní",
    },
    columns: {
      supplier: "Dodávateľ",
      bills: "Faktúry",
      withoutBill: "Bez faktúry",
      paid: "Zaplatené",
      billed: "Fakturované",
      order: "Objednávka",
      expected: "Očakávaná",
      total: "Tovar na ceste, s daňou",
    },
    late: "Po termíne",
    links: {
      orders: "Všetky nákupné objednávky",
      suppliers: "Dodávatelia",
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
