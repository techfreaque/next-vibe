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
    title: "Náklady a výnosy rozložené na mesiace",
    titleShort: "Rozložené na mesiace",
    description:
      "Napríklad ročné poistenie, ktoré patrí dvanástim mesiacom, alebo zápis, ktorý sa opakuje každý mesiac.",
    success: "Plány časového rozlíšenia načítané",
    empty: "Zatiaľ nič nie je rozložené na mesiace.",
    createAction: "Rozložiť sumu",
    runDueAction: "Zaúčtovať splatné",
    activeSchedules: "Prebieha",
    postedInstallments: "Zaúčtované mesiace",
    pendingInstallments: "Zostávajúce mesiace",
    autoPostOn: "Účtuje sa automaticky",
    autoPostOff: "Účtujete vy",
    progress: "Zaúčtované {{posted}} z {{total}}",
    installmentsTitle: "Mesiac po mesiaci",
  },
  get: {
    title: "Suma rozložená na mesiace",
    titleShort: "Rozložená suma",
    description: "Jedna suma, jej účty a čo je zaúčtované mesiac po mesiaci.",
  },
  create: {
    title: "Rozložiť sumu na mesiace",
    titleShort: "Rozložiť sumu",
    description:
      "Každý mesiac dostane v účtovníctve svoj podiel. Uložením sa ešte nič nezaúčtuje.",
    success: "Uložené",
    createdNotice: "{{scheduleNumber}}, počet mesiacov: {{count}}.",
    submitAction: "Uložiť",
    detailsSection: "Čo chcete rozložiť?",
    accountsSection: "Účty na každý mesiac",
    previewSection: "Mesiac po mesiaci",
    previewEmpty:
      "Zadajte sumu, počet mesiacov a prvý mesiac a uvidíte každý podiel.",
    previewTotal: "Mesiace: {{count}}, spolu {{total}}",
    autoPostHint: 'Vypnuté: mesiace účtujete sami cez "Zaúčtovať splatné".',
    selectAccount: "Vyberte účet",
    viewSchedules: "Späť na zoznam",
    runDueAction: "Zaúčtovať splatné",
    readOnlyNotice:
      "Pre účtovníctvo tejto spoločnosti máte iba oprávnenie na čítanie.",
    back: "Späť",
  },
  run: {
    title: "Zaúčtovať splatné mesiace",
    titleShort: "Zaúčtovať splatné",
    description: "Najprv si zápisy pozrite, potom ich zaúčtujte.",
    success: "Hotovo",
    previewRun: "Najprv ukázať",
    applyRun: "Zaúčtovať teraz",
    openSchedules: "Späť na zoznam",
    empty: "Do tohto mesiaca nie je nič splatné.",
    back: "Späť",
    previewTitle:
      "Zatiaľ nezaúčtované. Skontrolujte zoznam a stlačte Zaúčtovať teraz.",
    summary: "Zaúčtované: {{booked}}. Neúspešné: {{failed}}.",
  },
  kind: {
    PREPAID_EXPENSE: "Zaplatené vopred (napr. poistenie)",
    DEFERRED_REVENUE: "Prijaté vopred (napr. ročný plán)",
    ACCRUED_EXPENSE: "Náklad, faktúra ešte príde",
    ACCRUED_REVENUE: "Výnos, faktúru ešte vystavíte",
    ESTIMATED_ITEM: "Odhadovaná suma",
    RECURRING: "Každý mesiac rovnaký zápis",
  },
  scheduleStatus: {
    ACTIVE: "Aktívny",
    COMPLETED: "Dokončený",
    PAUSED: "Pozastavený",
    CANCELLED: "Zrušený",
  },
  installmentStatus: {
    PENDING: "Čaká",
    POSTED: "Zaúčtované",
    SKIPPED: "Preskočená",
    FAILED: "Zlyhala",
  },
  runOutcome: {
    POSTED: "Zaúčtované",
    PREVIEW: "Náhľad",
    SKIPPED: "Preskočená",
    FAILED: "Zlyhala",
  },
  fields: {
    companyId: "Spoločnosť",
    scheduleId: "ID plánu",
    scheduleNumber: "Číslo",
    kind: "Druh",
    name: "Názov",
    description: "Text zápisu",
    evidenceReference: "Číslo zmluvy alebo faktúry",
    debitAccountId: "Účet Má dať",
    creditAccountId: "Účet Dal",
    currency: "Mena",
    totalAmount: "Celková suma",
    postedAmount: "Doteraz zaúčtované",
    remainingAmount: "Zostáva zaúčtovať",
    createdAt: "Vytvorené",
    startMonth: "Prvý mesiac",
    installmentCount: "Počet mesiacov",
    autoPost: "Účtovať každý mesiac automaticky",
    status: "Stav",
    asOfMonth: "Do (vrátane)",
    dryRun: "Skúšobný náhľad",
    installmentIndex: "#",
    periodMonth: "Mesiac",
    postingDate: "Dátum zaúčtovania",
    amount: "Suma",
    journalEntryNumber: "Zápis v denníku",
    lastError: "Posledná chyba",
    postedAt: "Zaúčtované",
    total: "Celkom",
    schedules: "Položky",
    installments: "Mesiace",
    processedCount: "Spracované",
    postedCount: "Zaúčtované",
    previewCount: "Náhľad",
    skippedCount: "Preskočené",
    failedCount: "Chybné",
    completedScheduleCount: "Dokončené plány",
    items: "Položky behu",
  },
  placeholders: {
    name: "Poistenie kancelárie 2027",
    description: "Podiel poistenia kancelárie",
    evidenceReference: "POL-2027-88",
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
    invalidMonth: "Vyberte mesiac a rok.",
    periodClosed:
      "Pre dátum zaúčtovania splátky neexistuje žiadne otvorené účtovné obdobie.",
    scheduleNotFound: "Plán sa pre túto spoločnosť nenašiel.",
  },
};
