import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Hlavná kniha",
  titleShort: "Hlavná kniha",
  description:
    "Každý účet s počiatočným stavom, každý zápis s dokladom a konečný stav.",
  tag: "Hlavná kniha",
  company: {
    label: "Firma",
    description: "Firma, ktorej účtovníctvo chceš prezrieť.",
    placeholder: "Vyber firmu",
  },
  currency: {
    label: "Mena",
    description:
      "Nechaj prázdne pre menu firmy. Kód meny zobrazí len zápisy v tejto mene.",
  },
  dateFrom: {
    label: "Od",
    description: "Prvý deň obdobia.",
  },
  dateTo: {
    label: "Do",
    description: "Posledný deň obdobia.",
  },
  accountCodeFrom: {
    label: "Účet od",
    description: "Najnižšie číslo účtu v zostave.",
  },
  accountCodeTo: {
    label: "Účet do",
    description: "Najvyššie číslo účtu v zostave.",
  },
  accountType: {
    label: "Druh účtu",
    description:
      "Zobraz len aktíva, pasíva, vlastné imanie, výnosy alebo náklady.",
  },
  accountTypes: {
    ASSET: "Aktíva",
    LIABILITY: "Pasíva",
    EQUITY: "Vlastné imanie",
    REVENUE: "Výnosy",
    EXPENSE: "Náklady",
  },
  page: {
    label: "Strana",
  },
  pageSize: {
    label: "Účtov na stranu",
    description: "Koľko účtov ukáže jedna strana, každý so všetkými zápismi.",
  },
  columns: {
    code: "Číslo účtu",
    account: "Účet",
    opening: "Počiatočný stav",
    debit: "MD",
    credit: "D",
    closing: "Konečný stav",
    date: "Dátum",
    entry: "Zápis",
    source: "Doklad",
    partner: "Partner",
    description: "Text",
    balance: "Zostatok",
  },
  totals: {
    accounts: "Účty",
    debits: "Obrat MD",
    credits: "Obrat D",
    balanced: "MD sa rovná D",
  },
  widget: {
    back: "Späť",
    selectCompany: "Vyber firmu a otvor jej hlavnú knihu.",
    loading: "Načítavam hlavnú knihu",
    empty: "V tomto období nie sú žiadne zápisy ani zostatky.",
    noLines: "V období nie sú zápisy",
    openingRow: "Počiatočný stav",
    closingRow: "Konečný stav",
    periodTotal: "Obraty obdobia",
    balanced: "Obraty MD a D za obdobie sedia.",
    unbalanced: "Obraty MD a D sa líšia o {{amount}}.",
    pageInfo: "Účty {{from}} až {{to}} z {{total}}",
    previous: "Predchádzajúce účty",
    next: "Ďalšie účty",
    openEntry: "Otvoriť zápis {{entry}}",
    openSource: "Otvoriť doklad",
    downloadCsv: "Stiahnuť CSV",
    copyCsv: "Kopírovať CSV",
    copiedCsv: "CSV skopírované",
    copyFailed: "Kopírovanie zlyhalo",
    mixedCurrency:
      "Zápisy sú vo viacerých menách bez hodnoty v mene firmy. Vyber menu.",
  },
  success: {
    title: "Hlavná kniha je pripravená",
    description: "Zápisy a zostatky za obdobie sú načítané.",
  },
  errors: {
    validation: {
      title: "Skontroluj filtre",
      description: "Vyber firmu a platné obdobie.",
    },
    unauthorized: {
      title: "Prihlás sa",
      description: "Prihlás sa, aby si videl hlavnú knihu.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Nemáš prístup k účtovníctvu tejto firmy.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Firma ani účet sa nenašli.",
    },
    server: {
      title: "Hlavnú knihu sa nepodarilo načítať",
      description: "Načítaj zostavu znova.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Skontroluj pripojenie a skús to znova.",
    },
    conflict: {
      title: "Viac mien",
      description: "Niektoré zápisy nemajú hodnotu v mene firmy. Vyber menu.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Skús to znova alebo kontaktuj podporu.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Pred odchodom zmeny ulož alebo zahoď.",
    },
  },
};
