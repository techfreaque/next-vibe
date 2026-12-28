import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  yes: "Áno",
  no: "Nie",
  tags: {
    accounting: "Účtovníctvo",
    nonprofit: "Neziskové organizácie",
    statements: "Výkazy",
  },
  enums: {
    sphere: {
      main: "Hlavná činnosť",
      business: "Podnikateľská činnosť",
      ideal: "Nekomerčná (ideálna) oblasť",
      assetManagement: "Správa majetku",
      purposeOperation: "Činnosť slúžiaca účelu organizácie",
      commercial: "Zárobková činnosť",
      statutoryUnpaid: "Štatutárna činnosť, bezodplatná",
      statutoryPaid: "Štatutárna činnosť, odplatná",
      mission: "Činnosť podľa poslania",
      trading: "Obchodná činnosť",
    },
    control: {
      notMarked:
        "Firma ešte nie je označená ako nezisková. Označte ju v nastaveniach neziskovej organizácie.",
      sphereWithoutDimension:
        "{{sphere}} nemá dimenziu. Všetky jej zápisy sa teraz účtujú do hlavnej činnosti.",
      taxableProfit:
        "{{sphere}} vykazuje zisk {{amount}}. Táto časť zvyčajne podlieha dani z príjmov.",
      thresholdExceeded:
        "Príjmy v oblasti {{sphere}} prekračujú ročný limit {{amount}}. Daňové dôsledky preverte so svojím účtovníkom.",
      notBalanced:
        "Aktíva sa nerovnajú záväzkom plus vlastným zdrojom (rozdiel {{amount}}). Pred použitím týchto výkazov skontrolujte účtovníctvo.",
      noCountryProfile:
        "Pre krajinu firmy zatiaľ nie sú pravidlá. Výkazy používajú všeobecné rozdelenie na činnosť podľa poslania a obchodnú činnosť.",
    },
  },
  statements: {
    title: "Výkazy neziskovej organizácie",
    titleShort: "Výkazy neziskovky",
    description:
      "Výnosy a náklady rozdelené podľa oblasti činnosti a majetok a záväzky ku koncu obdobia, pripravené z vášho účtovníctva pre združenie, nadáciu alebo inú neziskovú organizáciu.",
    submit: "Pripraviť výkazy",
    success: "Výkazy pripravené",
    draftNote:
      "Návrh z vášho účtovníctva na kontrolu účtovníkom. Neoverený audítorom a nepripravený na podanie.",
    genericProfile: "Bez uložených pravidiel krajiny",
    bySphereTitle: "Výsledok podľa oblasti činnosti",
    incomeTitle: "Výnosy a náklady",
    noMovements: "V tomto období nie sú žiadne zápisy výnosov ani nákladov.",
    assetsTitle: "Majetok a záväzky",
  },
  settings: {
    title: "Nastavenia neziskovej organizácie",
    titleShort: "Nastavenia neziskovky",
    description:
      "Označte firmu ako neziskovú a vyberte, ktoré nákladové stredisko alebo projekt označuje každú oblasť činnosti.",
    submit: "Uložiť",
    success: "Nastavenia uložené",
    untagged: "Všetky zápisy bez dimenzie oblasti",
    howItWorks:
      "Zápisy označte dimenziou ich oblasti. Neoznačené zápisy sa počítajú do hlavnej činnosti. Ak chcete priradenie zrušiť, vyberte oblasť a dimenziu nechajte prázdnu.",
  },
  fields: {
    currencyPlaceholder: "Mena firmy",
    companyId: "Firma",
    from: "Od",
    fromHelp: "Prázdne: 1. januára tohto roka.",
    to: "Do",
    currency: "Mena",
    currencyHelp: "Nechajte prázdne pre menu firmy.",
    reportCompanyName: "Firma",
    reportCurrency: "Mena",
    country: "Pravidlá krajiny",
    draft: "Návrh",
    legalBasis: "Právny základ",
    isNonprofit: "Nezisková organizácia",
    isNonprofitHelp:
      "Združenie, nadácia, charita alebo iná organizácia, ktorá nerozdeľuje zisk.",
    sphereDimensions: "Oblasti a ich dimenzie",
    spheres: "Oblasti",
    incomeAccounts: "Výnosy a náklady",
    totalRevenue: "Výnosy",
    totalExpenses: "Náklady",
    totalResult: "Výsledok",
    assets: "Majetok",
    liabilities: "Záväzky",
    totalAssets: "Majetok spolu",
    totalLiabilities: "Záväzky spolu",
    netAssets: "Vlastné zdroje",
    isBalanced: "Vyrovnané",
    controls: "Kontroly",
    sphere: "Oblasť činnosti",
    sphereHelp: "Platia len oblasti krajiny, v ktorej firma sídli.",
    dimensionId: "Nákladové stredisko alebo projekt",
    dimensionHelp:
      "Vyberte podľa názvu. Ak chcete priradenie zrušiť, pole nechajte prázdne.",
    taxable: "Zvyčajne zdaniteľné",
    code: "Číslo",
    name: "Účet",
    total: "Spolu",
    income: "výnosy",
    kind: "Strana",
    amount: "Suma",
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
    invalidRange: "Dátum konca je pred dátumom začiatku.",
    sphereNotInProfile: "Táto oblasť v pravidlách krajiny firmy neexistuje.",
  },
};
