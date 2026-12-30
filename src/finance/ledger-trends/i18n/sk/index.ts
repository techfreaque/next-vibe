import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Účtovníctvo",
    reports: "Výkazy",
    planning: "Plánovanie",
    forecast: "Prognóza",
  },
  enums: {
    direction: {
      up: "Rastie",
      down: "Klesá",
      flat: "Stabilné",
    },
    method: {
      linear: "Trendová čiara",
      seasonal: "Trendová čiara so sezónnosťou",
      average: "Priemer posledných mesiacov",
    },
  },
  trend: {
    title: "Vývoj výnosov a nákladov",
    titleShort: "Vývoj",
    description:
      "Mesiac po mesiaci z vášho účtovníctva: kam smerujú výnosy, náklady a zisk v porovnaní s minulým mesiacom a minulým rokom a ktoré účty sa zmenili najviac.",
    submit: "Zobraziť vývoj",
    success: "Vývoj vypočítaný",
    partialMonth:
      "Posledný mesiac ešte prebieha. Jeho hodnoty budú rásť až do konca mesiaca.",
    summaryTitle: "Smer",
    perMonth: "mesiac",
    monthsTitle: "Mesiac po mesiaci",
    noData: "V týchto mesiacoch nie sú žiadne zápisy výnosov ani nákladov.",
    moversTitle: "Najväčšie zmeny: posledné 3 mesiace oproti 3 predchádzajúcim",
    noMovers: "Málo mesiacov na porovnanie alebo sa nič nezmenilo.",
  },
  forecast: {
    title: "Prognóza výnosov a nákladov",
    titleShort: "Prognóza",
    description:
      "Odhaduje výnosy, náklady a zisk na ďalšie mesiace zo zaúčtovanej histórie a opakovaných faktúr, s rozpätím a kontrolou, ako presne metóda sedela na minulosť.",
    submit: "Vypočítať prognózu",
    success: "Prognóza vypočítaná",
    draftNote:
      "Štatistický odhad zo zaúčtovaných mesiacov. Nie je to rozpočet ani prísľub: plánujte podľa neho a potom porovnajte so skutočnosťou.",
    insufficientHistory:
      "Len {{count}} mesiacov so zápismi. Kým ich nie je aspoň 6, prognóza používa priemer posledných mesiacov.",
    contractedNote:
      "V {{count}} mesiacoch sú už naplánované opakované faktúry vyššie ako trend, preto výnosy určujú ony.",
    dimensionNote:
      "Filtrované podľa dimenzie: opakované faktúry nie sú v tejto prognóze zahrnuté.",
    monthsTitle: "Prognóza po mesiacoch",
  },
  fields: {
    method: "Metóda",
    currencyPlaceholder: "Mena firmy",
    moreOptions: "Ďalšie možnosti",
    companyId: "Firma",
    endMonth: "Posledný mesiac",
    endMonthHelp:
      "Ľubovoľný deň posledného zobrazeného mesiaca. Prázdne: tento mesiac.",
    months: "Počet mesiacov",
    monthsHelp: "3 až 36. Predvolene 12.",
    currency: "Mena",
    currencyHelp: "Nechajte prázdne pre menu firmy.",
    dimensionId: "Nákladové stredisko alebo projekt",
    dimensionHelp: "Len zápisy priradené tejto dimenzii, vážené ich podielom.",
    historyMonths: "Mesiace histórie",
    historyMonthsHelp:
      "6 až 60, končí posledným uzavretým mesiacom. Predvolene 24. Sezónnosť potrebuje 24.",
    horizonMonths: "Mesiace dopredu",
    horizonMonthsHelp: "1 až 24. Predvolene 6.",
    reportCompanyName: "Firma",
    reportCurrency: "Mena",
    fromMonth: "Od",
    toMonth: "Do",
    partialLastMonth: "Posledný mesiac ešte prebieha",
    revenue: "Výnosy",
    expenses: "Náklady",
    result: "Zisk",
    monthRows: "Mesiace",
    movers: "Najväčšie zmeny",
    metric: "Ukazovateľ",
    direction: "Smer",
    slopePerMonth: "Zmena za mesiac",
    average: "Mesačný priemer",
    lastMonth: "Posledný mesiac",
    monthOverMonth: "oproti minulému mesiacu",
    yearOverYear: "oproti minulému roku",
    month: "Mesiac",
    movingAverage: "3-mesačný priemer",
    margin: "Marža",
    code: "Číslo",
    name: "Účet",
    kind: "Druh",
    prior: "3 mesiace predtým",
    recent: "Posledné 3 mesiace",
    change: "Zmena",
    historyFrom: "História od",
    historyTo: "História do",
    bookedHistoryMonths: "Mesiace so zápismi",
    revenueMethod: "Metóda pre výnosy",
    expensesMethod: "Metóda pre náklady",
    revenueBacktestErrorPercent: "Spätná odchýlka výnosov",
    expensesBacktestErrorPercent: "Spätná odchýlka nákladov",
    historyAverageRevenue: "Doterajšie priemerné výnosy",
    historyAverageExpenses: "Doterajšie priemerné náklady",
    totalRevenue: "Predpokladané výnosy",
    totalExpenses: "Predpokladané náklady",
    totalResult: "Predpokladaný zisk",
    contractedFloorMonths: "Mesiace určené opakovanými faktúrami",
    contractedIncluded: "Vrátane opakovaných faktúr",
    forecastMonths: "Mesiace prognózy",
    backtest:
      "Priemerná odchýlka za posledné 3 známe mesiace (výnosy / náklady)",
    range: "Pravdepodobné rozpätie (80 %)",
    contractedRevenue: "Už naplánované",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré hodnoty chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa, aby ste mohli používať účtovné nástroje.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme to nepovoľuje.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Firma alebo dimenzia tu neexistuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Výpočet zlyhal. Skúste to neskôr.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv uložte alebo zahoďte zmeny.",
    },
    conflict: {
      title: "Rôzne meny",
      description:
        "Zápisy vo viacerých menách bez hodnoty v mene firmy. Vyberte jednu menu.",
    },
    selectCompany: "Vyberte firmu.",
  },
};
