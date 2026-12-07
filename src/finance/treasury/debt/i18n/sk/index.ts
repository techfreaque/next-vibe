import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "financie",
    treasury: "treasury",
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
    ANNUITY: "Anuitné splácanie (rovnaká splátka)",
    LINEAR_PRINCIPAL: "Lineárne splácanie (rovnaká istina)",
    INTEREST_ONLY: "Len úroky / jednorazová istina",
  },
  dayCountBasis: {
    "30_360": "30/360",
    ACT_365: "ACT/365",
    ACT_360: "ACT/360",
  },
  facilityStatus: {
    ACTIVE: "Aktívny",
    PAID_OFF: "Splatený",
    CANCELLED: "Zrušený",
  },
  instalmentStatus: {
    SCHEDULED: "Naplánovaná",
    POSTED: "Zaúčtovaná",
    SKIPPED: "Preskočená",
  },
  list: {
    title: "Úvery a lízingové záväzky",
    titleShort: "Úvery a lízing",
    description:
      "Sledujte bankové úvery, pôžičky spoločníkov a splátkové kalendáre finančného a operatívneho lízingu so zostatkami a zaúčtovaním do hlavnej knihy.",
    success: "Zmluvy načítané",
    empty:
      "Pre túto spoločnosť zatiaľ neboli zaevidované žiadne úvery ani lízingové zmluvy.",
    createAction: "Nový úver alebo lízing",
    postInstalmentAction: "Zaúčtovať splátku",
    openJournal: "Otvoriť zápis",
    allTypes: "Všetky typy",
    allStatuses: "Všetky stavy",
    back: "Späť",
    pickCompany:
      "Vyberte spoločnosť na zobrazenie splátkových kalendárov úverov a lízingu.",
    currencyTotalsTitle: "Zostávajúce zostatky podľa meny",
    currencyTotalsHint:
      "Zostatky sa zoskupujú prísne podľa meny a nikdy sa nesčítavajú naprieč rôznymi menami.",
    facilitiesCount: "{{active}} aktívnych / {{total}} spolu",
    remainingPrincipal: "Zostávajúca istina",
    remainingInterest: "Zostávajúce úroky",
    totalScheduledOutflow: "Plánovaný odtok",
    nextDueLabel: "Najbližšia splátka: #{{number}} dňa {{date}} ({{amount}})",
    noUpcomingInstalment: "Žiadne nadchádzajúce plánované splátky",
    progress: "{{posted}} / {{total}} zaúčtovaných",
    instalmentsTitle: "Splátkový kalendár",
    leaseDraftBadge:
      "Návrh účtovného kalendára — vyžaduje kontrolu metodiky účtovníkom",
    leaseSectionTitle: "Lízingový záväzok a aktívum ROU (návrh)",
    leaseDraftNotice:
      "Návrh súhrnu IFRS 16 / SK GAAP lízingového záväzku a práva na užívanie (ROU). Pred závierkou overte klasifikáciu a diskontnú sadzbu s účtovníkom.",
  },
  create: {
    title: "Vytvoriť splátkový kalendár úveru alebo lízingu",
    titleShort: "Nový úver / lízing",
    description:
      "Nastavte úver alebo lízing s presným centovým splátkovým kalendárom (anuitným, lineárnym alebo úrokovým).",
    success: "Zmluva vytvorená",
    previewSuccess: "Náhľad kalendára vypočítaný",
    createdNotice:
      "Zmluva {{facilityNumber}} bola vytvorená s {{count}} splátkami.",
    previewNotice:
      "Vygenerovaný náhľad pre {{count}} splátok. Nič sa neuložilo.",
    submitAction: "Vytvoriť zmluvu",
    previewAction: "Náhľad kalendára",
    detailsSection: "Podmienky zmluvy a splácania",
    accountsSection: "Predvolené účtovné účty (voliteľné)",
    accountsHint:
      "Účty môžete priradiť teraz alebo ich zadať neskôr pri účtovaní splátky.",
    previewSection: "Centovo presný náhľad kalendára",
    previewEmpty:
      "Zadajte kladnú istinu, platný dátum začiatku (RRRR-MM-DD) a dobu splácania (1–360 mesiacov).",
    previewSummary:
      "{{count}} splátok · Istina {{principal}} · Úroky {{interest}} · Spolu {{total}}",
    selectAccount: "Vybrať účet",
    noAccountSelected: "Zatiaľ nepriradený",
    viewFacilities: "Všetky úvery a lízingy",
    postFirstAction: "Zaúčtovať splátku #1",
    readOnlyNotice:
      "Máte prístup len na čítanie k pokladničnej knihe tejto spoločnosti.",
    back: "Späť",
  },
  postInstalment: {
    title: "Zaúčtovať splátku do hlavnej knihy",
    titleShort: "Zaúčtovať splátku",
    description:
      "Atomicky zaúčtuje naplánovanú splátku do hlavnej knihy (MD Záväzok + MD Úrokový náklad / D Banka alebo Záväzky).",
    success: "Splátka zaúčtovaná do hlavnej knihy",
    postedNotice:
      "Splátka #{{number}} zo zmluvy {{facilityNumber}} bola zaúčtovaná ako zápis {{entryNumber}}.",
    paidOffNotice:
      "Všetky splátky sú zaúčtované — stav zmluvy je teraz Splatený.",
    submitAction: "Zaúčtovať do hlavnej knihy",
    detailsSection: "Splátka a dátum účtovania",
    accountsSection: "Prepísanie účtovných účtov (voliteľné)",
    accountsHint:
      "Nechajte prázdne na použitie účtov zo zmluvy. Ak sa mena líši od funkčnej meny, zadajte výmenný kurz.",
    openJournal: "Otvoriť účtovný zápis",
    viewFacilities: "Späť na úvery a lízing",
    back: "Späť",
  },
  fields: {
    companyId: "Spoločnosť",
    facilityId: "ID zmluvy",
    facilityNumber: "Číslo zmluvy",
    facilityType: "Typ zmluvy",
    amortizationMethod: "Metóda splácania",
    dayCountBasis: "Konvencia počtu dní",
    name: "Názov zmluvy",
    lenderName: "Veriteľ / prenajímateľ",
    currency: "Mena",
    principalAmount: "Istina",
    annualInterestRatePercent: "Ročná úroková sadzba (%)",
    startDate: "Dátum začiatku (RRRR-MM-DD)",
    termMonths: "Doba splácania (mesiace)",
    residualValue: "Zostatková hodnota / posledná splátka",
    liabilityAccountId: "Účet záväzku istiny",
    interestExpenseAccountId: "Účet úrokových nákladov",
    cashAccountId: "Účet banky / záväzkov",
    status: "Stav",
    dryRun: "Len náhľad (dry-run)",
    instalmentId: "ID splátky",
    instalmentNumber: "#",
    dueDate: "Dátum splatnosti",
    postingDate: "Dátum zaúčtovania",
    exchangeRate: "Výmenný kurz (do funkčnej meny)",
    openingBalance: "Počiatočný zostatok",
    principalPayment: "Istina",
    interestPayment: "Úrok",
    totalPayment: "Celková splátka",
    closingBalance: "Konečný zostatok",
    journalEntryId: "ID zápisu",
    journalEntryNumber: "Účtovný zápis",
    postedAt: "Zaúčtované dňa",
    total: "Spolu",
    facilities: "Zmluvy",
    instalments: "Splátky",
    currencyTotals: "Súčty podľa mien",
    totalPrincipal: "Celková istina",
    totalInterest: "Celkové úroky",
    totalPayments: "Celkové platby",
    remainingInstalments: "Zostávajúce splátky",
    presentValue: "Súčasná hodnota záväzku (PV)",
    initialRouAsset: "Počiatočné aktívum ROU",
    monthlyRouAmortization: "Mesačný odpis ROU",
    finalMonthRouAmortization: "Odpis ROU v poslednom mesiaci",
    totalLeasePayments: "Celkové lízingové splátky",
    totalInterestUnwinding: "Celkové úrokové náklady",
    impliedMonthlyPayment: "Kalkulačná mesačná splátka",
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
