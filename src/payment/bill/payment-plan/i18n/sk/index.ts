import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Naplánované",
      held: "Pozastavené",
      inBatch: "V platobnej dávke",
      awaitingBank: "Zaplatené, čaká na výpis z banky",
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
    payDue: "Zaplatiť splatné faktúry",
    noDueDate: "Dátum splatnosti nie je zadaný",
    batchAmountHint:
      "Suma je z aktuálneho plánu. Uloženú sumu nájdeš v platobnej dávke.",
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
    addIban: "Pridať bankový účet",
    dueBy: "Na úhradu do {{date}}",
  },
  schedule: {
    title: "Zmeniť úhradu",
    titleShort: "Zmeniť",
    description:
      "Posuňte deň úhrady, zaplaťte len časť alebo faktúru pozdržte. Prázdne pole ostane bez zmeny.",
    success: "Uložené",
    submit: "Uložiť",
    noIban: "Tento dodávateľ ešte nemá bankový účet",
    noIbanHint:
      "Faktúra nepôjde do žiadnej dávky, kým ho nepridáte. Potom platí pre všetky faktúry tohto dodávateľa.",
  },
  release: {
    noPayingAccountHint: "Zadajte IBAN raz. Použije ho každá dávka.",
    noPayingAccount: "Vaša firma nemá účet, z ktorého by platila",
    paidEarly: "Naplánované na {{date}}, v tejto dávke odíde skôr",
    plannedFor: "Naplánované na {{date}}",
    title: "Vytvoriť platobnú dávku",
    titleShort: "Platobná dávka",
    description:
      "Označené faktúry pôjdu do jednej dávky. Po jej schválení môžete exportovať súbor pre banku.",
    success: "Platobná dávka vytvorená",
    submit: "Vytvoriť dávku",
    created:
      "Faktúry: {{count}} · {{amount}}, vykonanie {{date}}. Dávka teraz čaká na schválenie.",
    openBatch: "Otvoriť dávku",
    reasons: {
      alreadyPaid: "podľa dokladu už zaplatená",
      held: "pozdržaná",
      notApproved: "ešte neschválená",
      noIban: "chýba bankový účet",
    },
    solve: {
      notApproved: "Otvoriť faktúru",
    },
    summary: "Faktúry: {{count}} · {{amount}}",
    nothing: "Do tohto dňa sa nedá uhradiť žiadna faktúra",
    nothingHint:
      "Faktúra musí byť schválená a naplánovaná do tohto dňa a dodávateľ musí mať bankový účet.",
    leftOut: "Vynechané: {{count}}",
  },
  fields: {
    payingAccount: "Z účtu",
    untilDay: "Do {{date}}",
    companyId: "Firma",
    until: "Plánovať do",
    untilHint:
      "Zobrazí faktúry na úhradu do tohto dňa. Prázdne znamená štyri týždne dopredu.",
    totals: "Súčty",
    days: "Zobrazené faktúry podľa dňa platby",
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
    payDate: "Uhradiť dňa",
    payDateHint:
      "Deň, keď banka odošle peniaze. Zobrazí všetky faktúry naplánované do tohto dňa.",
    currency: "Mena",
    currencyHint: "Jedna dávka na menu. Prázdne znamená menu firmy.",
    batchNumber: "Platobná dávka",
    billCount: "Faktúry",
    executionDate: "Dátum vykonania",
    skipped: "Vynechané",
    overdue: "Po splatnosti, aj v dávkach",
    isOverdue: "Po splatnosti",
    isOverdueHint:
      "Každá otvorená faktúra po splatnosti, aj v platobnej dávke alebo pozdržaná.",
    leftOut: "Nezapočítané: {{reason}}",
    discounts: "Skonto, ktoré ešte stihnete",
    amount: "Suma",
    supplier: "Dodávateľ",
    billNumber: "Číslo faktúry",
    dueDate: "Splatné",
    open: "Zostáva uhradiť",
    dateSource: "Prečo tento deň",
    status: "Stav",
    blocked: "Zatiaľ sa nedá uhradiť",
    blockedHint:
      "Faktúry, ktoré sú pozdržané, neschválené alebo bez bankového účtu.",
    billIdsHint:
      "Len tieto faktúry bez ohľadu na deň úhrady. Prázdne vezme všetko naplánované do zvoleného dňa.",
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
