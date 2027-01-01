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
  },
  release: {
    noPayingAccountHint: "Zadajte IBAN raz. Použije ho každá dávka.",
    noPayingAccount: "Vaša firma nemá účet, z ktorého by platila",
    paidEarly: "Naplánované na {{date}}, v tejto dávke odíde skôr",
    plannedFor: "Naplánované na {{date}}",
    nothing: "Do tohto dňa sa nedá uhradiť žiadna faktúra",
    nothingHint:
      "Faktúra musí byť schválená a naplánovaná do tohto dňa a dodávateľ musí mať bankový účet.",
  },
  sums: {
    open: "Dlhujete dodávateľom",
    due: "Z toho do {{date}} pripravené a ešte v žiadnej dávke",
    inBatch: "Z toho už v hromadnej platbe",
    held: "Z toho pozastavené",
    awaitingBank: "Z toho zaplatené podľa dokladu, chýba pohyb v banke",
    later: "Z toho naplánované na neskôr",
    discounts: "Skonto, ktoré ušetríš",
    overdue: "Po splatnosti, už zahrnuté vyššie",
    openShort: "Dlhujete dodávateľom {{amount}}",
    blocked: "Z toho treba najprv niečo vyriešiť",
    asOf: "Stav k {{date}}",
  },
  fields: {
    acceptWarning: "Upozornenie, ktoré je v poriadku",
    acceptWarningHint:
      "Zapíše, že ste toto upozornenie k faktúre skontrolovali a je v poriadku.",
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
    blocked: "Najprv vyriešiť",
    blockedHint:
      "Faktúry, ktoré sa dajú zaplatiť až po vyriešení: neschválené alebo s chybným účtom či sumou. Bez pozastavených faktúr a tých v platobnej dávke.",
    changedRunHint: "Dávka, ktorú meníte: jej faktúry sa berú ako voľné.",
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
      "Táto faktúra je už v dávke {{batchNumber}}. Ak ju chcete zmeniť, vyberte ju odtiaľ.",
    dateInPast: "Deň úhrady je v minulosti.",
    amountAboveOpen: "Suma je vyššia ako zostatok na úhradu ({{open}}).",
  },
  account: {
    title: "Účet dodávateľa",
    titleShort: "Účet",
    description:
      "Na tento účet idú vaše platby dodávateľovi. Platí pre všetky jeho faktúry.",
    iban: "IBAN dodávateľa",
    ibanHint: "Nájdete ho na faktúre dodávateľa.",
    bic: "BIC (nepovinné)",
    bicHint: "Pri účtoch v Európe netreba.",
    confirmShared: "Áno, obaja dodávatelia používajú tento účet",
    confirmSharedHint:
      "Napríklad dve firmy jednej skupiny. Znova sa na ne nespýtame.",
    sharedRefused:
      "{{names}} má rovnaký účet. Opravte IBAN alebo nižšie potvrďte, že je spoločný.",
    otherWrong: "Je chyba pri {{names}}? Opravte ju v tom kontakte.",
    save: "Uložiť účet",
    success: "Účet uložený",
    badIban: "Tento IBAN nie je platný. Skontrolujte preklepy.",
    badBic:
      "Tento BIC nie je platný. Ak si nie ste istí, nechajte pole prázdne.",
  },
};
