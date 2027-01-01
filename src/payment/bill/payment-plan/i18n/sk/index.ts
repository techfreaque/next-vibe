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
    ownAccount: "Pri {{supplier}} je uložený tvoj vlastný bankový účet",
    sharedAccount: "Rovnaký bankový účet má aj {{names}}. Je to správne?",
    checkAccount: "Skontrolovať účet",
    plannedFor: "Naplánované na {{date}}",
    reasons: {
      alreadyPaid: "podľa dokladu už zaplatená",
      held: "pozdržaná",
      notApproved: "ešte neschválená",
      noIban: "chýba bankový účet",
    },
    solve: {
      notApproved: "Otvoriť faktúru",
    },
    nothing: "Do tohto dňa sa nedá uhradiť žiadna faktúra",
    nothingHint:
      "Faktúra musí byť schválená a naplánovaná do tohto dňa a dodávateľ musí mať bankový účet.",
    leftOut: "Vynechané: {{count}}",
  },
  sums: {
    open: "Všetky otvorené faktúry od dodávateľov",
    due: "Z toho zaplatiť do {{date}}",
    inBatch: "Z toho už v hromadnej platbe",
    held: "Z toho pozastavené",
    awaitingBank: "Z toho zaplatené podľa dokladu, chýba pohyb v banke",
    later: "Z toho naplánované na neskôr",
    discounts: "Skonto, ktoré ušetríš",
    overdue: "Po splatnosti (už započítané vyššie)",
    openShort: "Otvorené faktúry: {{amount}}",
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
    currency: "Mena",
    batchNumber: "Platobná dávka",
    billCount: "Faktúry",
    executionDate: "Dátum vykonania",
    isOverdue: "Po splatnosti",
    isOverdueHint:
      "Každá otvorená faktúra po splatnosti, aj v platobnej dávke alebo pozdržaná.",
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
  },
};
