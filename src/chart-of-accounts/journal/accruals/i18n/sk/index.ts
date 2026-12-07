import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "dennik",
    accruals: "casove-rozlisenie",
    recurring: "opakujuce-sa",
  },
  cron: {
    name: "Automatické účtovanie časového rozlíšenia",
    description:
      "Zaúčtuje splatné mesačné splátky časového rozlíšenia a opakujúcich sa zápisov pre aktívne plány so zapnutým automatickým účtovaním.",
  },
  list: {
    title: "Časové rozlíšenie a opakujúce sa zápisy",
    titleShort: "Plány rozlíšenia",
    description:
      "Sledujte náklady a výnosy budúcich období, dohadné položky a mesačné opakujúce sa účtovné zápisy.",
    success: "Plány časového rozlíšenia načítané",
    empty:
      "Pre túto spoločnosť zatiaľ neboli vytvorené žiadne plány časového rozlíšenia.",
    createAction: "Nový plán",
    runDueAction: "Zaúčtovať splatné",
    allKinds: "Všetky druhy plánov",
    allStatuses: "Všetky stavy",
    back: "Späť",
    pickCompany: "Vyberte spoločnosť na zobrazenie plánov časového rozlíšenia.",
    activeSchedules: "Aktívne plány",
    postedInstallments: "Zaúčtované splátky",
    pendingInstallments: "Čakajúce splátky",
    autoPostOn: "Auto-účtovanie zapnuté",
    autoPostOff: "Len ručné spustenie",
    progress: "{{posted}} / {{total}} zaúčtovaných",
    installmentsTitle: "Mesačné splátky",
    openJournal: "Otvoriť denník",
  },
  create: {
    title: "Vytvoriť plán časového rozlíšenia alebo opakujúcich sa zápisov",
    titleShort: "Nový plán",
    description:
      "Definujte mesačný plán časového rozlíšenia, dohadnej položky alebo opakujúceho sa zápisu s presnosťou na centy.",
    success: "Plán vytvorený",
    createdNotice:
      "Plán {{scheduleNumber}} s {{count}} mesačnými splátkami bol vytvorený.",
    submitAction: "Vytvoriť plán",
    detailsSection: "Údaje plánu",
    accountsSection: "Účet MD a účet D",
    previewSection: "Náhľad mesačných splátok",
    previewEmpty:
      "Zadajte kladnú celkovú sumu, počiatočný mesiac (RRRR-MM) a počet splátok (1–120) pre zobrazenie presného rozpisu.",
    previewTotal: "Súčet {{count}} splátok: {{total}}",
    autoPostHint:
      "Voliteľné: predvolene vypnuté. Po zapnutí denná úloha automaticky zaúčtuje splatné mesačné splátky.",
    selectAccount: "Vyberte účet",
    viewSchedules: "Všetky plány",
    runDueAction: "Zaúčtovať splatné",
    readOnlyNotice:
      "Pre účtovníctvo tejto spoločnosti máte iba oprávnenie na čítanie.",
    back: "Späť",
  },
  run: {
    title: "Spustiť splatné splátky časového rozlíšenia",
    titleShort: "Spustiť rozlíšenie",
    description:
      "Skontrolujte alebo zaúčtujte splatné mesačné splátky časového rozlíšenia a opakujúcich sa zápisov.",
    success: "Spracovanie splátok dokončené",
    previewRun: "Náhľad splatných splátok",
    applyRun: "Zaúčtovať splatné splátky",
    openSchedules: "Zobraziť plány",
    empty:
      "Pre zvolený rozhodný mesiac neboli nájdené žiadne splatné čakajúce splátky.",
    back: "Späť",
  },
  kind: {
    PREPAID_EXPENSE: "Náklady budúcich období",
    DEFERRED_REVENUE: "Výnosy budúcich období",
    ACCRUED_EXPENSE: "Výdavky budúcich období",
    ACCRUED_REVENUE: "Príjmy budúcich období",
    ESTIMATED_ITEM: "Dohadná položka",
    RECURRING: "Opakujúci sa zápis",
  },
  scheduleStatus: {
    ACTIVE: "Aktívny",
    COMPLETED: "Dokončený",
    PAUSED: "Pozastavený",
    CANCELLED: "Zrušený",
  },
  installmentStatus: {
    PENDING: "Čakajúca",
    POSTED: "Zaúčtovaná",
    SKIPPED: "Preskočená",
    FAILED: "Zlyhala",
  },
  runOutcome: {
    POSTED: "Zaúčtovaná",
    PREVIEW: "Náhľad",
    SKIPPED: "Preskočená",
    FAILED: "Zlyhala",
  },
  fields: {
    companyId: "Spoločnosť",
    scheduleId: "ID plánu",
    scheduleNumber: "Číslo plánu",
    kind: "Druh plánu",
    name: "Názov plánu",
    description: "Popis",
    evidenceReference: "Evidenčný odkaz",
    debitAccountId: "Účet Má dať",
    creditAccountId: "Účet Dal",
    currency: "Mena",
    totalAmount: "Celková suma",
    startMonth: "Počiatočný mesiac (RRRR-MM)",
    installmentCount: "Počet splátok (mesiace)",
    autoPost: "Automaticky účtovať denným cronom",
    status: "Stav",
    asOfMonth: "Rozhodný mesiac (RRRR-MM)",
    dryRun: "Skúšobný náhľad",
    installmentIndex: "#",
    periodMonth: "Mesiac",
    postingDate: "Dátum zaúčtovania",
    amount: "Suma",
    journalEntryNumber: "Zápis v denníku",
    lastError: "Posledná chyba",
    postedAt: "Zaúčtované",
    total: "Celkom",
    schedules: "Plány",
    installments: "Splátky",
    processedCount: "Spracované",
    postedCount: "Zaúčtované",
    previewCount: "Náhľad",
    skippedCount: "Preskočené",
    failedCount: "Chybné",
    completedScheduleCount: "Dokončené plány",
    items: "Položky behu",
  },
  placeholders: {
    name: "napr. Ročné poistenie kancelárie",
    description: "Mesačné rozpustenie predplateného poistenia",
    evidenceReference: "napr. POL-2026-88 / Zmluva č. 4",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Pre prístup k plánom časového rozlíšenia sa prihláste.",
    },
    validation: {
      title: "Neplatné údaje plánu",
      description:
        "Skontrolujte účty, sumu, počiatočný mesiac a počet splátok.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte oprávnenie na túto akciu v tejto spoločnosti.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Požadovaný plán alebo spoločnosť sa nenašli.",
    },
    conflict: {
      title: "Konflikt zaúčtovania",
      description:
        "Účtovné obdobie pre túto splátku je uzavreté alebo uzamknuté.",
    },
    server: {
      title: "Chyba servera",
      description:
        "Plány časového rozlíšenia sa momentálne nepodarilo spracovať.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description:
        "Pri spracovaní plánov časového rozlíšenia nastala neočakávaná chyba.",
    },
    network: {
      title: "Chyba siete",
      description: "Spojenie bolo prerušené počas spracovania.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "V tomto formulári máte neuložené zmeny.",
    },
    sameAccounts: "Účet Má dať a účet Dal musia byť odlišné.",
    invalidAccounts:
      "Oba účty musia byť aktívne, účtovateľné účty patriace tejto spoločnosti.",
    invalidAmount:
      "Celková suma musí byť kladná (max. 2 desatinné miesta) a najmenej 0,01 na splátku.",
    invalidMonth: "Zadajte platný rok a mesiac vo formáte RRRR-MM.",
    periodClosed:
      "Pre dátum zaúčtovania splátky neexistuje žiadne otvorené účtovné obdobie.",
    scheduleNotFound: "Plán sa pre túto spoločnosť nenašiel.",
  },
};
