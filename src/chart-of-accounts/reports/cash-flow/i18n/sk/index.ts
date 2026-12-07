import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Prehľad peňažných tokov",
  titleShort: "Peňažné toky",
  description:
    "Prehľad peňažných tokov nepriamou metódou, ktorý odsúhlasuje začiatočný a konečný stav peňažných prostriedkov zo zaúčtovaných pohybov hlavnej knihy.",
  companyId: {
    label: "Spoločnosť",
    description: "Spoločnosť, pre ktorú sa zostavuje prehľad peňažných tokov",
    placeholder: "Vyberte spoločnosť",
  },
  from: {
    label: "Dátum od",
    description: "Prvý deň vykazovaného obdobia",
    placeholder: "RRRR-MM-DD",
  },
  to: {
    label: "Dátum do",
    description: "Posledný deň vykazovaného obdobia",
    placeholder: "RRRR-MM-DD",
  },
  currency: {
    label: "Mena",
    placeholder: "Automaticky",
  },
  response: {
    company: "Spoločnosť",
    currency: "Mena",
    from: "Dátum od",
    to: "Dátum do",
    accountId: "ID účtu",
    code: "Číslo účtu",
    name: "Účet",
    subtype: "Podtyp",
    amount: "Peňažný vplyv",
    openingBalance: "Začiatočný zostatok",
    closingBalance: "Konečný zostatok",
    openingCash: "Začiatočný stav peňažných prostriedkov",
    closingCash: "Konečný stav peňažných prostriedkov",
    netChangeInCash: "Čistá zmena peňažných prostriedkov",
    netIncome: "Výsledok hospodárenia (zisk / strata)",
    totalRevenue: "Výnosy spolu",
    totalExpenses: "Náklady spolu",
    operatingNonCash: "Nepeňažné úpravy",
    totalNonCashAdjustments: "Nepeňažné úpravy spolu",
    operatingWorkingCapital: "Zmeny pracovného kapitálu",
    totalWorkingCapitalChanges: "Zmeny pracovného kapitálu spolu",
    operatingCashFlow: "Peňažné toky z prevádzkovej činnosti",
    investing: "Investičná činnosť",
    investingCashFlow: "Peňažné toky z investičnej činnosti",
    financing: "Finančná činnosť",
    financingCashFlow: "Peňažné toky z finančnej činnosti",
    unclassified: "Nezaradené súvahové pohyby",
    unclassifiedCashFlow: "Nezaradené pohyby spolu",
    cashSummary: "Rozpis peňažných prostriedkov a ekvivalentov",
    computedClosingCash: "Vypočítaný konečný stav",
    difference: "Rozdiel odsúhlasenia",
    reconciles: "Odsúhlasené",
  },
  widget: {
    selectCompany: "Vyberte spoločnosť na zobrazenie prehľadu peňažných tokov.",
    back: "Späť",
    switchReport: "Prepnúť zostavu",
    navProfitLoss: "Výkaz ziskov a strát",
    navBalanceSheet: "Súvaha",
    navTrialBalance: "Hlavná kniha — obratová predvaha",
    navPostingReview: "Kontrola účtovania",
    periodRange: "{{from}} až {{to}}",
    reconciled: "Odsúhlasené",
    reconciledDetail:
      "Začiatočný stav plus prevádzkové, investičné a finančné peňažné toky presne zodpovedá konečnému stavu peňažných prostriedkov.",
    discrepancy: "Rozdiel: {{amount}}",
    discrepancyDetail:
      "Vypočítaný konečný stav sa líši od hlavnej knihy o {{amount}}. Skontrolujte zápisy v Kontrole účtovania.",
    operatingSection: "Prevádzková činnosť (nepriama metóda)",
    nonCashSubheading: "Nepeňažné úpravy (odpisy a oprávky)",
    workingCapitalSubheading: "Zmeny pracovného kapitálu",
    investingSection: "Investičná činnosť",
    financingSection: "Finančná činnosť",
    unclassifiedSection: "Nezaradené súvahové pohyby",
    unclassifiedHint:
      "{{count}} súvahový(ch) účtov používa všeobecný podtyp a sú zobrazené tu, aby v odsúhlasení nič nechýbalo.",
    cashSummarySection: "Odsúhlasenie peňažných prostriedkov a ekvivalentov",
    noMovements: "Žiadne pohyby v tejto sekcii za zvolené obdobie.",
    noCashAccounts:
      "Žiadne zostatky pokladnice alebo bankových účtov za zvolené obdobie.",
    colAccount: "Účet",
    colSubtype: "Podtyp",
    colOpening: "Začiatočný",
    colClosing: "Konečný",
    colCashEffect: "Peňažný vplyv",
    colPeriodChange: "Zmena v období",
    drillHint:
      "Kliknutím na riadok účtu otvoríte jeho hlavnú knihu za zvolené obdobie.",
    managementNoticeTitle: "Manažérska účtovná zostava",
    managementNoticeBody:
      "Prehľad peňažných tokov nepriamou metódou vypočítaný zo zaúčtovaných pohybov hlavnej knihy na manažérsku kontrolu. Nejde o certifikované zákonné podanie.",
    downloadCsv: "Stiahnuť CSV",
    copyCsv: "Kopírovať CSV",
    copiedCsv: "CSV skopírované",
    copyFailed: "CSV sa nepodarilo skopírovať. Skúste to znova.",
    sectionCol: "Sekcia",
    summarySection: "Odsúhlasenie hotovosti",
  },
  tags: {
    ledger: "Hlavná kniha",
    reports: "Zostavy",
    cashFlow: "Peňažné toky",
  },
  errors: {
    unauthorized: {
      title: "Neautorizovaný prístup",
      description:
        "Na zobrazenie prehľadu peňažných tokov sa vyžaduje prihlásenie.",
    },
    validation: {
      title: "Neplatné parametre",
      description:
        "Skontrolujte vybranú spoločnosť, dátumové rozmedzie a filter meny.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie zobrazovať zostavy tejto spoločnosti.",
    },
    server: {
      title: "Prehľad peňažných tokov sa nepodarilo vypočítať",
      description:
        "Pri výpočte prehľadu peňažných tokov nastala neočakávaná chyba.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Nastala neznáma chyba.",
    },
    conflict: {
      title: "Zmiešané meny v hlavnej knihe",
      description:
        "Zápisy obsahujú viacero mien bez úplného prepočtu do funkčnej meny. Vyberte konkrétny filter meny.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa pripojiť k serveru. Skontrolujte pripojenie.",
    },
    notFound: {
      title: "Spoločnosť nenájdená",
      description: "Požadovaná spoločnosť sa nenašla.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny.",
    },
  },
  success: {
    title: "Prehľad peňažných tokov je pripravený",
    description:
      "Prehľad peňažných tokov bol vypočítaný zo zaúčtovaných pohybov hlavnej knihy.",
  },
};
