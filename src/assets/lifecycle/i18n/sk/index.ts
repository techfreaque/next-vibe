import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Dlhodobý majetok",
    lifecycle: "Účtovanie životného cyklu",
  },
  eventType: {
    ACQUISITION_POST: "Zaúčtovanie obstarania",
    TECHNICAL_IMPROVEMENT: "Technické zhodnotenie",
    DISPOSAL_SALE: "Vyradenie predajom",
    DISPOSAL_SCRAP: "Vyradenie likvidáciou",
    LOW_VALUE_EXPENSE: "Jednorazový náklad (drobný majetok)",
  },
  lineSide: {
    DEBIT: "Má dať",
    CREDIT: "Dal",
  },
  lineRole: {
    ASSET: "Účet dlhodobého majetku",
    CLEARING: "Obstaranie / záväzkový účet",
    ACCUMULATED_DEPRECIATION: "Oprávky k majetku",
    RECEIVABLE_OR_CLEARING: "Pohľadávka / zúčtovací účet",
    DISPOSAL_GAIN: "Výnos z predaja majetku",
    DISPOSAL_LOSS: "Zostatková cena / strata z vyradenia",
  },
  fields: {
    companyId: "Spoločnosť",
    assetId: "Dlhodobý majetok",
    eventType: "Udalosť životného cyklu",
    eventDate: "Dátum udalosti",
    currency: "Mena",
    amountCents: "Obstarávacia / hrubá suma (centy)",
    accumulatedDepreciationCents: "Oprávky (centy)",
    proceedsCents: "Výnos z predaja (centy)",
    netBookValueCents: "Zostatková cena",
    gainOrLossCents: "Zisk / strata",
    assetAccountId: "Účet dlhodobého majetku",
    clearingAccountId: "Účet obstarania / zúčtovania",
    accumulatedDepAccountId: "Účet oprávok",
    receivableOrClearingAccountId: "Účet pohľadávky / zúčtovania",
    disposalGainAccountId: "Účet výnosu z predaja",
    disposalLossAccountId: "Účet straty / zostatkovej ceny",
    notes: "Poznámky",
    idempotencyKey: "Idempotency kľúč",
    journalEntry: "Účtovný zápis",
    total: "Celkom udalostí",
    events: "Udalosti životného cyklu",
    idempotentReplay: "Idempotentné zopakovanie",
  },
  placeholders: {
    notes: "Voliteľná referencia, faktúra alebo protokol o vyradení",
    idempotencyKey: "Jedinečný kľúč zápisu (napr. asset-acq-2026-001)",
    selectAccount: "Vyberte účtovný účet",
    selectAsset: "Vyberte dlhodobý majetok",
  },
  list: {
    title: "Účtovanie životného cyklu majetku",
    titleShort: "Životný cyklus",
    description:
      "Prehľad zaúčtovaných obstaraní, technických zhodnotení a vyradení s väzbou na hlavnú knihu.",
    success: "Udalosti životného cyklu načítané",
    back: "Späť",
    postAction: "Zaúčtovať udalosť",
    taxPlanAction: "Daňový odpisový plán",
    allEvents: "Všetky typy udalostí",
    emptyTitle: "Zatiaľ žiadne zaúčtované udalosti",
    emptyDescription:
      "Zaúčtujte obstaranie, technické zhodnotenie, predaj alebo likvidáciu majetku.",
    metrics: {
      totalEvents: "Zaúčtované udalosti",
      capitalizedTotal: "Aktivované prírastky",
      disposalNetGainLoss: "Čistý zisk / strata z vyradenia",
    },
    columns: {
      eventDate: "Dátum",
      asset: "Majetok",
      eventType: "Udalosť",
      amount: "Hrubá suma",
      nbv: "Zostatková cena",
      gainLoss: "Zisk / strata",
      journalEntry: "Účtovný zápis",
    },
  },
  post: {
    title: "Zaúčtovať udalosť životného cyklu majetku",
    titleShort: "Zaúčtovať udalosť",
    description:
      "Atomický vyrovnaný zápis do hlavnej knihy pre obstaranie, technické zhodnotenie, predaj alebo likvidáciu.",
    success: "Udalosť životného cyklu zaúčtovaná",
    submitAction: "Zaúčtovať do hlavnej knihy",
    viewListAction: "Zobraziť zoznam udalostí",
    previewTitle: "Náhľad vyrovnaného účtovného zápisu",
    receiptTitle: "Potvrdenie o zaúčtovaní",
    replayNotice:
      "Idempotentné zopakovanie: vracia sa pôvodne zaúčtovaná udalosť a účtovný zápis.",
    totalDebit: "Spolu Má dať",
    totalCredit: "Spolu Dal",
    columns: {
      role: "Rola riadku",
      account: "Účet",
      side: "Strana",
      amount: "Suma",
    },
  },
  errors: {
    validation: {
      title: "Neplatné údaje udalosti",
      description: "Skontrolujte vybrané účty, sumy a parametre udalosti.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa na správu účtovania životného cyklu majetku.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description:
        "Na účtovanie udalostí životného cyklu majetku potrebujete rolu účtovníka.",
    },
    notFound: {
      title: "Majetok sa nenašiel",
      description: "Vybraný dlhodobý majetok v tejto spoločnosti neexistuje.",
    },
    conflict: {
      title: "Obdobie je uzavreté alebo chýba",
      description:
        "Dátum udalosti spadá do uzavretého účtovného roka alebo chýba otvorené obdobie.",
    },
    server: {
      title: "Zaúčtovanie zlyhalo",
      description:
        "Nepodarilo sa zaúčtovať udalosť životného cyklu majetku do hlavnej knihy.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa spojiť so serverom. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Pri spracovaní udalosti nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené údaje o udalosti životného cyklu.",
    },
    accountsInvalid:
      "Všetky vybrané účty musia byť aktívne účtovateľné účty tejto spoločnosti.",
    invalidAmount: "Hrubá suma musí byť kladné celé číslo v centoch.",
    invalidAccumulatedDep: "Oprávky musia byť medzi 0 a obstarávacou cenou.",
    invalidProceeds: "Výnos z predaja musí byť nula alebo kladný.",
    missingClearingAccount:
      "Pre tento typ udalosti je povinný účet obstarania alebo zúčtovania.",
    missingAccumulatedDepAccount:
      "Pre vyradenie majetku je povinný účet oprávok.",
    missingReceivableAccount:
      "Pre vyradenie predajom je povinný účet pohľadávky alebo zúčtovania.",
    missingDisposalGainAccount:
      "Pre vyradenie predajom je povinný účet výnosu z predaja.",
    missingDisposalLossAccount:
      "Pre vyradenie majetku je povinný účet straty z vyradenia.",
    unbalancedLines: "Vypočítané účtovné riadky nie sú vyrovnané.",
    lowValueExpensed:
      "Tento majetok bol jednorazovo daný do nákladov ako drobný majetok: nemá účtovnú hodnotu na zaúčtovanie.",
    periodClosed:
      "Nie je možné účtovať do uzavretého roka alebo uzavretého či chýbajúceho obdobia.",
    journalPostFailed:
      "Nepodarilo sa uložiť vyrovnaný účtovný zápis do hlavnej knihy.",
  },
};
