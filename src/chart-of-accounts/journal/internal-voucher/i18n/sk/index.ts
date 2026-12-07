import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "dennik",
    voucher: "interny-doklad",
  },
  list: {
    title: "Interné doklady",
    titleShort: "Interné doklady",
    description:
      "Prehľad číslovaných interných účtovných dokladov a ich prepojených zaúčtovaných zápisov v denníku.",
    success: "Interné doklady načítané",
    empty:
      "Pre túto spoločnosť zatiaľ neboli zaúčtované žiadne interné doklady.",
    createAction: "Nový interný doklad",
    openJournal: "Otvoriť zápis v denníku",
    allTypes: "Všetky typy dokladov",
    allStatuses: "Všetky stavy",
    previous: "Predchádzajúca",
    next: "Ďalšia",
    back: "Späť",
    pickCompany: "Vyberte spoločnosť na zobrazenie interných dokladov.",
    totalLabel: "Celkom dokladov",
    postedLabel: "Zaúčtované doklady",
  },
  create: {
    title: "Zaúčtovať interný doklad",
    titleShort: "Nový doklad",
    description:
      "Vytvorte a ihneď zaúčtujte vyrovnaný číslovaný interný doklad zo šablóny alebo ručných riadkov.",
    success: "Interný doklad zaúčtovaný",
    replayNotice:
      "Idempotentné zopakovanie: vrátený existujúci doklad {{voucherNumber}}.",
    postedNotice:
      "Doklad {{voucherNumber}} zaúčtovaný a prepojený so zápisom {{entryNumber}}.",
    submitAction: "Zaúčtovať interný doklad",
    templateSection: "Voliteľná šablóna",
    selectTemplate: "Vyberte účtovnú šablónu",
    noTemplate: "Ručné zadanie (bez šablóny)",
    loadTemplate: "Načítať riadky šablóny",
    voucherSection: "Údaje dokladu",
    linesSection: "Vyrovnané účtovné riadky",
    previewSection: "Náhľad vyrovnanosti",
    addLine: "Pridať riadok",
    removeLine: "Odstrániť",
    totalDebit: "Spolu MD",
    totalCredit: "Spolu D",
    balanced: "Vyrovnané",
    unbalanced: "Nevyrovnané ({{diff}})",
    openJournal: "Zobraziť zápis v denníku",
    backToList: "Všetky interné doklady",
    readOnlyNotice:
      "Pre účtovníctvo tejto spoločnosti máte iba oprávnenie na čítanie.",
    debitSide: "MD",
    creditSide: "D",
    selectAccount: "Vyberte účet",
  },
  voucherType: {
    GENERAL: "Všeobecný",
    ACCRUAL: "Časové rozlíšenie (náklady/výnosy)",
    DEFERRAL: "Odložený náklad/výnos",
    PROVISION: "Rezerva",
    ESTIMATED_ITEM: "Dohadná položka",
    ADJUSTMENT: "Opravný zápis",
  },
  voucherStatus: {
    POSTED: "Zaúčtovaný",
    REVERSED: "Stornovaný",
  },
  fields: {
    companyId: "Spoločnosť",
    voucherId: "ID dokladu",
    templateId: "Účtovná šablóna",
    voucherType: "Typ dokladu",
    accountingDate: "Dátum účtovného prípadu",
    currency: "Mena",
    description: "Popis",
    evidenceReference: "Evidenčný odkaz",
    memo: "Poznámka",
    idempotencyKey: "Idempotency kľúč",
    lines: "Účtovné riadky",
    accountId: "Účet",
    accountCode: "Číslo účtu",
    accountName: "Názov účtu",
    side: "Strana",
    amount: "Suma",
    lineDescription: "Popis riadku",
    voucherNumber: "Číslo dokladu",
    journalEntryId: "ID zápisu v denníku",
    journalEntryNumber: "Zápis v denníku",
    periodId: "Účtovné obdobie",
    status: "Stav",
    total: "Celkom",
    page: "Strana",
    pageSize: "Počet na stranu",
    totalDebit: "Spolu MD",
    totalCredit: "Spolu D",
    createdAt: "Vytvorené",
    idempotentReplay: "Idempotentné zopakovanie",
    vouchers: "Interné doklady",
  },
  placeholders: {
    evidenceReference: "napr. ID-2026-014 / Záznam č. 12",
    description: "Popíšte účtovný prípad alebo interný doklad",
    memo: "Voliteľná interná poznámka pre audit",
    idempotencyKey: "Voliteľný unikátny kľúč proti duplicitnému zaúčtovaniu",
    lineDescription: "Poznámka k riadku",
  },
  errors: {
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Pre prístup k interným dokladom sa prihláste.",
    },
    validation: {
      title: "Neplatné údaje dokladu",
      description: "Skontrolujte polia dokladu, účty a vyrovnanosť súm.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie na túto akciu v tejto spoločnosti.",
    },
    notFound: {
      title: "Nenájdené",
      description:
        "Požadovaný doklad alebo šablóna sa pre túto spoločnosť nenašli.",
    },
    conflict: {
      title: "Konflikt zaúčtovania",
      description:
        "Doklad nemožno zaúčtovať do uzavretého alebo uzamknutého obdobia.",
    },
    server: {
      title: "Chyba servera",
      description: "Interný doklad sa momentálne nepodarilo spracovať.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description:
        "Pri spracovaní interného dokladu nastala neočakávaná chyba.",
    },
    network: {
      title: "Chyba siete",
      description: "Pri spracovaní interného dokladu bolo spojenie prerušené.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "V tomto formulári máte neuložené zmeny.",
    },
    periodClosed:
      "Pre zvolený dátum účtovného prípadu neexistuje žiadne otvorené účtovné obdobie.",
    invalidDate: "Zadajte platný kalendárny dátum (RRRR-MM-DD).",
    invalidEvidence: "Zadajte evidenčný odkaz v dĺžke 1 až 200 znakov.",
    missingDescription:
      "Zadajte popis alebo vyberte šablónu s predvoleným popisom.",
    missingLines:
      "Zadajte aspoň dva vyrovnané riadky alebo vyberte uloženú účtovnú šablónu.",
    unbalancedLines:
      "Súčet strán Má dať a Dal musí byť presne rovnaký a kladný.",
    invalidAccount:
      "Každý riadok musí odkazovať na aktívny účtovateľný účet tejto spoločnosti.",
    currencyMismatch: "Všetky riadky musia byť v účtovnej mene spoločnosti.",
    templateNotFound: "Vybraná účtovná šablóna sa pre túto spoločnosť nenašla.",
  },
};
