import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    periodKind: {
      year: "Roky",
      quarter: "Štvrťroky",
      month: "Mesiace",
    },
    direction: {
      improving: "Zlepšuje sa",
      worsening: "Zhoršuje sa",
      stable: "Stabilné",
      unknown: "Málo histórie",
    },
  },
  tags: {
    ratios: "finančné ukazovatele",
    reports: "výkazy",
  },
  ratios: {
    currentRatio: "Bežná likvidita",
    quickRatio: "Pohotová likvidita",
    cashRatio: "Okamžitá likvidita",
    grossMargin: "Hrubá marža",
    operatingMargin: "Prevádzková marža",
    netMargin: "Rentabilita tržieb",
    roa: "Rentabilita aktív (ROA)",
    roe: "Rentabilita vlastného kapitálu (ROE)",
    debtRatio: "Ukazovateľ zadlženosti",
    equityRatio: "Koeficient samofinancovania",
    debtToEquity: "Pomer cudzieho a vlastného kapitálu",
    interestCoverage: "Úrokové krytie",
    assetTurnover: "Obrat aktív",
    dso: "Doba inkasa pohľadávok v dňoch (DSO)",
    dpo: "Doba splácania záväzkov v dňoch (DPO)",
    dio: "Doba obratu zásob v dňoch (DIO)",
  },
  amounts: {
    revenue: "Tržby",
    netProfit: "Čistý zisk",
    totalAssets: "Aktíva spolu",
    totalEquity: "Vlastný kapitál",
    cash: "Pokladnica a banka",
  },
  history: {
    title: "Vývoj ukazovateľov",
    titleShort: "Vývoj ukazovateľov",
    description:
      "Hlavné finančné ukazovatele po rokoch, štvrťrokoch alebo mesiacoch vedľa seba: zmena oproti predchádzajúcemu obdobiu, priemer a smer. Uložené obdobia ukazujú, čo sa vtedy vykazovalo.",
    success: "Vývoj ukazovateľov načítaný",
    show: "Porovnať",
    saveSnapshot: "Uložiť uzavreté obdobia",
    toDate: "(k dnešnému dňu)",
    savedValue: "uložené: {{value}}",
    empty: "V týchto obdobiach nie sú žiadne zápisy",
    emptyMessage: "Vyberte viac období alebo dlhší typ obdobia.",
    formulaTitle: "Verzia vzorcov {{version}}",
    disclaimer:
      "Ukazovatele idú priamo zo zaúčtovaných zápisov a používajú rovnaké vzorce ako finančná analýza. Sú to manažérske čísla, nie overená účtovná závierka.",
    errors: {
      mixedCurrencies:
        "Účtovníctvo mieša meny bez súm v mene firmy, preto sa ukazovatele nedajú porovnať.",
    },
  },
  snapshot: {
    title: "Uložiť ukazovatele",
    titleShort: "Uložiť",
    description:
      "Zmrazí ukazovatele každého uzavretého obdobia spolu s použitou verziou vzorcov. Neskoršie zápisy do týchto období sa potom ukážu ako rozdiel.",
    success: "Ukazovatele uložené",
    submit: "Uložiť",
    result: "Uložené: {{saved}}. Už uložené skôr: {{kept}}.",
    errors: {
      nothingComplete:
        "Zatiaľ nie je žiadne uzavreté obdobie so zápismi na uloženie.",
    },
  },
  fields: {
    companyId: "Firma",
    periodKind: "Porovnať podľa",
    periods: "Obdobia",
    periodsHint: "Koľko období zobraziť vrátane aktuálneho (2 až 12).",
    currency: "Mena",
    formulaVersion: "Verzia vzorcov",
    columns: "Obdobia",
    ratios: "Ukazovatele",
    amounts: "Základné údaje",
    ratio: "Ukazovateľ",
    amount: "Hodnota",
    change: "Zmena oproti predchádzajúcemu obdobiu",
    average: "Priemer",
    trend: "Smer",
    overwrite: "Nahradiť uložené hodnoty",
    overwriteHint: "Prepíše skôr uložené hodnoty aktuálnymi číslami.",
    saved: "Uložené",
    kept: "Ponechané",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa a pokračujte.",
    },
    forbidden: {
      title: "Bez prístupu",
      description:
        "Na uloženie ukazovateľov potrebujete v tejto firme práva účtovníka, administrátora alebo vlastníka.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Táto firma neexistuje.",
    },
    server: {
      title: "Niečo sa pokazilo",
      description: "Ukazovatele sa nepodarilo vypočítať. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Stalo sa niečo neočakávané. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte zmeny, ktoré ešte nie sú uložené.",
    },
    conflict: {
      title: "Teraz to nejde",
      description:
        "Údaje sa zmenili. Načítajte stránku znova a skúste to ešte raz.",
    },
  },
};
