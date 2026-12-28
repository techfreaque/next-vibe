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
    title: "Inventúry",
    titleShort: "Inventúry",
    description:
      "Spočítajte, čo je naozaj na sklade, a opravte zásoby aj účtovníctvo.",
    success: "Inventúry načítané",
    empty: "Zatiaľ žiadna inventúra.",
    pickCompany: "Vyberte spoločnosť na zobrazenie inventúr.",
    createAction: "Nová inventúra",
    postAction: "Opraviť zásoby a účtovníctvo",
    openJournal: "Otvoriť účtovný zápis",
    allStatuses: "Všetky stavy",
    back: "Späť",
    totalLabel: "Inventúry",
    postedLabel: "Zaúčtované",
    openLabel: "Otvorené",
  },
  create: {
    title: "Nová inventúra",
    titleShort: "Nová inventúra",
    description:
      "Spočítajte jeden sklad. Produkty bez údaja zostanú bez zmeny.",
    success: "Počítanie uložené",
    createdNotice:
      "{{sessionNumber}}: spočítané produkty: {{lineCount}}, hodnota rozdielu {{netVariance}}. Zásoby sa zmenia až po oprave.",
    submitAction: "Uložiť počítanie",
    postNowAction: "Opraviť zásoby a účtovníctvo",
    backToList: "Všetky inventúry",
    accountsSection: "Dátum, účty a poznámky",
    addLine: "Pridať iný produkt",
    removeLine: "Odstrániť",
    countHint:
      "Zadajte spočítané množstvo. Čo ste nepočítali, nechajte prázdne.",
    allMatch: "Všetko sedí",
    summary: "Spočítané produkty: {{count}} z {{total}}, rozdiel {{value}}",
    pickWarehouse: "Vyberte sklad a uvidíte jeho produkty.",
    noStock: "V tomto sklade zatiaľ nič nie je. Pridajte nájdené produkty.",
    defaultAccount: "Štandardný účet",
    uncountedOnly: "Len nespočítané produkty",
    noMatchingRows: "Týmto filtrom nevyhovuje žiadny produkt.",
    searchProducts: "Hľadať produkt alebo SKU",
  },
  post: {
    accountsSection: "Účty",
    title: "Opraviť zásoby a účtovníctvo",
    titleShort: "Opraviť zásoby a účtovníctvo",
    description:
      "Zásoby sa nastavia na spočítané množstvá a rozdiel sa zaúčtuje.",
    success: "Zásoby a účtovníctvo opravené",
    postedNotice:
      "{{sessionNumber}}: opravené produkty: {{adjustedLineCount}}, hodnota rozdielu {{netVariance}}.",
    replayNotice:
      "Idempotentné opakovanie: vrátený existujúci výsledok pre {{sessionNumber}}.",
    submitAction: "Opraviť zásoby a účtovníctvo",
    openJournal: "Zobraziť účtovný zápis",
    backToList: "Všetky inventúry",
    consequence:
      "Zásoby sa zmenia na spočítané množstvá a rozdiel v hodnote sa zaúčtuje. Nedá sa to vrátiť späť.",
  },
  fields: {
    id: "ID inventúry",
    sessionId: "Inventúra",
    companyId: "Spoločnosť",
    warehouseId: "Sklad",
    warehouseName: "Sklad",
    sessionNumber: "Číslo",
    asOfDate: "Dátum",
    currency: "Mena",
    status: "Stav",
    inventoryAssetAccountId: "Účet zásob",
    varianceAccountId: "Účet pre rozdiel",
    varianceJournalEntryId: "Účtovný zápis rozdielu",
    varianceJournalEntryNumber: "Účtovný zápis",
    notes: "Poznámky",
    idempotencyKey: "Idempotency kľúč",
    lines: "Položky",
    productId: "Produkt",
    productName: "Produkt",
    binId: "Pozícia",
    lotId: "Šarža",
    systemQty: "Má byť",
    countedQty: "Spočítané",
    varianceQty: "Rozdiel",
    unitCostCents: "Jedn. cena (centy)",
    varianceValueCents: "Hodnota rozdielu (centy)",
    netVarianceValue: "Hodnota rozdielu",
    reason: "Dôvod",
    lineCount: "Produkty",
    varianceLineCount: "Produkty s rozdielom",
    adjustedLineCount: "Opravené produkty",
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
    currency: "Mena firmy",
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
      "Firma nemá účet zásob alebo nákladov na predaný tovar. Vyberte oba účty alebo ich pridajte do účtovej osnovy.",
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
