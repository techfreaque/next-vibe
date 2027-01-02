import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Zamestnanci",
  tags: {
    hr: "Personalistika",
    employee: "Zamestnanci",
    department: "Oddelenia",
    timeOff: "Neprítomnosti",
  },
  enums: {
    workWeekday: {
      monday: "Pondelok",
      tuesday: "Utorok",
      wednesday: "Streda",
      thursday: "Štvrtok",
      friday: "Piatok",
      saturday: "Sobota",
      sunday: "Nedeľa",
    },
    employmentType: {
      fullTime: "Plný úväzok",
      partTime: "Čiastočný úväzok",
      contractor: "Externý spolupracovník",
      intern: "Stážista",
    },
    timeOffUnit: {
      days: "Dni",
      hours: "Hodiny",
    },
    timeOffStatus: {
      draft: "Koncept",
      submitted: "Čaká na schválenie",
      approved: "Schválená",
      refused: "Zamietnutá",
      cancelled: "Zrušená",
    },
    statusFilter: {
      active: "Aktívne",
      archived: "Archivované",
      all: "Všetky",
    },
    requestScope: {
      all: "Všetky žiadosti",
      mine: "Moje žiadosti",
      toApprove: "Na schválenie",
    },
    teamDay: {
      there: "V práci",
      away: "Chýba",
      trip: "Na služobnej ceste",
      requested: "Žiada o voľno",
      holiday: "Sviatok",
      free: "Voľno",
    },
  },
  defaultTypes: {
    paidLeave: "Dovolenka",
    sickLeave: "PN (práceneschopnosť)",
    unpaidLeave: "Neplatené voľno",
  },
  fields: {
    workWeek: {
      label: "Obvyklé pracovné dni",
      description:
        "Vyberte dni, v ktorých osoba zvyčajne pracuje. Ak zrušíte výber všetkých dní, započítajú sa len zmeny so zadaným dátumom.",
    },
    extraWorkDays: {
      label: "Dodatočné zmeny",
      description: "Pridajte dátumy práce mimo obvyklého týždenného rozvrhu.",
    },
    daysOff: {
      label: "Plánované dni voľna",
      description:
        "Pridajte dni voľna vrátane sviatkov, počas ktorých osoba nepracuje.",
    },
    companyId: {
      label: "Firma",
      description: "Firma, ku ktorej tento záznam patrí.",
    },
    search: {
      label: "Hľadať",
      description: "Meno, osobné číslo, pozícia alebo e-mail.",
      placeholder: "Hľadať",
    },
    statusFilter: {
      label: "Stav",
      description: "Zobraziť aktívne, archivované alebo všetky záznamy.",
    },
    page: {
      label: "Strana",
      description: "Číslo strany, od 1.",
    },
    pageSize: {
      label: "Na stranu",
      description: "Riadkov na stranu (najviac 200).",
    },
    name: {
      label: "Meno",
      description: "Celé meno, ako je uvedené v zmluve a na výplatnej páske.",
      placeholder: "Anna Nováková",
    },
    employeeNumber: {
      label: "Osobné číslo",
      description: "Vaše interné osobné číslo. V rámci firmy jedinečné.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Pracovná pozícia",
      description: "Čo človek robí, napr. vedúci skladu.",
      placeholder: "Vedúci skladu",
    },
    workEmail: {
      label: "Pracovný e-mail",
      description: "Kde ho zastihnú kolegovia.",
      placeholder: "name@example.com",
    },
    workPhone: {
      label: "Pracovný telefón",
      description: "Priama linka alebo služobný mobil.",
      placeholder: "+49 30 1234567",
    },
    departmentId: {
      label: "Oddelenie",
      description: "Oddelenie, v ktorom zamestnanec pracuje.",
    },
    departmentFilter: {
      description: "Len ľudia z tohto oddelenia.",
    },
    managerId: {
      label: "Nadriadený",
      description:
        "Komu zamestnanec podlieha. Nadriadený schvaľuje jeho neprítomnosti.",
    },
    employmentType: {
      label: "Typ úväzku",
      description:
        "Plný úväzok, čiastočný úväzok, externá spolupráca alebo stáž.",
    },
    employmentTypeFilter: {
      description: "Len tento typ úväzku.",
    },
    weeklyHours: {
      label: "Hodín týždenne",
      description: "Týždenný pracovný čas podľa zmluvy.",
      placeholder: "40",
    },
    startDate: {
      label: "Začiatok",
    },
    endDate: {
      label: "Koniec",
    },
    employeeStartDate: {
      description: "Prvý pracovný deň.",
    },
    employeeEndDate: {
      description: "Posledný pracovný deň, ak je známy.",
    },
    archiveEndDate: {
      description: "Posledný pracovný deň. Prázdne znamená dnes.",
    },
    country: {
      label: "Krajina výkonu práce",
      description: "Vyberte krajinu, v ktorej osoba pracuje.",
      placeholder: "Vybrať krajinu",
    },
    loginEmail: {
      label: "Prihlásenie",
      description:
        "E-mail člena firmy. S prihlásením si zamestnanec žiada o voľno sám.",
      placeholder: "name@example.com",
    },
    iban: {
      label: "IBAN",
      description: "Bankový účet na preplácanie výdavkov.",
      placeholder: "SK31 1200 0000 1987 4263 7541",
    },
    hourlyCost: {
      label: "Náklady na hodinu",
      description:
        "Náklady na hodinu práce v mene firmy, podľa ktorých sa oceňujú výkazy práce.",
      placeholder: "32.50",
    },
    notes: {
      label: "Dôverné poznámky",
      description: "Vidia ich len majitelia, administrátori a účtovníci.",
      placeholder: "Podrobnosti zmluvy, dohody",
    },
    isActive: {
      label: "Aktívny",
    },
    code: {
      label: "Kód",
    },
    departmentName: {
      description: "Názov oddelenia, napr. Sklad.",
      placeholder: "Sklad",
    },
    departmentCode: {
      description: "Krátky kód pre prehľady. V rámci firmy jedinečný.",
      placeholder: "SKL",
    },
    parentId: {
      label: "Nadradené oddelenie",
      description: "Oddelenie, pod ktoré toto patrí.",
    },
    managerEmployeeId: {
      label: "Vedúci oddelenia",
      description: "Zamestnanec, ktorý oddelenie vedie.",
    },
    createDimension: {
      label: "Sledovať náklady po oddeleniach",
      description:
        "Vytvorí v účtovníctve zodpovedajúce nákladové stredisko, na ktoré môžete účtovať náklady a výdavky.",
    },
    typeName: {
      description: "Názov, ktorý vidia zamestnanci, napr. Školenie.",
      placeholder: "Školenie",
    },
    typeCode: {
      description: "Pevný kód pre exporty, napr. TRAINING.",
      placeholder: "TRAINING",
    },
    typeActive: {
      description: "O archivované druhy už nie je možné žiadať.",
    },
    unit: {
      label: "Jednotka",
      description: "Počíta sa v dňoch alebo v hodinách.",
    },
    isPaid: {
      label: "Platené",
      description: "Zamestnanec počas tejto neprítomnosti dostáva mzdu.",
    },
    requiresApproval: {
      label: "Vyžaduje schválenie",
      description:
        "Nadriadený schvaľuje každú žiadosť. Vypnuté: podané žiadosti sú schválené hneď.",
    },
    requiresAllocation: {
      label: "Vyžaduje nárok",
      description:
        "Každý môže čerpať len svoj nárok na daný rok. Vypnuté: bez limitu, napr. PN.",
    },
    sortOrder: {
      label: "Poradie",
      description: "Nižšie čísla sú vyššie.",
    },
    employeeId: {
      label: "Zamestnanec",
      description: "Zamestnanec.",
    },
    employeeFilter: {
      description: "Len tento zamestnanec.",
    },
    typeId: {
      label: "Druh neprítomnosti",
      description: "Dovolenka, PN alebo iný druh.",
    },
    typeFilter: {
      description: "Len tento druh.",
    },
    year: {
      label: "Rok",
      description: "Kalendárny rok, na ktorý nárok platí.",
    },
    yearFilter: {
      description: "Len tento kalendárny rok.",
    },
    balanceYear: {
      description: "Kalendárny rok. Prázdne znamená aktuálny rok.",
    },
    amount: {
      label: "Rozsah",
    },
    allocationAmount: {
      description: "Počet dní alebo hodín. Mínusom opravíte skorší záznam.",
    },
    note: {
      label: "Poznámka",
      description: "Dôvod, napr. prenesená dovolenka z minulého roka.",
      placeholder: "Prenesená dovolenka z minulého roka",
    },
    requestEmployee: {
      description: "Kto čerpá voľno. Bez administrátorských práv: vy.",
    },
    requestStart: {
      description: "Prvý deň voľna.",
    },
    requestEnd: {
      description:
        "Posledný deň voľna. Pri jednodňovom voľne pole nechajte prázdne.",
    },
    hours: {
      label: "Hodiny",
      description: "Hodiny voľna pri druhoch počítaných v hodinách.",
    },
    reason: {
      label: "Dôvod",
      description: "Nepovinné. Vidí ho ten, kto schvaľuje.",
      placeholder: "Letná dovolenka",
    },
    requestId: {
      label: "Žiadosť o voľno",
      description: "Žiadosť, ktorú meníte.",
    },
    requestStatus: {
      label: "Stav",
      description: "Koncept, čaká, schválená, zamietnutá alebo zrušená.",
    },
    scope: {
      label: "Zobraziť",
      description:
        "Všetky žiadosti, vaše vlastné alebo tie, ktoré čakajú na vás.",
    },
    decisionNote: {
      label: "Správa pre zamestnanca",
      description: "Zamestnanec ju uvidí spolu s rozhodnutím.",
      placeholder: "Príjemný oddych",
    },
  },
  figures: {
    title: "Čísla o zamestnancoch",
    description:
      "Ľudia podľa oddelenia a typu úväzku, kto dnes chýba a ktoré žiadosti čakajú na rozhodnutie.",
    range: "Obdobie",
    peopleByDepartment: "Ľudia podľa oddelenia",
    peopleByType: "Ľudia podľa typu úväzku",
    absentToday: "Dnes neprítomní",
    absentTodayHint: "Ľudia so schváleným voľnom na dnes.",
    absentTodayList: "Kto dnes chýba",
    requestsToApprove: "Voľno na schválenie",
    noDepartment: "Bez oddelenia",
    ownTeamOnly: "Len vy a ľudia, ktorých vediete.",
  },
  response: {
    id: "ID",
    total: "Spolu",
    currentPage: "Strana",
    pageSizeApplied: "Na stranu",
    pageCount: "Strán",
    selectedCompanyId: "Firma",
    canWrite: "Môže upravovať",
    canSeePrivate: "Vidí dôverné údaje",
    hasLogin: "Má prihlásenie",
    employee: "Zamestnanec",
    department: "Oddelenie",
    type: "Druh neprítomnosti",
    allocation: "Nárok",
    request: "Žiadosť o voľno",
    path: "Oddelenie",
    depth: "Úroveň",
    employeeCount: "Počet zamestnancov",
    dimensionId: "Nákladové stredisko",
    directReports: "Priami podriadení",
    daysTakenThisYear: "Schválené dni tento rok",
    allocated: "Nárok",
    taken: "Schválené",
    pending: "Čaká na schválenie",
    remaining: "Zostáva",
    carriedIn: "Prenesené z minulého roka",
    carriedOut: "Prenesené do ďalšieho roka",
    lastYearLeft: "Zostáva z minulého roka",
    canSubmit: "Môže podať",
    canDecide: "Môže rozhodnúť",
    canCancel: "Môže zrušiť",
    why: "Prečo toľko",
    left: "Koľko zostáva",
    allowanceEntered: "Nárok zadaný",
  },
  errors: {
    workCalendarOverlap:
      "Rovnaký dátum nemôže byť zmenou aj dňom voľna. Odstráňte ho z jedného zoznamu.",
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Najprv sa prihláste",
      description: "Prihláste sa, aby ste mohli spravovať zamestnancov.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Vaša rola v tejto firme to nedovoľuje.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Tento záznam neexistuje alebo patrí inej firme.",
    },
    server: {
      title: "Chyba servera",
      description: "Niečo zlyhalo na našej strane. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Teraz to nejde",
      description: "Záznam sa zmenil alebo je v konflikte s iným.",
    },
    nameRequired: "Zadajte meno.",
    invalidIban: "{{value}} nie je platný IBAN.",
    invalidDates: "Dátum konca je pred dátumom začiatku.",
    unknownDepartment: "Vyberte oddelenie tejto firmy.",
    unknownManager: "Vyberte zamestnanca tejto firmy.",
    unknownType: "Vyberte druh neprítomnosti tejto firmy.",
    managerCycle:
      "Nikto nemôže byť podriadený sám sebe ani niekomu, kto je podriadený jemu.",
    departmentCycle:
      "Oddelenie nemôže byť samo v sebe ani v niektorom zo svojich pododdelení.",
    duplicateNumber: "Osobné číslo {{number}} už má {{name}}.",
    duplicateCode: "Kód {{code}} sa už používa.",
    notAMember:
      "{{email}} nie je členom tejto firmy. Najprv ho pozvite, potom prepojte prihlásenie.",
    loginLinked: "Toto prihlásenie už patrí: {{name}}.",
    managesOthers:
      "{{name}} je stále nadriadený pre: {{names}}. Najprv im priraďte nového nadriadeného.",
    departmentInUse:
      "{{name}} má ešte aktívnych zamestnancov: {{employees}} a aktívnych pododdelení: {{children}}. Najprv ich presuňte.",
    employeeInactive: "Tento zamestnanec je archivovaný.",
    hoursExceedSpan:
      "{{hours}} hodín sa nezmestí do {{days}} dní. Zadajte najviac 24 hodín za deň.",
    crossYear:
      "Rozdeľte túto dovolenku na konci roka: jedna žiadosť do 31. decembra {{year}}, druhá od 1. januára. Každý rok čerpá dni zo svojho nároku.",
    unitInUse:
      "Tento druh už má nároky alebo žiadosti, preto sa jednotka nedá zmeniť. Vytvorte nový druh.",
    typeInactive: "Tento druh neprítomnosti je archivovaný.",
    hoursRequired: "Zadajte hodiny: tento druh sa počíta v hodinách.",
    noWorkingDays: "V tomto období osoba nemá naplánované pracovné dni.",
    zeroAmount: "Zadajte hodnotu inú ako 0.",
    overlap: "{{name}} už má voľno od {{start}} do {{end}}.",
    overBalance:
      "Z nároku {{type}} na rok {{year}} zostáva len {{remaining}}. Táto žiadosť potrebuje {{amount}}.",
    notSelfService:
      "Žiadať o voľno a meniť žiadosti môžete len za seba. Administrátori spravujú žiadosti všetkých.",
    selfApproval: "Vlastnú žiadosť o voľno nemôžete schváliť ani zamietnuť.",
    notApprover:
      "O tejto žiadosti rozhoduje len nadriadený zamestnanca alebo administrátor firmy.",
    wrongStatus: "Stav žiadosti: {{status}}. Tento krok teraz nie je možný.",
  },
  employeeCreate: {
    title: "Nový zamestnanec",
    titleShort: "Nový zamestnanec",
    description:
      "Pridajte človeka, ktorý pre firmu pracuje. Prihlásenie je nepovinné.",
    success: {
      title: "Zamestnanec pridaný",
      description: "Zamestnanec je v zozname.",
    },
  },
  employeeList: {
    title: "Zamestnanci",
    titleShort: "Zamestnanci",
    description: "Všetci, ktorí pre firmu pracujú, podľa oddelení.",
    success: {
      title: "Zamestnanci načítaní",
      description: "Zoznam zamestnancov je aktuálny.",
    },
  },
  employeeGet: {
    title: "Zamestnanec",
    titleShort: "Zamestnanec",
    description:
      "Zamestnanec s oddelením, nadriadeným, podriadenými a zostatkom voľna na tento rok.",
    success: {
      title: "Zamestnanec načítaný",
      description: "Karta zamestnanca je aktuálna.",
    },
  },
  employeeUpdate: {
    title: "Upraviť zamestnanca",
    titleShort: "Upraviť",
    description:
      "Zmeňte pozíciu, oddelenie, nadriadeného, prihlásenie alebo dôverné údaje.",
    success: {
      title: "Zamestnanec uložený",
      description: "Zmeny sú uložené.",
    },
  },
  employeeArchive: {
    title: "Archivovať zamestnanca",
    titleShort: "Archivovať",
    description: "Označte človeka, ktorý odišiel. Jeho história zostane.",
    success: {
      title: "Zamestnanec archivovaný",
      description: "V zozname aktívnych sa už nezobrazuje.",
    },
    widget: {
      consequence:
        "Osoba zmizne zo zoznamu zamestnancov a už nemôže žiadať o voľno. Staršie žiadosti a nároky zostanú.",
    },
  },
  departmentCreate: {
    title: "Nové oddelenie",
    titleShort: "Nové oddelenie",
    description: "Pridajte oddelenie, podľa potreby pod iné.",
    success: {
      title: "Oddelenie pridané",
      description: "Teraz doň môžete zaradiť zamestnancov.",
    },
  },
  departmentList: {
    title: "Oddelenia",
    titleShort: "Oddelenia",
    description: "Organizačná štruktúra firmy s vedúcimi a počtom ľudí.",
    success: {
      title: "Oddelenia načítané",
      description: "Štruktúra oddelení je aktuálna.",
    },
  },
  departmentUpdate: {
    title: "Upraviť oddelenie",
    titleShort: "Upraviť",
    description: "Premenujte oddelenie, presuňte ho alebo zmeňte vedúceho.",
    success: {
      title: "Oddelenie uložené",
      description: "Zmeny sú uložené.",
    },
  },
  departmentArchive: {
    title: "Archivovať oddelenie",
    titleShort: "Archivovať",
    description: "Zrušte oddelenie, v ktorom už nikto nepracuje.",
    success: {
      title: "Oddelenie archivované",
      description: "V aktívnej štruktúre sa už nezobrazuje.",
    },
    widget: {
      consequence:
        "Možné len vtedy, keď v ňom nezostal žiadny aktívny zamestnanec ani aktívne pododdelenie.",
    },
  },
  typeCreate: {
    title: "Nový druh neprítomnosti",
    titleShort: "Nový druh",
    description:
      "Pridajte druh voľna, napr. školenie alebo rodičovskú dovolenku.",
    success: {
      title: "Druh neprítomnosti pridaný",
      description: "Zamestnanci oň môžu žiadať hneď.",
    },
  },
  typeList: {
    title: "Druhy neprítomnosti",
    titleShort: "Druhy neprítomnosti",
    description: "Aké voľno vaša firma ponúka a podľa akých pravidiel.",
    success: {
      title: "Druhy neprítomnosti načítané",
      description: "Zoznam je aktuálny.",
    },
  },
  typeUpdate: {
    title: "Upraviť druh neprítomnosti",
    titleShort: "Upraviť",
    description: "Premenujte druh, zmeňte jeho pravidlá alebo ho archivujte.",
    success: {
      title: "Druh neprítomnosti uložený",
      description: "Zmeny platia pre nové žiadosti.",
    },
  },
  allocationCreate: {
    title: "Zadať nárok na voľno",
    titleShort: "Zadať nárok",
    description: "Koľko dní alebo hodín môže osoba v roku vyčerpať.",
    carry: {
      done: "Z roku {{year}} sa do roku {{next}} prenieslo: {{amount}}",
      from: "Rok, z ktorého dni pochádzajú",
      title: "Preniesť dovolenku z roku {{year}}",
      help: "Dni odídu z roku {{year}} a počítajú sa v roku {{next}}. Nič sa nepočíta dvakrát.",
      note: "Prenos z roku {{year}} do roku {{next}}",
    },
    success: {
      title: "Nárok zadaný",
      description: "Dni sa už dajú čerpať.",
    },
  },
  allocationList: {
    title: "Ročný nárok na voľno",
    titleShort: "Nároky",
    description:
      "Koľko dní alebo hodín kto na rok dostane. Koľko z nich zostáva, ukazuje Zostatok dovolenky.",
    success: {
      title: "Nároky načítané",
      description: "Zoznam je aktuálny.",
    },
  },
  requestCreate: {
    title: "Požiadať o voľno",
    titleShort: "Požiadať o voľno",
    description: "Vyberte druh a dátumy. Žiadosť podáte v ďalšom kroku.",
    success: {
      title: "Koncept uložený",
      description: "Podajte ho, aby sa dostal k nadriadenému.",
    },
  },
  requestList: {
    title: "Neprítomnosti",
    titleShort: "Neprítomnosti",
    description: "Žiadosti podľa stavu a v kalendári.",
    success: {
      title: "Neprítomnosti načítané",
      description: "Zoznam je aktuálny.",
    },
  },
  requestSubmit: {
    title: "Podať žiadosť",
    titleShort: "Podať",
    description: "Odošlite koncept nadriadenému.",
    success: {
      title: "Žiadosť podaná",
      description:
        "Teraz rozhoduje nadriadený. Druhy bez schvaľovania sú schválené hneď.",
    },
    widget: {
      consequence:
        "Dni sa vedú ako čakajúce a znižujú zostatok, kým nadriadený nerozhodne.",
    },
  },
  requestApprove: {
    title: "Schváliť žiadosť",
    titleShort: "Schváliť",
    description: "Udeliť voľno.",
    success: {
      title: "Žiadosť schválená",
      description: "Dni sa odpočítali z nároku.",
    },
    widget: {
      approvedFor: "Žiadosť schválená: {{name}}.",
      leftAfter: "Potom zostane",
      alsoAway: "Vtedy chýba aj",
      nobodyAway: "Nikto",
      consequence: "Voľno bude potvrdené a dni sa odpočítajú z nároku.",
    },
  },
  requestRefuse: {
    title: "Zamietnuť žiadosť",
    titleShort: "Zamietnuť",
    description: "Zamietnite žiadosť s krátkym zdôvodnením.",
    success: {
      title: "Žiadosť zamietnutá",
      description: "Dni sa vracajú do zostatku.",
    },
    widget: {
      consequence: "Zamestnanec uvidí vašu správu. Dni sa vracajú do zostatku.",
    },
  },
  requestCancel: {
    title: "Zrušiť žiadosť",
    titleShort: "Zrušiť",
    description: "Stiahnite žiadosť, aj už schválenú.",
    success: {
      title: "Žiadosť zrušená",
      description: "Dni sa vracajú do zostatku.",
    },
    widget: {
      consequence: "Čakajúce aj schválené dni sa vracajú do zostatku.",
    },
  },
  balance: {
    plusLastYear: "{{left}} + {{amount}} z roku {{year}}",
    search: "Vyhľadaj podľa mena",
    grants: "Zobraziť nárok",
    title: "Zostatok dovolenky",
    titleShort: "Zostatok dovolenky",
    description: "Koľko dovolenky komu zostáva a prečo.",
    success: {
      title: "Načítané",
      description: "Zostatky sú aktuálne.",
    },
    why: {
      allowance: "nárok {{amount}}",
      carriedIn: "z roku {{year}} prenesené: {{amount}}",
      carriedOut: "do roku {{year}} prenesené: {{amount}}",
      approved: "schválené {{amount}} ({{dates}})",
      waiting: "na schválenie čaká {{amount}} ({{dates}})",
      more: "ďalšie: {{count}}",
      noAllowance: "Na rok {{year}} ešte nie je zadaný nárok.",
      lastYear: "z roku {{year}} zostáva {{amount}}, ešte neprenesené",
      nothing: "Nič nie je zadané.",
    },
    takeOver: "Preniesť dovolenku z roku {{year}} ({{amount}})",
    left: "{{type}} {{year}}: zostáva {{remaining}}",
    sentence: "{{type}} {{year}}: teraz zostáva {{remaining}} ({{why}}).",
    after: "Potom: {{amount}}.",
    requests: "Zobraziť neprítomnosti",
    leftIn: "Zostáva v roku {{year}}",
    approvedIn: "Schválené dni v roku {{year}}",
    notEntered: "Nezadané",
  },
  workflow: {
    upcoming: "Najbližšie neprítomnosti",
    nextWeek: "Budúci týždeň",
    recordTimeOff: "Zapísať voľné dni",
    recordNow: "Dni sa zapíšu alebo odošlú na schválenie, ak je potrebné.",
    recorded: "Voľné dni zapísané",
    recordedMessage: "Termín je schválený. Nemusíš urobiť nič ďalšie.",
    submitted: "Odoslané na schválenie",
    submittedMessage: "Termín bude potvrdený po schválení žiadosti.",
    allowanceAdded: "Nárok na rok {{year}} sa zvýšil o {{amount}}.",
    grantAndRecord: "Zvýšiť nárok o {{amount}} a zapísať voľno",
    grantDays: "Zadať nárok",
    employeeReady:
      "{{name}} je v zozname zamestnancov. Teraz môžeš zapísať voľné dni tejto osoby.",
    saveEmployee: "Uložiť zamestnanca",
  },
  widget: {
    back: "Späť",
    save: "Uložiť",
    saveDraft: "Uložiť koncept",
    edit: "Upraviť",
    archive: "Archivovať",
    submit: "Podať",
    approve: "Schváliť",
    refuse: "Zamietnuť",
    cancelRequest: "Zrušiť žiadosť",
    retry: "Skúsiť znova",
    loading: "Načítava sa",
    yes: "Áno",
    no: "Nie",
    active: "Aktívny",
    archived: "Archivovaný",
    count: "{{shown}} z {{total}}",
    newEmployee: "Nový zamestnanec",
    newDepartment: "Nové oddelenie",
    newType: "Nový druh",
    newAllocation: "Zadať nárok",
    newRequest: "Požiadať o voľno",
    openEmployee: "Otvoriť zamestnanca",
    allDepartments: "Všetky oddelenia",
    allTypes: "Všetky druhy",
    allRequests: "Všetky žiadosti",
    requestTimeOff: "Požiadať o voľno",
    sectionIdentity: "Osoba",
    sectionWorkCalendar: "Pracovný rozvrh",
    addCalendarDate: "Pridať dátum do {{label}}",
    removeCalendarDate: "Odstrániť {{date}}",
    datedShiftsOnly: "Len zmeny so zadaným dátumom",
    sectionWork: "Práca",
    sectionPrivate: "Dôverné",
    sectionMore: "Ďalšie údaje",
    sectionPay: "Bankový účet, náklady a poznámky (dôverné)",
    sectionTimeOff: "Neprítomnosti {{year}}",
    noLogin: "Bez prihlásenia",
    remainingOf: "Zostáva {{remaining}} z {{allocated}}",
    unlimited: "Bez limitu",
    headcount: "Počet ľudí: {{count}}",
    period: "Obdobie",
    holidaysHint:
      "Počítajú sa len pracovné dni osoby. Sviatky dovolenku neuberajú.",
    noCompany: "Zatiaľ nie ste členom žiadnej firmy.",
    emptyEmployees: "Zatiaľ žiadni zamestnanci",
    emptyEmployeesHint:
      "Pridajte ľudí, ktorí pre vás pracujú, s prihlásením alebo bez neho.",
    emptyDepartments: "Zatiaľ žiadne oddelenia",
    emptyDepartmentsHint:
      "Pridajte oddelenia a zoskupte podľa nich zamestnancov a náklady.",
    emptyTypes: "Žiadne druhy neprítomnosti",
    emptyAllocations: "Zatiaľ žiadne nároky",
    emptyAllocationsHint:
      "Určte, koľko voľna môže osoba vyčerpať v danom roku.",
    emptyRequests: "Žiadne žiadosti o voľno",
    nothingToApprove: "Nič nečaká na vaše schválenie",
    emptyBalances: "Zatiaľ žiadni zamestnanci",
  },
  holidays: {
    counted: "Odpočíta sa {{amount}}.",
    free: "{{days}}: sviatky, nepočítajú sa.",
    regionUnknown:
      "Sviatky vášho regiónu sa počítajú, až keď je uvedený v adrese firmy.",
    national:
      "Poznáme len celoštátne sviatky. Regionálne zadajte ako voľné dni v pracovnom rozvrhu.",
    missing:
      "Pre túto krajinu nemáme kalendár sviatkov. Zadajte ich ako voľné dni v pracovnom rozvrhu.",
  },
  team: {
    title: "Kto je v práci?",
    description: "Vyberte deň a uvidíte, kto je v práci a kto chýba.",
    success: {
      title: "Načítané",
      description: "Týždeň je aktuálny.",
    },
    summary: "{{day}}: {{parts}}",
    thereOf: "v práci {{there}} z {{total}}",
    awayCount: "chýba {{count}}",
    tripCount: "na služobnej ceste {{count}}",
    askedCount: "nerozhodnuté žiadosti: {{count}}",
    asked: "Požiadali, ešte nerozhodnuté ({{count}})",
    decide: "Rozhodnúť o žiadostiach",
    holiday: "{{day}} je sviatok",
    nobodyWorks: "{{day}}: nikto nemá naplánovanú prácu",
    day: {
      label: "Deň",
      description: "Deň, ktorý chcete skontrolovať. Prázdne: dnes.",
    },
    week: "Celý týždeň",
    previousWeek: "Predchádzajúci týždeň",
    nextWeek: "Ďalší týždeň",
    today: "Dnes",
    away: "Chýba ({{count}})",
    there: "V práci ({{count}})",
    off: "V ten deň nepracujú ({{count}})",
    trip: "Na služobnej ceste ({{count}})",
    awayUntil: "{{type}} do {{date}}",
    tripUntil: "Služobná cesta: {{place}}, do {{date}}",
    askedUntil: "Žiadosť: {{type}} do {{date}}",
    allThere: "{{day}}: všetci sú v práci ({{total}})",
  },
};
