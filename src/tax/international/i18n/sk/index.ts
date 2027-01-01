import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "dane",
    vat: "DPH",
    oss: "OSS",
    withholding: "zrážková daň",
  },
  enums: {
    scheme: {
      union: "Úniová úprava (OSS)",
      nonUnion: "Neúniová úprava (OSS)",
      import: "Dovozná úprava (IOSS)",
    },
    incomeType: {
      dividends: "Dividendy",
      interest: "Úroky",
      royalties: "Licenčné poplatky",
      services: "Služby nerezidentov",
      other: "Iné príjmy",
    },
    direction: {
      withheld: "Daň sme zrazili my",
      suffered: "Daň zrazili nám",
    },
    basis: {
      statutory: "Zákonná sadzba",
      treaty: "Sadzba podľa zmluvy",
      exempt: "Oslobodené",
      manual: "Sadzba zadaná ručne",
    },
    status: {
      open: "Otvorené",
      remitted: "Odvedené správcovi dane",
      credited: "Započítané v našom priznaní",
      cancelled: "Stornované",
    },
    exclusion: {
      domestic: "Tuzemský predaj",
      b2b: "Firemný zákazník s IČ DPH",
      outsideScheme: "Mimo tejto úpravy",
      notTaxed: "Bez DPH",
      noCountry: "Chýba krajina zákazníka",
    },
  },
  fields: {
    companyId: "Firma",
    scheme: "Úprava",
    period: "Obdobie",
    periodHelp:
      "Štvrťrok, napr. 2026-Q3. Dovozná úprava: mesiac, napr. 2026-10.",
    country: "Členský štát",
    rate: "Sadzba DPH",
    standardRate: "Tamojšia základná sadzba",
    documents: "Doklady",
    net: "Základ dane",
    vat: "DPH",
    rows: "Dodania",
    corrections: "Opravy predchádzajúcich období",
    correctedPeriod: "Opravuje",
    excluded: "Nezahrnuté",
    threshold: "Limit EÚ",
    thresholdExceeded: "Nad limitom 10 000 EUR",
    csv: "Export (CSV)",
    legalBasis: "Právny základ",
    totalVat: "DPH na úhradu",
    direction: "Druh",
    counterparty: "Príjemca alebo platiteľ",
    payeeName: "Komu ste platili alebo kto platil vám",
    counterpartyCountry: "Krajina rezidencie",
    counterpartyCountryHelp:
      "Kde je druhá strana daňovým rezidentom, napríklad US alebo CZ.",
    incomeType: "Druh príjmu",
    paymentDate: "Dátum platby",
    currency: "Mena",
    gross: "Hrubá suma",
    treatyRatePercent: "Sadzba podľa zmluvy (%)",
    treatyRateHelp: "Len s platným potvrdením o daňovej rezidencii príjemcu.",
    exempt: "Oslobodené (smernica EÚ alebo rozhodnutie)",
    nonCooperative: "Príjemca v nespolupracujúcom štáte",
    manualRatePercent: "Zrazená sadzba (%)",
    manualRateHelp:
      "Pre daň zrazenú vám alebo ak vaša krajina pre tento príjem nemá zákonnú sadzbu.",
    certificateRef: "Číslo potvrdenia alebo rozhodnutia",
    sourceDocumentId: "Prijatá alebo vydaná faktúra",
    basis: "Základ",
    appliedRate: "Sadzba",
    withheld: "Zrazená daň",
    netPaid: "Vyplatené",
    dueDate: "Splatnosť",
    status: "Stav",
    settledOn: "Zaplatené alebo započítané dňa",
    settlementRef: "Číslo platby alebo priznania",
    correctsRecordId: "Opravovaný záznam",
    correctsRecordIdHelp: "Chybný záznam, ktorý tento nahrádza.",
    correctionReason: "Čo bolo nesprávne?",
    correctionReasonHelp:
      "Zostane pri zázname, aby bol dôvod pri kontrole viditeľný.",
    year: "Rok",
    records: "Záznamy",
    toRemit: "Zostáva odviesť správcovi dane",
    remitted: "Odvedené správcovi dane",
    creditable: "Započítateľná daň zrazená nám",
    profileId: "Pravidlá krajiny",
  },
  oss: {
    title: "Daňové priznanie OSS a IOSS",
    titleShort: "OSS / IOSS",
    description:
      "DPH z predaja spotrebiteľom v iných krajinách EÚ podľa krajiny a sadzby, s opravami predchádzajúcich období a CSV pre osobitnú úpravu.",
    success: "Údaje OSS pripravené",
    currentPeriod: "Aktuálne obdobie",
    openCustomers: "Otvoriť zákazníkov",
    missingCountry:
      "Pri {{count}} predajoch chýba krajina zákazníka. Doplňte ju, inak tu môže chýbať DPH.",
    noSupplies:
      "V tomto období žiadny predaj spotrebiteľom v iných krajinách EÚ.",
    rateMismatch:
      "Sadzba sa líši od základnej. Overte, či platí znížená sadzba.",
  },
  withholdingList: {
    title: "Register zrážkovej dane",
    titleShort: "Zrážková daň",
    description:
      "Daň zrazená z platieb do zahraničia, ktorú ešte musíte odviesť, a daň zrazená vám, ktorú si môžete započítať.",
    success: "Register načítaný",
    empty: "Zatiaľ žiadna zrážková daň.",
    emptyHint:
      "Daň, ktorá sa zráža pri platbách do zahraničia. Zaznamenajte platbu a uvidíte sadzbu, daň a termín.",
    add: "Zaznamenať platbu",
  },
  withholdingGet: {
    title: "Záznam o zrážkovej dani",
    titleShort: "Záznam",
    description:
      "Jedna platba so zrazenou daňou, termínom a informáciou, či je vybavená.",
    success: "Záznam načítaný",
    markPaid: "Označiť ako zaplatené",
    markCredited: "Označiť ako započítané",
    markOffset: "Označiť ako vyrovnané",
    correct: "Opraviť",
    reverse: "Stornovať záznam",
    reversedOn: "Stornované {{date}}",
    counterEntry: "Protizápis",
    counterEntryHelp:
      "Ruší záznam, ktorý už bol vyrovnaný. Správca dane vám túto sumu dlhuje alebo ju započíta.",
    openCounterEntry: "Otvoriť protizápis",
    originalEntry: "Otvoriť pôvodný záznam",
    replacedEntry: "Otvoriť nahradený záznam",
    correctedEntry: "Otvoriť opravený záznam",
  },
  withholdingCreate: {
    title: "Zaznamenať zrážkovú daň",
    titleShort: "Zaznamenať",
    description:
      "Zadajte platbu. Sadzba vychádza z pravidiel vašej krajiny, zo zmluvy o zamedzení dvojitého zdanenia alebo z oslobodenia; daň a splatnosť dopočítame za vás.",
    success: "Zrážková daň zaznamenaná",
    submit: "Zaznamenať",
  },
  withholdingCorrect: {
    title: "Opraviť záznam",
    description:
      "Zmeňte, čo bolo nesprávne, a uložte. Starý záznam zostane viditeľný ako stornovaný. Ak už bola daň odvedená alebo započítaná, zruší ju protizápis a otvorený zostane len rozdiel.",
    submit: "Uložiť opravu",
  },
  withholdingReverse: {
    title: "Stornovať tento záznam",
    titleShort: "Stornovať",
    description:
      "Ak je daň ešte otvorená, záznam sa označí ako stornovaný. Ak už bola odvedená alebo započítaná, záznam zostane a sumu zruší protizápis. Nič sa nevymaže.",
    success: "Záznam stornovaný",
    submit: "Stornovať záznam",
  },
  withholdingRemit: {
    title: "Označiť ako odvedené alebo započítané",
    titleShort: "Vysporiadať",
    description:
      "Zaznamenajte, kedy zrazená daň dorazila správcovi dane, alebo v ktorom priznaní ste si započítali daň zrazenú vám.",
    success: "Záznam vysporiadaný",
    submit: "Uložiť",
  },
  draft: {
    title: "Návrh pre vášho daňového poradcu",
    notice:
      "Sadzby a pravidlá sú návrh. Pred podaním priznania alebo platbou ich nechajte skontrolovať daňovým poradcom.",
  },
  errors: {
    validation: {
      title: "Neplatné údaje",
      description: "Skontrolujte polia a skúste to znova.",
    },
    unauthorized: {
      title: "Nie ste prihlásený",
      description: "Prihláste sa, aby ste mohli používať daňové registre.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme to neumožňuje.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Firma alebo záznam sa nenašli.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Údaje sa medzitým zmenili. Načítajte stránku znova a skúste to ešte raz.",
    },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný. Skúste to znova.",
    },
    server: {
      title: "Chyba servera",
      description: "Na našej strane sa niečo pokazilo. Skúste to o chvíľu.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Vyskytla sa neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Pred odchodom zmeny uložte alebo zahoďte.",
    },
    noCountry: "Najprv nastavte krajinu firmy.",
    periodFormat:
      "Zadajte štvrťrok ako 2026-Q3, pri dovoznej úprave mesiac ako 2026-10.",
    schemeNotApplicable:
      "Táto úprava sa nevzťahuje na firmu so sídlom v krajine {{country}}.",
    tooMany: "V tomto období je priveľa dokladov. Zvoľte kratšie obdobie.",
    noRate:
      "Krajina {{country}} nemá pre tento príjem zákonnú sadzbu. Zadajte zrazenú sadzbu.",
    treatyAboveStatutory: "Sadzba podľa zmluvy nemôže byť vyššia ako zákonná.",
    certificateRequired:
      "Sadzba podľa zmluvy alebo oslobodenie vyžaduje číslo potvrdenia o daňovej rezidencii alebo rozhodnutia.",
    manualRateRequired: "Zadajte sadzbu, ktorú vám platiteľ zrazil.",
    notConfigured:
      "Pravidlá zrážkovej dane pre krajinu {{country}} ešte nie sú nastavené. Zadajte zrazenú sadzbu ručne.",
    alreadySettled: "Tento záznam je už vysporiadaný.",
    reasonRequired: "Uveďte, čo bolo v starom zázname nesprávne.",
    alreadyReversed: "Tento záznam je už stornovaný alebo je sám protizápisom.",
  },
};
