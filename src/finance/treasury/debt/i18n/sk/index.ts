import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    balancesByCurrency: "Zostatky úverov podľa mien",
  },
  tags: {
    finance: "financie",
    treasury: "pokladničné hospodárstvo",
    debt: "uvery",
    leases: "lizing",
  },
  facilityType: {
    BANK_LOAN: "Bankový úver",
    SHAREHOLDER_LOAN: "Pôžička spoločníka",
    FINANCE_LEASE: "Finančný lízing",
    OPERATING_LEASE: "Operatívny lízing",
  },
  amortizationMethod: {
    ANNUITY: "Každý mesiac rovnaká suma",
    LINEAR_PRINCIPAL: "Rovnaká istina, klesajúce úroky",
    INTEREST_ONLY: "Len úroky, istina na konci",
  },
  dayCountBasis: {
    "30_360": "Každý mesiac má 30 dní (30/360)",
    ACT_365: "Skutočné dni, rok 365 (ACT/365)",
    ACT_360: "Skutočné dni, rok 360 (ACT/360)",
  },
  facilityStatus: {
    ACTIVE: "Aktívny",
    PAID_OFF: "Splatený",
    CANCELLED: "Zrušený",
  },
  instalmentStatus: {
    CANCELLED: "Zrušený",
    SCHEDULED: "Naplánovaná",
    POSTED: "Zaúčtovaná",
    SKIPPED: "Preskočená",
  },
  list: {
    title: "Úvery a leasing",
    titleShort: "Úvery a leasing",
    description:
      "Koľko ešte dlhujete, kedy je ďalšia splátka a čo je už zaúčtované.",
    success: "Zmluvy načítané",
    empty: "Zatiaľ žiadne úvery ani leasingové zmluvy.",
    createAction: "Nový úver alebo leasing",
    postInstalmentAction: "Zaúčtovať splátku",
    remainingPrincipal: "Zostávajúca istina",
    remainingInterest: "Budúce úroky",
    totalScheduledOutflow: "Všetky budúce platby",
    progress: "Zaúčtované {{posted}} z {{total}}",
    instalmentsTitle: "Splátky",
    leaseSectionTitle: "Leasing v účtovnej závierke (návrh)",
    leaseDraftNotice:
      "Ukážte tieto sumy účtovníkovi, skôr než ich použijete v účtovnej závierke.",
    booked: "Zaúčtované splátky",
    nextDue: "Najbližšia splátka",
    nextPayment: "Najbližšia platba",
  },
  get: {
    title: "Úver alebo leasingová zmluva",
    titleShort: "Úver alebo leasing",
    description: "Koľko ešte dlhujete, podmienky a každá splátka.",
  },
  create: {
    title: "Nový úver alebo leasing",
    titleShort: "Nový úver alebo leasing",
    description:
      "Zadajte podmienky zo zmluvy. Každú splátku uvidíte ešte pred uložením.",
    success: "Uložené",
    previewSuccess: "Náhľad kalendára vypočítaný",
    createdNotice: "{{facilityNumber}}, počet splátok: {{count}}.",
    previewNotice:
      "Vygenerovaný náhľad pre {{count}} splátok. Nič sa neuložilo.",
    submitAction: "Uložiť",
    previewAction: "Náhľad kalendára",
    detailsSection: "Z vašej zmluvy",
    accountsSection: "Predvolené účtovné účty (voliteľné)",
    accountsHint: "Účty môže účtovníctvo vybrať aj neskôr, pri prvej splátke.",
    previewSection: "Vaše splátky",
    previewEmpty:
      "Zadajte sumu, začiatok a počet mesiacov a uvidíte každú splátku.",
    previewSummary:
      "Splátky: {{count}}. {{principal}} plus úroky {{interest}}, spolu {{total}}",
    selectAccount: "Vybrať účet",
    noAccountSelected: "Vybrať neskôr",
    viewFacilities: "Všetky úvery a leasing",
    postFirstAction: "Zaúčtovať prvú splátku",
    readOnlyNotice:
      "Máte prístup len na čítanie k pokladničnej knihe tejto spoločnosti.",
    back: "Späť",
    moreSection: "Posledná splátka, mena a účty",
  },
  postInstalment: {
    title: "Zaúčtovať splátku",
    titleShort: "Zaúčtovať splátku",
    description: "Zaúčtuje istinu, úroky aj platbu z banky v jednom kroku.",
    success: "Splátka zaúčtovaná",
    postedNotice:
      "Splátka {{number}} z {{facilityNumber}} je zápis {{entryNumber}}.",
    paidOffNotice: "To bola posledná. Všetko je splatené.",
    submitAction: "Zaúčtovať splátku",
    detailsSection: "Ktorá splátka a kedy?",
    accountsSection: "Účty",
    accountsHint: "Účty uložené pri úvere sú už vyplnené.",
    openJournal: "Otvoriť účtovný zápis",
    viewFacilities: "Späť na úvery a leasing",
    back: "Späť",
    whichLoan: "Úver alebo leasing",
    chooseLoan: "Vyberte zmluvu",
    whichInstalment: "Splátka",
    chooseInstalment: "Vyberte splátku",
    chooseAccount: "Vyberte účet",
  },
  fields: {
    companyId: "Spoločnosť",
    facilityId: "ID zmluvy",
    facilityNumber: "Číslo",
    facilityType: "Druh",
    amortizationMethod: "Ako splácate?",
    dayCountBasis: "Úrokové dni",
    name: "Názov",
    lenderName: "Banka alebo leasingová spoločnosť",
    currency: "Mena",
    principalAmount: "Suma",
    annualInterestRatePercent: "Úrok ročne (%)",
    startDate: "Dátum začiatku",
    termMonths: "Počet mesiacov",
    residualValue: "Posledná splátka na konci",
    liabilityAccountId: "Účet úveru",
    interestExpenseAccountId: "Účet úrokov",
    cashAccountId: "Platené z",
    status: "Stav",
    dryRun: "Len náhľad (dry-run)",
    instalmentId: "ID splátky",
    instalmentNumber: "#",
    dueDate: "Dátum splatnosti",
    postingDate: "Zaplatené dňa",
    exchangeRate: "Kurz",
    openingBalance: "Dlh predtým",
    principalPayment: "Istina",
    interestPayment: "Úrok",
    totalPayment: "Platíte",
    closingBalance: "Dlh potom",
    journalEntryId: "ID zápisu",
    journalEntryNumber: "Účtovný zápis",
    postedAt: "Zaúčtované dňa",
    total: "Spolu",
    facilities: "Úverové zmluvy",
    instalments: "Splátky",
    currencyTotals: "Súčty podľa mien",
    totalPrincipal: "Celková istina",
    totalInterest: "Celkové úroky",
    totalPayments: "Celkové platby",
    remainingInstalments: "Zostávajúce splátky",
    presentValue: "Dlh z leasingu dnes",
    initialRouAsset: "Hodnota práva na užívanie",
    monthlyRouAmortization: "Odpis za mesiac",
    finalMonthRouAmortization: "Odpis v poslednom mesiaci",
    totalLeasePayments: "Všetky leasingové splátky",
    totalInterestUnwinding: "Úroky za celé obdobie",
    impliedMonthlyPayment: "Splátka za mesiac",
  },
  placeholders: {
    name: "napr. Prevádzkový úver 2026",
    lenderName: "napr. Tatra banka / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa pre prístup ku kalendárom úverov a lízingu.",
    },
    validation: {
      title: "Neplatné údaje zmluvy",
      description:
        "Skontrolujte istinu, zostatkovú hodnotu, úrokovú sadzbu, dátumy, dobu a účty.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie vykonať túto akciu pre túto spoločnosť.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Požadovaná zmluva alebo splátka sa nenašla.",
    },
    conflict: {
      title: "Konflikt účtovania",
      description:
        "Táto splátka je už zaúčtovaná, zrušená alebo patrí do uzavretého obdobia.",
    },
    server: {
      title: "Chyba servera",
      description: "Momentálne nie je možné spracovať splátkové kalendáre.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description:
        "Pri spracovaní splátkových kalendárov nastala neočakávaná chyba.",
    },
    network: {
      title: "Chyba siete",
      description:
        "Pripojenie bolo prerušené pri spracovaní splátkových kalendárov.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "V tomto formulári máte neuložené zmeny.",
    },
    invalidSchedule:
      "Istina musí byť kladná (max. 2 desatinné miesta), zostatková hodnota ju nesmie presiahnuť, dátum musí byť RRRR-MM-DD a doba 1–360 mesiacov.",
    invalidAccounts:
      "Všetky účtovné účty musia byť aktívne, účtovateľné, odlišné a patriť tejto spoločnosti.",
    missingAccounts:
      "Na zaúčtovanie sú potrebné účty záväzku, úrokových nákladov (ak úrok > 0) a banky.",
    missingInstalmentTarget:
      "Zadajte ID splátky alebo číslo splátky na zaúčtovanie.",
    facilityNotFound: "Zmluva sa pre túto spoločnosť nenašla.",
    facilityCancelled: "Pre zrušenú zmluvu nie je možné účtovať splátky.",
    instalmentNotFound: "Splátka sa pre túto zmluvu nenašla.",
    alreadyPosted: "Táto splátka už bola zaúčtovaná do hlavnej knihy.",
    instalmentNotScheduled: "Zaúčtovať možno len naplánované splátky.",
    invalidPostingDate:
      "Zadajte platný dátum zaúčtovania vo formáte RRRR-MM-DD.",
    periodClosed:
      "Zvolený dátum zaúčtovania nepokrýva žiadne otvorené účtovné obdobie.",
    exchangeRateRequired:
      "Ak sa mena zmluvy líši od funkčnej meny spoločnosti, vyžaduje sa výmenný kurz.",
    invalidJournalEntry:
      "Vygenerované účtovné riadky nespĺňajú rovnováhu podvojného účtovníctva.",
  },
};
