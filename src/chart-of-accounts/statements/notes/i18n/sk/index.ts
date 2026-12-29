import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Poznámky k účtovnej závierke a rozdelenie zisku",
  titleShort: "Poznámky ÚZ",
  description:
    "Automaticky predvyplnený návrh poznámok k účtovnej závierke a rozdelenia výsledku hospodárenia zo zaúčtovanej hlavnej knihy, majetku, vlastného imania a daňového režimu.",
  saveTitle: "Uložiť návrh poznámok k účtovnej závierke",
  saveTitleShort: "Uložiť poznámky",
  saveDescription:
    "Zaznamenajte účtovné zásady, podmienené záväzky a návrh na rozdelenie zisku / úhradu straty (účet 431) pre kontrolu účtovníka a schválenie príslušným orgánom.",
  status: {
    draft: "Návrh",
    reviewed: "Skontrolované",
  },
  fields: {
    companyId: {
      label: "Spoločnosť",
      description:
        "Spoločnosť, pre ktorú sa zostavujú poznámky k účtovnej závierke",
      placeholder: "Vyberte spoločnosť",
    },
    fiscalYear: {
      label: "Účtovné obdobie (rok)",
      description: "Rok účtovnej závierky",
      placeholder: "2026",
    },
    currency: {
      label: "Mena",
      placeholder: "Automaticky",
    },
    status: {
      label: "Stav návrhu",
      description: "Stav kontroly poznámok",
    },
    expectedRevision: {
      label: "Očakávaná revízia",
    },
    accountingPoliciesSummary: {
      label: "Účtovné zásady a metódy oceňovania",
      description:
        "Východiská zostavenia, spôsoby oceňovania, odpisový plán a zásady účtovania výnosov",
      placeholder:
        "Popíšte metódy oceňovania, odpisovania dlhodobého majetku, zásob a prepočtu cudzích mien...",
    },
    goingConcernNote: {
      label: "Predpoklad nepretržitého pokračovania v činnosti",
      description:
        "Vyhodnotenie schopnosti účtovnej jednotky nepretržite pokračovať v činnosti",
      placeholder:
        "Potvrďte zostavenie závierky za predpokladu pokračovania v činnosti a uveďte prípadné neistoty...",
    },
    subsequentEventsNote: {
      label: "Udalosti po súvahovom dni",
      description:
        "Významné udalosti medzi dňom zostavenia závierky a dňom, ku ktorému sa zostavuje",
      placeholder: "Uveďte významné udalosti po skončení účtovného obdobia...",
    },
    contingentLiabilitiesNote: {
      label: "Podmienené záväzky a podsúvahové položky",
      description:
        "Záruky, záložné práva, prebiehajúce súdne spory alebo iné záväzky mimo súvahy",
      placeholder:
        "Uveďte záruky, záložné práva, súdne spory alebo podsúvahové záväzky...",
    },
    profitDispositionResolution: {
      label: "Návrh na rozdelenie výsledku hospodárenia (účet 431)",
      description:
        "Návrh prídelu do zákonného rezervného fondu, nerozdeleného zisku, dividend alebo úhrady straty",
    },
  },
  response: {
    disclaimer: "Zákonné upozornenie",
    entity: "Identifikácia účtovnej jednotky",
    governance: "Účtovné obdobia a kontrola",
    keyBalances: "Kľúčové súvahové a výsledkové zostatky",
    fixedAssets: "Prehľad dlhodobého majetku",
    equitySummary: "Prehľad zmien vlastného imania",
    persistedNote: "Uložený návrh poznámok",
    markdownExport: "Markdown návrh poznámok",
    jsonExport: "JSON balík návrhu",
    id: "ID poznámok",
    companyId: "ID spoločnosti",
    fiscalYear: "Účtovný rok",
    status: "Stav",
    revision: "Revízia",
    updatedAt: "Naposledy upravené",
  },
  widget: {
    selectCompany:
      "Vyberte spoločnosť na zostavenie návrhu poznámok k účtovnej závierke.",
    back: "Späť",
    editNotes: "Upraviť poznámky a rozdelenie zisku",
    openEquityChanges: "Otvoriť zmeny vlastného imania",
    openStatements: "Účtovná závierka",
    downloadMarkdown: "Stiahnuť Markdown",
    copyMarkdown: "Kopírovať Markdown",
    copiedMarkdown: "Markdown skopírovaný",
    downloadJson: "Stiahnuť JSON",
    copyJson: "Kopírovať JSON",
    copiedJson: "JSON skopírovaný",
    copyFailed: "Kopírovanie zlyhalo. Skúste znova.",
    disclaimerTitle: "Návrh poznámok — na kontrolu a schválenie",
    disclaimerBody:
      "Návrh poznámok k účtovnej závierke a návrh na rozdelenie zisku alebo úhradu straty musí skontrolovať účtovník a schváliť príslušný orgán. Nejde o overené úradné podanie.",
    sectionEntity: "1. Identifikácia účtovnej jednotky a rámec výkazníctva",
    sectionPolicies: "2. Významné účtovné zásady a pokračovanie v činnosti",
    sectionBalances: "3. Kľúčové zostatky súvahy a výkazu ziskov a strát",
    sectionFixedAssets: "4. Dlhodobý majetok a oprávky",
    sectionEquity: "5. Súhrn zmien vlastného imania",
    sectionDisposition: "6. Návrh rozdelenia výsledku hospodárenia (účet 431)",
    sectionContingencies: "7. Udalosti po súvahovom dni a podmienené záväzky",
    sectionMarkdownPreview: "Náhľad štruktúrovaného Markdown návrhu",
    companyName: "Obchodné meno",
    countryProfile: "Profil krajiny",
    framework: "Účtovný rámec",
    currency: "Mena výkazníctva",
    fiscalWindow: "Účtovné obdobie",
    taxRegime: "Aktívny daňový režim",
    taxId: "DIČ",
    registrationNumber: "IČO",
    vatNumber: "IČ DPH",
    address: "Sídlo spoločnosti",
    notRecorded: "Nezaznamenané",
    periodsSummary: "Účtovné obdobia",
    periodsValue:
      "{{closed}} uzavreté / {{locked}} uzamknuté / {{open}} otvorené (spolu {{total}})",
    draftEntries: "Nezaúčtované koncepty",
    governanceWarning:
      "Pred finalizáciou závierky skontrolujte otvorené položky: {{openPeriods}} otvorené obdobia, {{drafts}} nezaúčtované koncepty.",
    cashAndBank: "Pokladnica a bankové účty",
    accountsReceivable: "Pohľadávky",
    inventory: "Zásoby",
    fixedAssetsNet: "Dlhodobý majetok (netto)",
    accountsPayable: "Záväzky z obchodného styku",
    totalDebt: "Krátkodobé a dlhodobé úvery",
    totalAssets: "Aktíva spolu",
    totalLiabilities: "Záväzky spolu",
    totalEquity: "Vlastné imanie spolu",
    totalRevenue: "Výnosy spolu",
    totalExpenses: "Náklady spolu",
    netIncome: "Výsledok hospodárenia",
    assetRegisterCount: "Evidovaný majetok",
    assetRegisterActive: "Aktívny / zaradený",
    assetRegisterRetired: "Vyradený",
    registerGross: "Obstarávacia cena (register)",
    registerAccumDepr: "Oprávky (register)",
    registerNetBook: "Zostatková cena (register)",
    glGross: "Dlhodobý majetok brutto (HK)",
    glAccumDepr: "Oprávky (HK)",
    glNetBook: "Dlhodobý majetok netto (HK)",
    openingEquity: "Začiatočné vlastné imanie",
    capitalMovements: "Pohyby základného imania",
    dividendsDistributions: "Dividendy a podiely",
    reserveMovements: "Fondy a úpravy",
    closingEquity: "Konečné vlastné imanie",
    reconciled: "Zosúladené",
    discrepancy: "Rozdiel",
    resolutionDate: "Dátum uznesenia",
    competentBody: "Príslušný orgán",
    netResult: "Výsledok hospodárenia na rozdelenie",
    toLegalReserve: "Prídel do zákonného rezervného fondu",
    toRetainedEarnings: "Prevod do nerozdeleného zisku",
    toDividends: "Podiely na zisku / dividendy",
    toLossCoverage: "Úhrada straty minulých rokov",
    dispositionNotes: "Poznámky k uzneseniu",
    allocatedTotal: "Rozdelené spolu",
    allocationDifference: "Nerozdelený rozdiel",
    allocationBalanced: "Rozdelenie vyrovnané",
    allocationUnbalanced: "Súčet rozdelenia sa nerovná výsledku",
    noDispositionYet:
      "Pre toto účtovné obdobie zatiaľ nebol zaznamenaný návrh rozdelenia výsledku hospodárenia.",
    noPolicyRecorded:
      "Účtovné zásady zatiaľ neboli vyplnené. Kliknite na Upraviť poznámky.",
    noGoingConcernRecorded:
      "Vyhodnotenie pokračovania v činnosti zatiaľ nie je zaznamenané.",
    noSubsequentEvents: "Neboli uvedené žiadne udalosti po súvahovom dni.",
    noContingentLiabilities: "Neboli uvedené žiadne podmienené záväzky.",
    includeDisposition: "Zahrnúť návrh rozdelenia výsledku hospodárenia",
    saveDraft: "Uložiť návrh poznámok",
    savedBanner:
      "Návrh poznámok uložený (revízia {{revision}}). Neboli zaúčtované žiadne účtovné zápisy.",
    revisionLabel: "Revízia #{{revision}}",
    unsavedDraft: "Neuložený automatický návrh",
  },
  tags: {
    ledger: "Hlavná kniha",
    statements: "Účtovná závierka",
    notes: "Poznámky a rozdelenie",
  },
  errors: {
    unauthorized: {
      title: "Neautorizovaný prístup",
      description: "Na prístup k poznámkam je potrebné prihlásenie.",
    },
    validation: {
      title: "Neplatné parametre",
      description: "Skontrolujte spoločnosť, rok a sumy rozdelenia zisku.",
    },
    dispositionUnbalanced:
      "Súčet rozdelenia zisku (rezervný fond + nerozdelený zisk + dividendy + úhrada straty) sa musí presne rovnať výsledku hospodárenia.",
    staleRevision:
      "Poznámky boli medzitým upravené iným používateľom. Obnovte najnovšiu revíziu.",
    forbidden: {
      title: "Prístup zamietnutý",
      description:
        "Nemáte dostatočné oprávnenia pre poznámky tejto spoločnosti.",
    },
    server: {
      title: "Nepodarilo sa spracovať poznámky k účtovnej závierke",
      description: "Pri spracovaní nastala neočakávaná chyba.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neznáma chyba.",
    },
    conflict: {
      title: "Konflikt",
      description: "Zmiešané meny v hlavnej knihe alebo zastaraná revízia.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa pripojiť k serveru.",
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
    loadedTitle: "Poznámky k účtovnej závierke pripravené",
    loadedDescription:
      "Návrh poznámok a prehľadov zostavený z hlavnej knihy a registra majetku.",
    savedTitle: "Poznámky k účtovnej závierke uložené",
    savedDescription:
      "Návrh poznámok a rozdelenia výsledku uložený na kontrolu účtovníka.",
  },
};
