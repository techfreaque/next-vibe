import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "zasoby",
    stocktake: "inventura",
    accounting: "uctovnictvo",
  },
  status: {
    DRAFT: "Koncept",
    COUNTING: "Prebieha",
    POSTED: "Zaúčtovaná",
    CANCELLED: "Zrušená",
  },
  list: {
    title: "Inventúry zásob",
    titleShort: "Inventúra",
    description:
      "Spravujte inventúry ku dňu, inventúrne rozdiely a zaúčtovanie rozdielov do hlavnej knihy.",
    success: "Inventúry načítané",
    empty: "Pre túto spoločnosť zatiaľ neboli vytvorené žiadne inventúry.",
    pickCompany: "Vyberte spoločnosť na zobrazenie inventúr.",
    createAction: "Nová inventúra",
    postAction: "Zaúčtovať rozdiely",
    openJournal: "Otvoriť účtovný zápis",
    allStatuses: "Všetky stavy",
    back: "Späť",
    totalLabel: "Inventúry spolu",
    postedLabel: "Zaúčtované",
    openLabel: "Otvorené",
  },
  create: {
    title: "Vytvoriť inventúru",
    titleShort: "Nová inventúra",
    description:
      "Zaznamenajte stavy zásob ku dňu, zadajte spočítané množstvá a vypočítajte rozdiely.",
    success: "Inventúra vytvorená",
    createdNotice:
      "Vytvorená inventúra {{sessionNumber}} s {{lineCount}} položkami a čistým rozdielom {{netVariance}}.",
    submitAction: "Vytvoriť inventúru",
    postNowAction: "Zaúčtovať rozdiely do skladu a HK",
    backToList: "Všetky inventúry",
    sessionSection: "Parametre inventúry",
    accountsSection: "Účty HK pre rozdiely",
    linesSection: "Položky inventúry",
    addLine: "Pridať položku",
    removeLine: "Odstrániť",
  },
  post: {
    title: "Zaúčtovať inventúrne rozdiely",
    titleShort: "Zaúčtovať inventúru",
    description:
      "Atomicky zapíšte skladové úpravy, aktualizujte šarže a zaúčtujte vyrovnaný zápis v hlavnej knihe.",
    success: "Inventúra zaúčtovaná",
    postedNotice:
      "Zaúčtovaná inventúra {{sessionNumber}} ({{adjustedLineCount}} úprav, čistý rozdiel {{netVariance}}).",
    replayNotice:
      "Idempotentné opakovanie: vrátený existujúci výsledok pre {{sessionNumber}}.",
    submitAction: "Zaúčtovať inventúru",
    sectionTitle: "Potvrdenie zaúčtovania",
    openJournal: "Zobraziť účtovný zápis",
    backToList: "Všetky inventúry",
  },
  fields: {
    id: "ID inventúry",
    sessionId: "Inventúra",
    companyId: "Spoločnosť",
    warehouseId: "Sklad",
    warehouseName: "Sklad",
    sessionNumber: "Číslo inventúry",
    asOfDate: "Ku dňu",
    currency: "Mena",
    status: "Stav",
    inventoryAssetAccountId: "Účet zásob",
    varianceAccountId: "Účet inventúrnych rozdielov",
    varianceJournalEntryId: "Účtovný zápis rozdielu",
    varianceJournalEntryNumber: "Účtovný zápis",
    notes: "Poznámky",
    idempotencyKey: "Idempotency kľúč",
    lines: "Položky",
    productId: "Produkt",
    productName: "Produkt",
    binId: "Pozícia",
    lotId: "Šarža",
    systemQty: "Systémové mn.",
    countedQty: "Spočítané mn.",
    varianceQty: "Rozdiel mn.",
    unitCostCents: "Jedn. cena (centy)",
    varianceValueCents: "Hodnota rozdielu (centy)",
    netVarianceValue: "Čistý rozdiel",
    reason: "Dôvod",
    lineCount: "Položky",
    varianceLineCount: "Položky s rozdielom",
    adjustedLineCount: "Upravené položky",
    idempotentReplay: "Idempotentné opakovanie",
    postedAt: "Zaúčtované",
    createdAt: "Vytvorené",
    sessions: "Inventúry",
    total: "Spolu",
    actions: "Akcie",
  },
  placeholders: {
    asOfDate: "RRRR-MM-DD",
    notes: "Poznámky k fyzickej inventúre",
    idempotencyKey: "Jedinečný kľúč proti duplicitnému zaúčtovaniu",
    reason: "napr. Poškodený kus, manko, prebytok",
  },
  errors: {
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa pre prístup k inventúram.",
    },
    validation: {
      title: "Neplatné údaje inventúry",
      description: "Skontrolujte sklad, dátum, množstvá a účty HK.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie spravovať inventúry tejto spoločnosti.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Inventúra, sklad, produkt alebo šarža neboli nájdené.",
    },
    conflict: {
      title: "Konflikt inventúry",
      description:
        "Inventúru nemožno zaúčtovať (už zaúčtovaná, zrušená, záporný stav alebo uzavreté obdobie).",
    },
    server: {
      title: "Chyba servera",
      description: "Operáciu inventúry teraz nemožno spracovať.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Pri inventúre nastala neočakávaná chyba.",
    },
    network: {
      title: "Chyba siete",
      description: "Spojenie bolo prerušené.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "V tomto formulári máte neuložené zmeny.",
    },
    invalidDate: "Zadajte platný dátum (RRRR-MM-DD).",
    invalidAccount:
      "Účet zásob a účet rozdielov musia byť aktívne účtovateľné účty spoločnosti.",
    missingAccounts:
      "Pre zaúčtovanie nenulového rozdielu sú potrebné oba účty HK.",
    periodClosed: "Pre dátum inventúry neexistuje otvorené účtovné obdobie.",
    alreadyPosted: "Táto inventúra už bola zaúčtovaná.",
    sessionCancelled: "Zrušenú inventúru nemožno zaúčtovať.",
    invalidLot: "Odkazovaná šarža nepatrí do tohto skladu a produktu.",
    lotUnderflow: "Úprava by znížila prepojenú šaržu pod nulu.",
    insufficientStock: "Úprava by porušila politiku záporného stavu skladu.",
    duplicateIdempotencyKey: "Tento idempotency kľúč už použila iná inventúra.",
    lotCurrencyMismatch:
      "Mena odkazovanej šarže nezodpovedá mene inventúrnej relácie.",
    missingExchangeRate:
      "Nie je dostupný výmenný kurz na prepočet meny inventúry do funkčnej meny spoločnosti.",
    invalidSerialQty: "Sériové šarže musia mať spočítané množstvo 0 alebo 1.",
    unbalancedJournal:
      "Vypočítané účtovné riadky inventúrneho rozdielu sú neplatné alebo nevyrovnané.",
  },
};
