import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Prehľad zmien vlastného imania",
  titleShort: "Zmeny imania",
  description:
    "Stĺpcový prehľad vývoja vlastného imania zosúlaďujúci začiatočný zostatok, výsledok hospodárenia, vklady, rozdelenie zisku, fondy a konečný zostatok z zaúčtovanej hlavnej knihy.",
  companyId: {
    label: "Spoločnosť",
    description:
      "Spoločnosť, pre ktorú sa zostavuje prehľad zmien vlastného imania",
    placeholder: "Vyberte spoločnosť",
  },
  from: {
    label: "Od dátumu",
    description: "Prvý deň sledovaného obdobia",
    placeholder: "RRRR-MM-DD",
  },
  to: {
    label: "Do dátumu",
    description: "Posledný deň sledovaného obdobia",
    placeholder: "RRRR-MM-DD",
  },
  currency: {
    label: "Mena",
    placeholder: "Automaticky",
  },
  response: {
    company: "Spoločnosť",
    currency: "Mena",
    from: "Od dátumu",
    to: "Do dátumu",
    rowKey: "Pohyb",
    shareCapital: "Základné imanie",
    reserves: "Fondy a ostatné imanie",
    retainedEarnings: "Nerozdelený zisk / strata",
    currentPeriodResult: "Výsledok bežného obdobia",
    total: "Vlastné imanie spolu",
    accountId: "ID účtu",
    code: "Účet",
    name: "Názov účtu",
    subtype: "Podtyp",
    column: "Zložka vlastného imania",
    openingBalance: "Začiatočný zostatok",
    additions: "Prírastky",
    reductions: "Úbytky",
    transfers: "Prevody / úpravy",
    periodChange: "Zmena za obdobie",
    closingBalance: "Konečný zostatok",
    openingEquity: "Začiatočné vlastné imanie",
    closingEquity: "Konečné vlastné imanie",
    computedClosingEquity: "Vypočítané konečné imanie",
    netChangeInEquity: "Čistá zmena vlastného imania",
    netIncome: "Výsledok hospodárenia za obdobie",
    totalRevenue: "Výnosy spolu",
    totalExpenses: "Náklady spolu",
    capitalMovements: "Pohyby základného imania (netto)",
    capitalContributions: "Vklady do základného imania",
    capitalReductions: "Zníženie základného imania",
    dividendsDistributions: "Dividendy a podiely na zisku",
    retainedEarningsMovements: "Pohyby nerozdeleného výsledku",
    reserveMovements: "Pohyby fondov",
    priorPeriodAndReserveAdjustments: "Úpravy minulých období a tvorba fondov",
    difference: "Rozdiel zosúladenia",
    reconciles: "Zosúladené",
    matrix: "Matica zmien vlastného imania",
    accounts: "Rozpis účtov vlastného imania",
  },
  widget: {
    selectCompany:
      "Vyberte spoločnosť na zobrazenie prehľadu zmien vlastného imania.",
    back: "Späť",
    switchReport: "Prepnúť výkaz",
    navBalanceSheet: "Súvaha",
    navProfitLoss: "Výkaz ziskov a strát",
    navCashFlow: "Prehľad peňažných tokov",
    navStatementNotes: "Poznámky k účtovnej závierke",
    navPostingReview: "Kontrola účtovania",
    periodRange: "{{from}} až {{to}}",
    reconciled: "Zosúladené so súvahou",
    discrepancy: "Rozdiel: {{amount}}",
    discrepancyDetail:
      "Vypočítané konečné vlastné imanie sa líši od účtovného zostatku o {{amount}}. Skontrolujte zápisy v kontrole účtovania.",
    matrixSection: "Prehľad pohybu vlastného imania",
    accountsSection: "Rozpis zaúčtovaných účtov vlastného imania",
    noAccounts:
      "Vo zvolenom období nie sú zaúčtované zostatky vlastného imania.",
    drillHint:
      "Kliknutím na riadok účtu otvoríte jeho hlavnú knihu za toto obdobie.",
    colMovement: "Pohyb",
    colShareCapital: "Základné imanie",
    colReserves: "Fondy",
    colRetainedEarnings: "Nerozdelený zisk",
    colCurrentResult: "Bežný výsledok",
    colTotal: "Spolu",
    colAccount: "Účet",
    colComponent: "Zložka",
    colOpening: "Začiatok",
    colAdditions: "Prírastky",
    colReductions: "Úbytky",
    colTransfers: "Prevody",
    colClosing: "Koniec",
    rowOpeningBalance: "Začiatočný zostatok",
    rowNetIncome: "Výsledok hospodárenia za obdobie",
    rowCapitalContributions: "Vklady / (zníženie) základného imania",
    rowDividendsDistributions: "Dividendy a rozdelenie zisku",
    rowPriorPeriodAndReserves: "Úpravy minulých období, fondy a prevody",
    rowClosingBalance: "Konečný zostatok",
    noticeTitle: "Účtovný manažérsky výkaz",
    noticeBody:
      "Prehľad zmien vlastného imania vypočítaný zo zaúčtovaných pohybov hlavnej knihy pre účtovnú a manažérsku kontrolu. Nejde o certifikované zákonné podanie.",
    downloadCsv: "Stiahnuť CSV",
    copyCsv: "Kopírovať CSV",
    copiedCsv: "CSV skopírované",
    copyFailed: "CSV sa nepodarilo skopírovať. Skúste to znova.",
  },
  tags: {
    ledger: "Hlavná kniha",
    reports: "Výkazy",
    equityChanges: "Zmeny vlastného imania",
  },
  errors: {
    unauthorized: {
      title: "Neautorizovaný prístup",
      description:
        "Na zobrazenie prehľadu zmien vlastného imania je potrebné prihlásenie.",
    },
    validation: {
      title: "Neplatné parametre",
      description: "Skontrolujte vybranú spoločnosť, rozsah dátumov a menu.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie prezerať výkazy tejto spoločnosti.",
    },
    server: {
      title: "Nepodarilo sa zostaviť prehľad zmien vlastného imania",
      description:
        "Pri výpočte prehľadu zmien vlastného imania nastala neočakávaná chyba.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neznáma chyba.",
    },
    conflict: {
      title: "Zmiešané meny v hlavnej knihe",
      description:
        "Zápisy zahŕňajú viacero mien bez úplného prepočtu na funkčnú menu. Zvoľte konkrétny filter meny.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa pripojiť k serveru. Skontrolujte pripojenie.",
    },
    notFound: {
      title: "Spoločnosť sa nenašla",
      description: "Požadovaná spoločnosť nebola nájdená.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Existujú neuložené zmeny.",
    },
  },
  success: {
    title: "Prehľad zmien vlastného imania pripravený",
    description:
      "Prehľad zmien vlastného imania vypočítaný zo zaúčtovaných pohybov.",
  },
};
