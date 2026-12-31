import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    receivablesAgingTotal: "Otvorené pohľadávky spolu",
    cashDesks: "Hotovosť v každej pokladnici",
  },
  tags: {
    accounting: "Účtovníctvo",
  },
  get: {
    title: "Čísla z účtovníctva",
    titleShort: "Čísla",
    description:
      "Stav pokladnice a bánk, zisk a stav kníh ako čísla pre prehľady.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, ktorej prehľad sa má zobraziť",
      },
      range: "Obdobie",
      figures: "Len tieto čísla",
    },
    figures: {
      ratioHistory: {
        ratios: "Finančné ukazovatele v čase",
        amounts: "Sumy, z ktorých sa počítajú finančné ukazovatele",
        periodKind: "Porovnať podľa",
        periods: "Obdobia",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "Mena",
        dimension: "Nákladové stredisko alebo projekt",
        revenue: "Výnosy za posledné mesiace",
        expenses: "Náklady za posledné mesiace",
        result: "Zisk za posledné mesiace",
        summary: "Kam smerujú výnosy, náklady a zisk",
        monthly: "Výnosy, náklady a zisk podľa mesiacov",
        movers: "Najväčšie zmeny: posledné 3 mesiace oproti 3 predchádzajúcim",
      },
      cashBalance: {
        label: "Pokladnica a bankové účty",
        description:
          "Zaúčtovaný stav všetkých pokladníc a bankových účtov k dnešku",
        lastPosted:
          "Posledný zaúčtovaný pokladničný/bankový zápis: {{timestamp}}",
      },
      profit: {
        label: "Zisk",
        description: "Výnosy mínus náklady zo zaúčtovaných zápisov do dneška",
      },
      income: {
        label: "Výnosy",
        description: "Zaúčtované výnosy do dneška",
      },
      costs: {
        label: "Náklady",
        description: "Zaúčtované náklady do dneška",
      },
      topCosts: {
        label: "Kam išli peniaze?",
        description: "Najväčšie náklady mesiaca od najdrahších",
        name: "Druh nákladu",
      },
      resultByMonth: {
        label: "Výnosy a náklady po mesiacoch",
        description: "Zaúčtované výnosy, náklady a zisk za každý mesiac",
      },
      receivablesByAge: {
        customer: "Otvorené pohľadávky podľa zákazníkov",
        label: "Neuhradené faktúry podľa omeškania",
        description: "Koľko dlhujú zákazníci, podľa dní po splatnosti",
        age: "Po splatnosti",
        amount: "Suma",
      },
      payablesByAge: {
        approved: "Schválené a nezaplatené faktúry",
        received: "Faktúry čakajúce na schválenie",
        disputed: "Sporné faktúry",
        label: "Nezaplatené faktúry dodávateľov",
        description: "Schválené faktúry dodávateľov, podľa dní po splatnosti",
      },
      cashIn30Days: {
        label: "Peniaze o 30 dní",
        description: "Pokladnica a banka dnes a očakávané príjmy a výdavky",
      },
      forecastDetails: {
        startingCash: "Počiatočný stav peňazí",
        horizons: "Výhľad hotovosti podľa obdobia",
        buckets: "Peňažné toky podľa časového pásma",
        warnings: "Upozornenia výhľadu hotovosti",
      },
      cashForecast: {
        label: "Očakávané peniaze",
        description: "Pokladnica a banka dnes a o 30, 60 a 90 dní",
        date: "Dátum",
        cash: "Peniaze",
      },
      planAndActual: {
        label: "Plán a skutočnosť",
        description: "Výnosy, náklady a zisk aktívneho rozpočtu",
      },
      budgetVariance: {
        budget: "Rozpočet",
        accounts: "Plán a skutočnosť podľa účtov",
        months: "Plán a skutočnosť podľa mesiacov",
        alerts: "Účty, ktoré sa odchyľujú od plánu",
      },
      cashFlow: {
        label: "Peňažné toky",
        description: "Peniaze z podnikania, investícií a financovania",
        operating: "Bežná činnosť",
        investing: "Investície",
        financing: "Financovanie",
        other: "Nezaradené",
        change: "Zmena stavu peňazí",
      },
      auditFindings: {
        label: "Zistenia na kontrolu",
        description:
          "Označené zápisy a platby, ktoré ešte nikto neskontroloval",
      },
      expensesToApprove: {
        label: "Výdavky na schválenie",
        description: "Vyúčtovania, ktoré čakajú na tvoje rozhodnutie",
        link: "Vyúčtovania výdavkov",
      },
      expensesToReimburse: {
        label: "Výdavky na preplatenie",
        description:
          "Zaúčtované vyúčtovania, ktoré zamestnanec ešte nedostal preplatené",
      },
      debtLeft: {
        label: "Zostávajúci dlh",
        description: "Koľko ešte treba splatiť z úverov a lízingov, bez úrokov",
      },
      nextInstalments: {
        label: "Najbližšie splátky",
        description: "Ďalšia splátka každého úveru a lízingu",
        loan: "Úver",
        due: "Splatnosť",
      },
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "Cyklus obratu peňazí (CCC)",
        financialLiquidity: "Likvidita a pracovný kapitál",
        financialProfitability: "Rentabilita a marže",
        financialDebt: "Zadlženosť a úrokové krytie",
        financialEfficiency: "Aktivita a cyklus obratu peňazí",
        financialDupont: "DuPont 3-faktorový rozklad ROE",
        financialVerticalPnl: "Vertikálna analýza — Výsledovka (% z výnosov)",
        financialVerticalBalance: "Vertikálna analýza — Súvaha (% z aktív)",
        financialRisk: "Predbežné modely finančného zdravia a rizika",
      },
      quickRatio: {
        label: "Bežná likvidita",
        description:
          "Peniaze a pohľadávky voči krátkodobým dlhom. Pod 1 je to napäté",
      },
      grossMargin: {
        label: "Hrubá marža",
        description: "Podiel tržieb po odpočítaní nákladov na tovar",
      },
      netMargin: {
        label: "Čistá marža",
        description: "Podiel tržieb, ktorý zostane ako zisk",
      },
      equityRatio: {
        label: "Podiel vlastného kapitálu",
        description: "Časť majetku, ktorá patrí samotnej firme",
      },
      books: {
        label: "Stav kníh",
        description:
          "Dnes otvorené obdobie a zápisy, ktoré ešte nie sú zaúčtované",
        currentPeriod: "Aktuálne obdobie",
        noPeriod: "Nie je otvorené žiadne obdobie",
        noPeriodHint: "Pred zaúčtovaním zápisov otvorte účtovné obdobie.",
        reviewPeriods: "Skontrolovať a uzavrieť",
        drafts: "Nezaúčtované návrhy",
      },
      openBankLines: {
        label: "Otvorené bankové pohyby",
        description: "Pohyby, ku ktorým ešte nie je priradený zápis",
      },
      cashDesks: {
        label: "Hotovosť v pokladnici",
        description:
          "Koľko je podľa pokladničnej knihy teraz v každej pokladni",
        desk: "Pokladňa",
      },
      ledgerForecast: {
        historyMonths: "Mesiace histórie",
        horizonMonths: "Mesiace dopredu",
        currency: "Mena",
        dimension: "Nákladové stredisko alebo projekt",
        revenue: "Predpokladané výnosy",
        expenses: "Predpokladané náklady",
        result: "Predpokladaný zisk",
        months: "Prognóza po mesiacoch",
        history: "Mesiace, z ktorých vychádza prognóza zisku",
        notes: "Poznámky k prognóze zisku",
      },
      resultForecast: {
        label: "Očakávaný zisk podľa mesiacov",
        description:
          "Príjmy, náklady a zisk ďalších šiestich mesiacov podľa zaúčtovaných mesiacov",
      },
      breakEven: {
        status: "Bod zvratu: stav",
        summary: "Bod zvratu a príspevok na úhradu",
        accounts: "Fixné a variabilné náklady podľa účtov",
        unitsSold: "Predané kusy",
        label: "Tržby do bodu zvratu",
        description: "Koľko treba v období predať, kým zostane zisk",
      },
      safetyMargin: {
        label: "Bezpečnostná rezerva",
        description: "O koľko môžu tržby klesnúť, kým vznikne strata",
      },
      resultByDimension: {
        label: "Zisk podľa stredísk",
        description: "Príjmy a náklady strediska, oddelenia alebo projektu",
        name: "Stredisko",
      },
      openingCash: { label: "Začiatočný stav peňažných prostriedkov" },
      closingCash: { label: "Konečný stav peňažných prostriedkov" },
      equityIncome: { label: "Výsledok hospodárenia za obdobie" },
      capitalMovements: { label: "Pohyby základného imania (netto)" },
      dividends: { label: "Dividendy a podiely na zisku" },
      equity: {
        label: "Vlastné imanie",
        description:
          "Čo patrí vlastníkom na konci obdobia v porovnaní so začiatkom",
      },
      currentRatio: {
        label: "Bežná likvidita",
        description:
          "Krátkodobý majetok vrátane zásob voči krátkodobým záväzkom",
      },
      debtToEquity: {
        label: "Dlh k vlastnému imaniu",
        description: "Koľko firma dlhuje na jednotku vlastného imania",
      },
      daysToCollect: {
        label: "Dni do úhrady od zákazníkov",
        description: "Priemerný čas od faktúry po prijatie peňazí",
      },
      returnOnEquity: {
        label: "Návratnosť vlastného imania",
        description: "Zisk v pomere k vlastnému imaniu",
      },
      marginsByMonth: {
        label: "Marže podľa mesiacov",
        description:
          "Hrubá marža, čistá marža a podiel vlastného imania za dvanásť mesiacov",
        month: "Mesiac",
      },
      postingProblems: {
        label: "Problémy so zaúčtovaním",
        description:
          "Doklady bez zaúčtovania a zápisy, ktoré nesedia s dokladom",
        missingLines: "Chýbajúce riadky zápisov",
        invalidLegs: "Neplatné riadky účtovného zápisu",
        invoiceLink: "Prepojenia účtovných zápisov s odberateľskými faktúrami",
        billLink: "Prepojenia účtovných zápisov s dodávateľskými faktúrami",
      },
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Vyžaduje sa prihlásenie",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte zadané údaje.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "K tejto spoločnosti nemáte prístup.",
      },
      server: {
        title: "Chyba servera",
        description: "Prehľad sa nepodarilo načítať.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt údajov",
      },
      network: {
        title: "Chyba siete",
        description: "Server sa nepodarilo kontaktovať",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Firma sa nenašla",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Úspech",
      description: "Údaje prehľadu boli načítané.",
    },
  },
};
