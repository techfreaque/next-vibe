import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "dlhodobý majetok",
    lowValue: "drobný majetok",
    transfers: "presuny majetku",
    counts: "inventúra majetku",
  },
  enums: {
    countStatus: {
      open: "Inventúra prebieha",
      approved: "Schválená",
    },
    countResult: {
      pending: "Ešte nespočítané",
      found: "Na mieste",
      moved: "Na inom mieste",
      damaged: "Poškodené",
      missing: "Chýba",
      unregistered: "Nie je v evidencii",
    },
    transferSource: {
      transfer: "Presun",
      count: "Inventúra",
      edit: "Úprava karty majetku",
    },
    lowValueState: {
      candidate: "Ešte nezaúčtované",
      expensed: "V nákladoch",
      capitalized: "Zaradené do majetku",
    },
  },
  fields: {
    companyId: "Firma",
    assetId: "Majetok",
    inventoryNumber: "Inventárne č.",
    name: "Majetok",
    acquisitionCost: "Obstarávacia cena",
    currency: "Mena",
    acquiredOn: "Obstarané",
    location: "Umiestnenie",
    responsiblePerson: "Zodpovedná osoba",
    department: "Oddelenie",
    custodian: "Používateľ",
    state: "Stav",
    expensedOn: "Zaúčtované",
    journalEntry: "Účtovný zápis",
    threshold: "Hranica drobného majetku",
    thresholdHelp:
      "Majetok do tejto sumy ide jednorazovo do nákladov a vedie sa v operatívnej evidencii mimo súvahy.",
    thresholdSource: "Hranicu určuje",
    legalBasis: "Právny základ",
    eventDate: "Dátum zaúčtovania",
    expenseAccountId: "Nákladový účet",
    clearingAccountId: "Účet, na ktorom je nákup",
    clearingAccountHelp:
      "Zvyčajne účet obstarania majetku (042), na ktorý ste zaúčtovali dodávateľskú faktúru.",
    notes: "Poznámky",
    transferDate: "Dátum presunu",
    toLocation: "Nové umiestnenie",
    toResponsible: "Nová zodpovedná osoba",
    toResponsibleHelp: "Nechajte prázdne a použije sa meno nového používateľa.",
    toDepartmentId: "Nové oddelenie",
    toEmployeeId: "Nový používateľ",
    reason: "Dôvod",
    source: "Zdroj",
    from: "Odkiaľ",
    to: "Kam",
    countDate: "Deň inventúry",
    countNumber: "Inventúra",
    scopeLocation: "Len toto umiestnenie",
    scopeDepartmentId: "Len toto oddelenie",
    status: "Stav",
    lineId: "Riadok",
    result: "Výsledok",
    observedLocation: "Kde sa našiel",
    note: "Poznámka",
    description: "Popis predmetu",
    expected: "Podľa evidencie",
    found: "Nájdené",
    moved: "Presunuté",
    damaged: "Poškodené",
    missing: "Chýba",
    unregistered: "Mimo evidencie",
    pending: "Nespočítané",
    missingCost: "Obstarávacia cena chýbajúceho majetku",
    total: "Spolu",
    items: "Majetok",
    transfers: "Presuny",
    counts: "Inventúry",
    lines: "Riadky",
    approvalNote: "Poznámka k schváleniu",
    approvedBy: "Schválené",
  },
  lowValue: {
    list: {
      title: "Drobný majetok",
      titleShort: "Drobný majetok",
      description:
        "Majetok do vašej hranice: hneď do nákladov a ďalej v evidencii pre inventúru a zodpovednosť.",
      success: "Drobný majetok načítaný",
      show: "Zobraziť",
      empty: "Žiadny drobný majetok",
      emptyMessage:
        "Žiadny majetok v tejto mene nie je pod hranicou. Zaevidujte nový majetok alebo hranicu zvýšte.",
      sourceCompany: "Vaša účtovná smernica",
      sourceProfile: "Predvolené pre krajinu (návrh, overte s účtovníkom)",
      sourceNone: "Nenastavené",
      noThreshold:
        "Táto firma ešte nemá hranicu drobného majetku. Nastavte ju, aby sa majetok dal zaradiť.",
      otherCurrency:
        "Majetok v inej mene, s hranicou sa neporovnáva: {{count}}",
      expense: "Do nákladov",
      setPolicy: "Nastaviť hranicu",
    },
    policy: {
      title: "Hranica drobného majetku",
      titleShort: "Nastaviť hranicu",
      description:
        "Vaša účtovná smernica: majetok do tejto sumy ide pri nákupe do nákladov a vedie sa v operatívnej evidencii.",
      success: "Hranica uložená",
      submit: "Uložiť hranicu",
    },
    expense: {
      title: "Drobný majetok do nákladov",
      titleShort: "Do nákladov",
      description:
        "Zaúčtuje celú obstarávaciu cenu jedným zápisom na nákladový účet. Majetok ostáva v evidencii pre inventúru a zodpovednosť, ale neodpisuje sa.",
      success: "Zaúčtované do nákladov",
      submit: "Zaúčtovať náklad",
      replay: "Už zaúčtované skôr",
    },
  },
  transfers: {
    list: {
      title: "Presuny majetku",
      titleShort: "Presuny",
      description:
        "Kto mal ktorý majetok, kde a odkedy: každý presun medzi miestami, ľuďmi a oddeleniami.",
      success: "Presuny načítané",
      show: "Zobraziť",
      empty: "Zatiaľ žiadne presuny",
      emptyMessage: "Presuňte majetok a začne sa jeho história.",
      newTransfer: "Presunúť majetok",
    },
    create: {
      title: "Presunúť majetok",
      titleShort: "Presun",
      description:
        "Odovzdá majetok na iné miesto, inej osobe alebo oddeleniu. Pôvodné aj nové zaradenie ostáva v histórii.",
      success: "Majetok presunutý",
      submit: "Presunúť",
    },
  },
  counts: {
    list: {
      title: "Inventúra majetku",
      titleShort: "Inventúry",
      description:
        "Fyzická inventúra dlhodobého majetku: čo sa našlo, čo sa presunulo, čo chýba.",
      success: "Inventúry načítané",
      show: "Zobraziť",
      empty: "Zatiaľ žiadna inventúra",
      emptyMessage:
        "Spustite inventúru a porovnajte evidenciu so skutočnosťou.",
      newCount: "Spustiť inventúru",
      open: "Otvoriť",
    },
    create: {
      title: "Spustiť inventúru majetku",
      titleShort: "Spustiť inventúru",
      description:
        "Vypíše všetok majetok v evidencii ku dňu inventúry (alebo jedno miesto či oddelenie), aby ste ho na mieste odškrtli.",
      success: "Inventúra spustená",
      submit: "Spustiť inventúru",
    },
    detail: {
      title: "Inventúra majetku",
      titleShort: "Inventúra",
      description:
        "Odškrtnite každý majetok a inventúru schváľte, keď sú hotové všetky riadky.",
      success: "Inventúra načítaná",
      record: "Zapísať",
      addFind: "Pridať predmet mimo evidencie",
      approve: "Schváliť inventúru",
      retire: "Vyradiť",
      allCounted:
        "Všetky riadky sú spočítané. Schváľte inventúru a presuny sa prenesú do evidencie.",
      pendingLeft: "Ešte nespočítané riadky: {{count}}",
      missingHint:
        "Chýbajúci majetok ostáva v evidencii, kým ho s dôvodom nevyradíte.",
      approvedOn: "Schválené {{date}}",
    },
    record: {
      title: "Zapísať výsledok inventúry",
      titleShort: "Zapísať",
      description:
        "Čo ste pri tomto majetku zistili? Pri predmete, ktorý nie je v evidencii, nechajte riadok prázdny a popíšte ho.",
      success: "Výsledok zapísaný",
      submit: "Uložiť výsledok",
    },
    approve: {
      title: "Schváliť inventúru majetku",
      titleShort: "Schváliť",
      description:
        "Uzavrie inventúru. Majetok nájdený inde sa presunie na zapísané miesto, chýbajúci sa vypíše na vyradenie.",
      success: "Inventúra schválená",
      submit: "Schváliť",
      moved: "Presunuté na nové miesto: {{count}}",
      skipped:
        "Preskočené, lebo majetok sa po začatí inventúry už presunul: {{count}}",
    },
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
      description: "Prihláste sa, aby ste mohli pracovať s evidenciou majetku.",
    },
    forbidden: {
      title: "Bez prístupu",
      description:
        "Na toto potrebujete v tejto firme rolu účtovník, správca alebo vlastník.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Tento majetok alebo inventúra v tejto firme neexistuje.",
    },
    server: {
      title: "Niečo sa pokazilo",
      description:
        "Evidenciu majetku sa nepodarilo aktualizovať. Skúste to znova.",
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
        "Záznam sa zmenil alebo je v inom stave. Načítajte ho znova a skúste to ešte raz.",
    },
    noThreshold: "Najprv nastavte hranicu drobného majetku pre túto firmu.",
    aboveThreshold:
      "Tento majetok stojí viac, než je hranica drobného majetku.",
    currencyMismatch: "Majetok je v inej mene ako hranica drobného majetku.",
    notAcquired:
      "Do nákladov ako drobný majetok sa dá dať len majetok, ktorý ešte nie je zaradený do používania.",
    alreadyPosted: "Tento majetok už má zaradenie alebo iný zápis.",
    periodClosed: "Dátum zaúčtovania je v uzavretom období.",
    accountsInvalid:
      "Vyberte dva rôzne aktívne účty tejto firmy, na ktoré sa dá účtovať.",
    journalPostFailed: "Účtovný zápis sa nepodarilo vytvoriť.",
    retired: "Vyradený majetok sa nedá presunúť.",
    nothingChanged: "Zmeňte aspoň umiestnenie, osobu alebo oddelenie.",
    dateBeforeAcquired: "Dátum je pred obstaraním majetku.",
    dateBeforeLastTransfer: "Dátum je pred posledným presunom majetku.",
    dateInFuture: "Dátum nemôže byť v budúcnosti.",
    departmentInvalid: "Vyberte aktívne oddelenie tejto firmy.",
    employeeInvalid: "Vyberte aktívneho zamestnanca tejto firmy.",
    countClosed: "Táto inventúra je už schválená.",
    pendingLines: "Pred schválením spočítajte všetky riadky.",
    lineInvalid: "Vyberte riadok tejto inventúry.",
    descriptionRequired: "Popíšte nájdený predmet.",
    observedLocationRequired: "Zadajte, kde sa majetok našiel.",
    unregisteredNoLine:
      "Predmet mimo evidencie nemá riadok: nechajte riadok prázdny.",
    noAssetsInScope: "Tejto inventúre nezodpovedá žiadny majetok v evidencii.",
  },
};
