import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Naplánované",
      overdue: "Po splatnosti",
      held: "Pozastavené",
      inBatch: "V platobnej dávke",
    },
    dateSource: {
      dueDate: "Splatnosť",
      discount: "Lehota skonta",
      manual: "Nastavené ručne",
      billDate: "Dátum faktúry",
    },
  },
  tags: {
    bills: "dodávateľské faktúry",
    paymentPlan: "platobný plán",
  },
  plan: {
    title: "Platobný plán",
    titleShort: "Platobný plán",
    description:
      "Kedy a koľko zaplatíte za každú otvorenú dodávateľskú faktúru. Faktúry so skontom idú v posledný deň skonta, ostatné v deň splatnosti.",
    success: "Platobný plán načítaný",
    release: "Vytvoriť platobnú dávku",
    batches: "Platobné dávky",
    empty: "Nič na úhradu",
    emptyMessage:
      "Nie sú otvorené žiadne prijaté ani schválené dodávateľské faktúry.",
    notApproved: "ešte neschválená",
    change: "Zmeniť",
    hold: "Pozdržať",
    unhold: "Uvoľniť",
    addIban: "Pridať bankový účet",
  },
  schedule: {
    title: "Zmeniť úhradu",
    titleShort: "Úhrada",
    description:
      "Posuňte deň úhrady, zaplaťte len časť alebo faktúru pozdržte. Prázdne pole ostane bez zmeny.",
    success: "Uložené",
    submit: "Uložiť",
  },
  release: {
    title: "Vytvoriť platobnú dávku",
    titleShort: "Platobná dávka",
    description:
      "Všetky schválené faktúry naplánované do zvoleného dňa dá do jednej dávky. Druhá osoba ju schváli, až potom sa dá exportovať súbor pre banku.",
    success: "Platobná dávka vytvorená",
    submit: "Vytvoriť dávku",
    created:
      "{{count}} faktúr, {{amount}}, vykonanie {{date}}. Teraz čaká na schválenie.",
    openBatch: "Otvoriť dávku",
    skippedTitle: "{{count}} faktúr vynechaných",
    reasons: {
      held: "pozdržaná",
      notApproved: "ešte neschválená",
      noIban: "chýba IBAN tohto dodávateľa",
    },
  },
  fields: {
    companyId: "Firma",
    until: "Plánovať do",
    untilHint:
      "Zobrazí faktúry na úhradu do tohto dňa. Prázdne znamená štyri týždne dopredu.",
    totals: "Súčty",
    days: "Úhrady po dňoch",
    bills: "Faktúry",
    billId: "Faktúra",
    plannedDate: "Uhradiť dňa",
    plannedDateHint: "Deň, keď platba odíde.",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Suma na úhradu",
    plannedAmountHint:
      "Pre čiastočnú úhradu. Prázdne uhradí celú otvorenú sumu.",
    onHold: "Pozdržať",
    onHoldHint: "Pozdržaná faktúra nejde do žiadnej dávky, kým ju neuvoľníte.",
    holdReason: "Dôvod",
    note: "Poznámka",
    reset: "Späť na automatiku",
    resetHint:
      "Zruší vaše zmeny; plán znova vezme splatnosť alebo lehotu skonta.",
    payDate: "Uhradiť všetko naplánované do",
    payDateHint:
      "Všetky schválené faktúry naplánované na tento deň alebo skôr.",
    currency: "Mena",
    currencyHint: "Jedna dávka na menu. Prázdne znamená menu firmy.",
    batchNumber: "Platobná dávka",
    billCount: "Faktúry",
    executionDate: "Dátum vykonania",
    skipped: "Vynechané",
    due: "Na úhradu",
    overdue: "Z toho po splatnosti",
    discounts: "Skonto, ktoré ešte stihnete",
    amount: "Suma",
    supplier: "Dodávateľ",
    billNumber: "Číslo faktúry",
    dueDate: "Splatné",
    open: "Zostáva uhradiť",
    dateSource: "Prečo tento deň",
    status: "Stav",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo nie sú platné.",
    },
    network: {
      title: "Chyba siete",
      description: "Server nie je dostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Treba sa prihlásiť",
      description: "Prihláste sa a pokračujte.",
    },
    forbidden: {
      title: "Bez prístupu",
      description:
        "Na zmenu platobného plánu potrebujete v tejto firme rolu účtovník, správca alebo vlastník.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Táto faktúra alebo firma neexistuje.",
    },
    server: {
      title: "Niečo sa pokazilo",
      description: "Zmena sa neuložila. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Stalo sa niečo neočakávané. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte zmeny, ktoré ešte nie sú uložené.",
    },
    conflict: {
      title: "Teraz to nejde",
      description:
        "Záznam sa zmenil alebo má iný stav. Obnovte stránku a skúste to znova.",
    },
    untilInPast: "Koniec plánu je v minulosti.",
    billNotFound: "Táto faktúra neexistuje.",
    billNotOpen:
      "Táto faktúra je uhradená, stornovaná alebo je to ešte koncept, preto v pláne nie je.",
    billInBatch:
      "Táto faktúra už je v dávke {{batchNumber}}. Ak ju chcete zmeniť, zrušte dávku.",
    dateInPast: "Deň úhrady je v minulosti.",
    amountAboveOpen: "Suma je vyššia ako zostatok na úhradu ({{open}}).",
    nothingToPay:
      "Do {{date}} nie sú naplánované žiadne schválené faktúry v {{currency}}.",
  },
};
