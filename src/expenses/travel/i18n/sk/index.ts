import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "pracovné cesty",
    fleet: "služobné autá",
    tax: "dane",
  },
  enums: {
    status: {
      requested: "Čaká na schválenie",
      approved: "Schválená",
      rejected: "Zamietnutá",
      settled: "Vyúčtovaná",
    },
    transport: {
      companyVehicle: "Služobné auto",
      privateCar: "Súkromné auto",
      publicTransport: "Vlak, autobus alebo lietadlo",
      other: "Iné",
    },
    decision: {
      approve: "Schváliť pracovnú cestu",
      reject: "Zamietnuť pracovnú cestu",
    },
    tripPurpose: {
      business: "Služobná",
      private: "Súkromná",
    },
    fuel: {
      petrol: "Benzín",
      diesel: "Nafta",
      hybrid: "Hybrid",
      plugInHybrid: "Plug-in hybrid",
      electric: "Elektrina",
      gas: "Plyn (LPG, CNG)",
    },
    issue: {
      gap: "Chýbajúce km medzi dvoma jazdami",
      overlap: "Dve jazdy uvádzajú tie isté km",
    },
  },
  fields: {
    companyId: "Spoločnosť",
    employeeId: "Vyslaný zamestnanec",
    employeeIdHelp: "Nechajte prázdne, ak cestu zadávate pre seba.",
    status: "Stav",
    purpose: "Účel cesty",
    destination: "Miesto určenia",
    destinationCountry: "Krajina určenia",
    destinationCountryHelp: "Dvojpísmenový kód, napríklad DE alebo SK.",
    departAt: "Začiatok cesty",
    returnAt: "Návrat",
    transport: "Dopravný prostriedok",
    vehicleAssetId: "Služobné auto",
    distanceKm: "Vzdialenosť (km)",
    breakfasts: "Poskytnuté raňajky",
    lunches: "Poskytnuté obedy",
    dinners: "Poskytnuté večere",
    mealsHelp:
      "Jedlá, ktoré zaplatila spoločnosť alebo hostiteľ, krátia stravné.",
    foreignDailyRate: "Zahraničné stravné",
    foreignDailyRateHelp:
      "Sadzba za celý deň v krajine určenia podľa úradnej tabuľky. Povinné pri zahraničnej ceste.",
    advance: "Vyplatený preddavok",
    decision: "Rozhodnutie",
    note: "Poznámka",
    perDiemAccountId: "Účet pre stravné",
    mileageAccountId: "Účet pre náhradu za použitie súkromného vozidla",
    accountHelp: "Nechajte prázdne, účet vyberie účtovník pri zaúčtovaní.",
    orderNumber: "Cesta",
    perDiem: "Stravné",
    mileage: "Kilometrovné (súkromné auto)",
    total: "Spolu",
    netDue: "Doplatok zamestnancovi",
    expenseReport: "Vyúčtovanie výdavkov",
    days: "Dni",
    day: "Deň",
    hours: "Hodiny",
    allowance: "Stravné",
    mealCut: "Krátenie za jedlá",
    amount: "Suma",
    profileId: "Pravidlá krajiny",
    legalBasis: "Právny základ",
    currency: "Mena",
    orders: "Cesty",
    assetId: "Auto z evidencie majetku",
    plate: "Evidenčné číslo",
    fuel: "Palivo",
    powerKw: "Výkon motora (kW)",
    engineCc: "Objem motora (cm³)",
    firstRegistration: "Prvá evidencia",
    annualTaxBase: "Ročná sadzba dane z tabuľky",
    annualTaxBaseHelp:
      "Ročná suma pre tento motor podľa úradnej tabuľky, pred úpravou podľa veku a paliva.",
    businessUseFrom: "Na podnikanie používané od",
    businessUseTo: "Na podnikanie používané do",
    from: "Odkiaľ",
    to: "Kam",
    driverEmployeeId: "Vodič",
    travelOrderId: "Cestovný príkaz",
    tripDate: "Dátum",
    odometerStart: "Stav tachometra na začiatku",
    odometerEnd: "Stav tachometra na konci",
    tripPurpose: "Druh jazdy",
    route: "Trasa",
    fuelLitres: "Palivo (litre)",
    fuelCost: "Cena paliva",
    km: "Km",
    trips: "Jazdy",
    businessKm: "Služobné km",
    privateKm: "Súkromné km",
    businessShare: "Podiel služobných jázd",
    consumption: "Litre na 100 km",
    findings: "Kontrola tachometra",
    vehicleName: "Auto",
    taxYear: "Zdaňovacie obdobie",
    advancesPaid: "Zaplatené preddavky",
    months: "Mesiace používania",
    agePercent: "Úprava podľa veku (%)",
    fuelPercent: "Úprava podľa paliva (%)",
    exempt: "Oslobodené",
    missingBase: "Chýba ročná sadzba",
    tax: "Daň",
    totalTax: "Daň za rok",
    balance: "Zostáva zaplatiť",
    dueDate: "Splatnosť",
    frequency: "Preddavky na budúci rok",
    instalments: "Splátky preddavkov",
    number: "Č.",
    savedAt: "Uložené",
    odometer: "Stav tachometra",
  },
  frequency: {
    NONE: "Bez preddavkov",
    QUARTERLY: "Štvrťročne",
    MONTHLY: "Mesačne",
  },
  list: {
    title: "Pracovné cesty",
    titleShort: "Cesty",
    description:
      "Každá pracovná cesta so schválením, stravným, náhradou za auto a vyúčtovaním.",
    success: "Cesty načítané",
    empty: "Zatiaľ žiadne pracovné cesty.",
  },
  get: {
    openTrip: "Otvoriť pracovnú cestu",
    loggedDistance: "Kilometre v knihe jázd",
    noLoggedDistance: "Zatiaľ bez záznamu o jazde",
    companyCarHelp: "Za jazdu firemným autom sa kilometrovné nevypláca.",
    title: "Pracovná cesta",
    titleShort: "Cesta",
    description:
      "Jedna pracovná cesta so schválením, stravným, náhradou za auto a výkazom výdavkov.",
    success: "Cesta načítaná",
    trip: "Cesta",
    money: "Koľko stojí",
    openTraveller: "Otvoriť zamestnanca",
    back: "Späť",
  },
  create: {
    clock: "{{label}} (čas v 24-hodinovom formáte)",
    title: "Žiadosť o pracovnú cestu",
    titleShort: "Nová cesta",
    description:
      "Zadajte kam a kedy. Stravné a náhrada za auto sa vopred vypočítajú podľa pravidiel vašej krajiny.",
    success: "Žiadosť odoslaná",
    submit: "Požiadať o schválenie",
    more: "Poskytnuté jedlá a preddavok",
  },
  decide: {
    title: "Schválenie pracovnej cesty",
    titleShort: "Schváliť alebo zamietnuť",
    description:
      "Pred cestou rozhoduje nadriadený zamestnanca, vlastník alebo administrátor. Vlastnú cestu si nikto neschvaľuje sám.",
    success: "Rozhodnutie uložené",
    submit: "Uložiť rozhodnutie",
  },
  settle: {
    title: "Vyúčtovanie pracovnej cesty",
    titleShort: "Vyúčtovať",
    description:
      "Zadajte skutočný čas návratu, najazdené km a jedlá. Vznikne vyúčtovanie výdavkov so stravným a náhradou za auto; doklady za hotel a lístky pridáte tam.",
    success: "Cesta vyúčtovaná",
    submit: "Vyúčtovať cestu",
    openReport: "Otvoriť vyúčtovanie výdavkov",
    meals: "Jedlá, ktoré ste neplatili sami",
    accounts: "Účty pre účtovníctvo",
  },
  vehicle: {
    title: "Evidencia služobného auta",
    titleShort: "Služobné auto",
    description:
      "Doplňte k autu z evidencie majetku evidenčné číslo, motor a dátum prvej evidencie. Kniha jázd a daň z motorových vozidiel z nich vychádzajú.",
    success: "Auto uložené",
    submit: "Uložiť auto",
  },
  logbook: {
    chooseVehicle: "Vyber firemné auto",
    noVehicles: "Najprv zaeviduj firemné auto.",
    periodFrom: "Začiatok obdobia",
    periodTo: "Koniec obdobia",
    title: "Kniha jázd",
    titleShort: "Kniha jázd",
    description:
      "Každá jazda služobného auta so stavom tachometra, podielom služobných km a tankovaním.",
    success: "Kniha jázd načítaná",
    show: "Zobraziť knihu jázd",
    empty: "Pre toto auto zatiaľ nie sú zapísané žiadne jazdy.",
    noFindings: "Stavy tachometra na seba nadväzujú.",
    chooseCar: "Vyberte firemné auto a uvidíte jeho jazdy.",
  },
  trip: {
    chooseDate: "Vyber dátum",
    noOrder: "Bez pracovnej cesty",
    linkHelp:
      "Pri služobnej jazde vyber pracovnú cestu, ktorá zodpovedá vozidlu, dátumu a vodičovi. Jazdu môžeš pridať aj priamo z pracovnej cesty.",
    orderIneligible:
      "Pracovná cesta nezodpovedá jazde. Skontroluj vozidlo, dátum a vodiča.",
    savedWithoutOrder:
      "Jazda je uložená v knihe jázd bez priradenia k pracovnej ceste.",
    title: "Zapísať jazdu",
    titleShort: "Nová jazda",
    description:
      "Jeden riadok na jazdu: dátum, trasa, stav tachometra a palivo. Počiatočný stav sa musí zhodovať s konečným stavom predchádzajúcej jazdy.",
    success: "Jazda zapísaná",
    submit: "Zapísať jazdu",
    finding:
      "Skontrolujte tachometer: rozdiel {{km}} km oproti predchádzajúcej jazde.",
    fuel: "Palivo natankované na tejto jazde",
  },
  motorTax: {
    title: "Daň z motorových vozidiel",
    titleShort: "Daň z vozidiel",
    description:
      "Ročná daň za služobné autá používané na podnikanie, s úpravou podľa veku a paliva, doplatkom po preddavkoch a preddavkami na budúci rok.",
    success: "Daň vypočítaná",
    submit: "Vypočítať",
    noVehicles: "V tomto roku sa na podnikanie nepoužilo žiadne služobné auto.",
    missingBase:
      "Pri niektorých autách ešte chýba ročná sadzba z tabuľky. Doplňte ju pri aute pred podaním priznania.",
  },
  draft: {
    title: "Návrh na kontrolu",
    notice:
      "Sadzby a pravidlá sú návrh z profilu krajiny. Pred každou platbou alebo podaním ich skontroluje váš účtovník alebo daňový poradca.",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Prihláste sa",
      description: "Na prácu s pracovnými cestami sa prihláste.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto spoločnosti to neumožňuje.",
    },
    notFound: {
      title: "Nenájdené",
      description:
        "Táto cesta, auto alebo spoločnosť neexistuje alebo k nej nemáte prístup.",
    },
    server: {
      title: "Chyba servera",
      description: "Na našej strane sa niečo pokazilo. Skúste to o chvíľu.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Stalo sa niečo neočakávané.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Záznam sa medzitým zmenil. Načítajte ho znova a skúste to ešte raz.",
    },
    notConfigured:
      "Pravidlá pracovných ciest pre {{country}} ešte nie sú nastavené. Požiadajte účtovníka, aby ich doplnil do profilu krajiny.",
    notConfiguredCurrency:
      "Pravidlá pracovných ciest platia len pre účtovníctvo vedené v {{currency}}.",
    motorTaxNotFiled:
      "Spoločnosti v tejto krajine nepodávajú daňové priznanie; daň vyrubuje úrad za každé vozidlo zvlášť.",
    noEmployee:
      "V tejto spoločnosti nemáte záznam zamestnanca. Požiadajte personálne oddelenie o prepojenie s vaším účtom.",
    employeeInvalid: "Táto osoba nie je aktívnym zamestnancom spoločnosti.",
    notSelfService:
      "Cesty za iných zadávajú len vlastníci, administrátori a účtovníci.",
    returnBeforeDeparture: "Návrat musí byť po začiatku cesty.",
    foreignRateMissing:
      "Ide o zahraničnú cestu. Zadajte sadzbu stravného za celý deň pre {{country}} podľa úradnej tabuľky.",
    vehicleRequired: "Vyberte služobné auto pre túto cestu.",
    vehicleInvalid: "Toto auto nie je v evidencii majetku spoločnosti.",
    wrongStatus: "Táto cesta je v stave {{status}} a takto sa nedá zmeniť.",
    ownTrip: "Vlastnú cestu si nikto neschvaľuje sám.",
    notApprover:
      "O ceste rozhoduje len nadriadený zamestnanca, vlastník alebo administrátor.",
    accountInvalid: "Tento účet v účtovom rozvrhu spoločnosti neexistuje.",
    odometerOrder: "Konečný stav nesmie byť nižší ako počiatočný.",
    vehicleNotRegistered:
      "Najprv zaevidujte toto auto (evidenčné číslo, motor, prvá evidencia).",
    orderInvalid: "Tento cestovný príkaz nepatrí spoločnosti.",
  },
};
