import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  sales: {
    title: "Predaj a zisk podľa produktov",
    period: "Obdobie",
    description:
      "Porovnaj predaj a zisti, koľko zostane po odpočítaní evidovaných nákladov na produkty.",
    noCompany:
      "Vyber firmu a pozri si, koľko priniesol predaj každého produktu.",
  },
  tags: {
    products: "Produkty",
    catalog: "Katalóg",
    list: "Zoznam",
  },
  enums: {
    productType: {
      service: "Služba",
      physical: "Tovar",
      digital: "Digitálny produkt",
    },
  },
  get: {
    title: "Produkty",
    titleShort: "Produkty",
    description:
      "Načítať všetky produkty z katalógu. Filtrovať možno podľa firmy, kategórie, typu alebo stavu aktivity.",
    companyId: {
      label: "Firma",
      description: "Filtrovať produkty podľa tejto firmy",
    },
    categoryId: {
      label: "Kategória",
      description: "Filtrovať produkty podľa tejto kategórie",
    },
    type: {
      label: "Typ produktu",
      description:
        "Filtrovať podľa služby, fyzického tovaru alebo digitálneho produktu",
      placeholder: "Všetky typy",
    },
    isActive: {
      label: "Iba aktívne",
      description: "Zobraziť iba aktívne produkty",
    },
    page: {
      label: "Strana",
      description: "Číslo strany (od 1)",
    },
    pageSize: {
      label: "Na stranu",
      description: "Počet výsledkov na stranu (najviac 100)",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte nastavenie filtrov a skúste to znova",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na zobrazenie katalógu sa prihláste",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáte oprávnenie zobraziť tento katalóg",
      },
      conflict: {
        title: "Konflikt",
        description: "Nastal konflikt",
      },
      server: {
        title: "Chyba servera",
        description: "Na našej strane nastala chyba. Skúste to znova.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Skontrolujte pripojenie a skúste to znova",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Nenašli sa žiadne produkty",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Produkty načítané",
      description: "Produkty z katalógu sú uvedené nižšie.",
    },
    customFilters: "Filtre vlastných polí",
    response: {
      defaultTaxRate: "Sadzba DPH produktu",
      custom: "Vlastné polia",
      customFields: "Definície vlastných polí",
      id: "ID produktu",
      name: "Názov produktu",
      type: "Typ",
      sku: "SKU",
      basePrice: "Základná cena",
      currency: "Mena",
      unit: "Merná jednotka",
      isActive: "Aktívny",
      isSubscription: "Predplatné",
      billingInterval: "Interval fakturácie",
      categoryId: "Kategória",
      createdAt: "Vytvorené",
      total: "Spolu",
    },
    widget: {
      checkout: "Ponuky predávané platformou",
      checkoutHint:
        "Skontrolujte programy a balíky s cenami pre tento trh. Ak chcete prepojiť predaj s účtovníctvom, vyberte nižšie firemný produkt a nastavte jeho platobnú ponuku.",
      checkoutReference: "Identifikátor ponuky",
      checkoutCredits: "Kredity v cene",
      oneTime: "Jednorazová cena",
      searchPage: "Názov, kód produktu alebo základná cena",
      noMatches: "Na tejto strane sa nenašli žiadne zodpovedajúce produkty",
      retry: "Skúste znova",
      previous: "Predchádzajúca",
      next: "Nasledujúca",
      status: "Stav",
      import: "Importovať",
      addProduct: "Pridať produkt",
      active: "Aktívny",
      inactive: "Neaktívny",
      empty:
        "Nenašli sa žiadne produkty. Upravte filtre alebo pridajte nový produkt.",
      columnProduct: "Produkt",
      columnTypePrice: "Typ, cena a stav",
      filterLoad: "Načítať",
      filterAllTypes: "Všetky typy",
      filterActiveOnly: "Iba aktívne",
      filterAllStatus: "Všetky stavy",
      recurring: "Opakovaná fakturácia",
      billingMonthly: "Mesačne",
      billingYearly: "Ročne",
      navCategories: "Kategórie",
      navTaxRates: "Sadzby DPH",
      back: "Späť",
      count: "Produkty: {{count}}",
      countOne: "Produkty: 1",
      columnSku: "Kód",
      columnPrice: "Cena",
      emptyTitle: "Zatiaľ žiadne produkty",
      emptyMessage:
        "Tu sú produkty a služby, ktoré predávate. Faktúry, pokladnica aj nákup z nich preberajú cenu, jednotku a DPH.",
      clearFilters: "Zrušiť filtre",
    },
  },
};
