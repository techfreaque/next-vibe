import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "dziennik",
    accruals: "rozliczenia-miedzyokresowe",
    recurring: "cykliczne",
  },
  cron: {
    name: "Harmonogram rozliczeń międzyokresowych",
    description:
      "Księguje należne miesięczne raty rozliczeń międzyokresowych i zapisów cyklicznych dla aktywnych harmonogramów z włączonym autoksięgowaniem.",
  },
  list: {
    title: "Koszty i przychody rozłożone na miesiące",
    titleShort: "Rozłożone na miesiące",
    description:
      "Na przykład roczne ubezpieczenie, które dotyczy dwunastu miesięcy, albo zapis powtarzany co miesiąc.",
    success: "Załadowano harmonogramy rozliczeń",
    empty: "Nic nie jest jeszcze rozłożone na miesiące.",
    createAction: "Rozłóż kwotę",
    runDueAction: "Zaksięguj należne",
    activeSchedules: "W toku",
    postedInstallments: "Zaksięgowane miesiące",
    pendingInstallments: "Pozostałe miesiące",
    autoPostOn: "Księgowane automatycznie",
    autoPostOff: "Księgujesz samodzielnie",
    progress: "Zaksięgowano {{posted}} z {{total}}",
    installmentsTitle: "Miesiąc po miesiącu",
  },
  get: {
    title: "Kwota rozłożona na miesiące",
    titleShort: "Rozłożona kwota",
    description:
      "Jedna kwota, jej konta i to, co zaksięgowano miesiąc po miesiącu.",
  },
  create: {
    title: "Rozłóż kwotę na miesiące",
    titleShort: "Rozłóż kwotę",
    description:
      "Każdy miesiąc dostaje swoją część w księgach. Zapisanie jeszcze niczego nie księguje.",
    success: "Zapisano",
    createdNotice: "{{scheduleNumber}}, liczba miesięcy: {{count}}.",
    submitAction: "Zapisz",
    detailsSection: "Co chcesz rozłożyć?",
    accountsSection: "Konta księgowane co miesiąc",
    previewSection: "Miesiąc po miesiącu",
    previewEmpty:
      "Podaj kwotę, liczbę miesięcy i pierwszy miesiąc, aby zobaczyć każdą część.",
    previewTotal: "Miesiące: {{count}}, razem {{total}}",
    autoPostHint:
      'Wyłączone: księgujesz miesiące samodzielnie przez "Zaksięguj należne".',
    selectAccount: "Wybierz konto",
    viewSchedules: "Wróć do listy",
    runDueAction: "Zaksięguj należne",
    readOnlyNotice: "Masz tylko dostęp do odczytu ksiąg tej firmy.",
    back: "Wstecz",
  },
  run: {
    title: "Zaksięguj należne miesiące",
    titleShort: "Zaksięguj należne",
    description: "Najpierw obejrzyj zapisy, potem je zaksięguj.",
    success: "Gotowe",
    previewRun: "Najpierw pokaż",
    applyRun: "Zaksięguj teraz",
    openSchedules: "Wróć do listy",
    empty: "Do tego miesiąca nic nie jest należne.",
    back: "Wstecz",
    previewTitle:
      "Jeszcze nie zaksięgowano. Sprawdź listę i naciśnij Zaksięguj teraz.",
    summary: "Zaksięgowano: {{booked}}. Nieudane: {{failed}}.",
  },
  kind: {
    PREPAID_EXPENSE: "Zapłacone z góry (np. ubezpieczenie)",
    DEFERRED_REVENUE: "Otrzymane z góry (np. plan roczny)",
    ACCRUED_EXPENSE: "Koszt, faktura jeszcze przyjdzie",
    ACCRUED_REVENUE: "Przychód, faktura do wystawienia",
    ESTIMATED_ITEM: "Kwota szacowana",
    RECURRING: "Ten sam zapis co miesiąc",
  },
  scheduleStatus: {
    ACTIVE: "Aktywny",
    COMPLETED: "Zakończony",
    PAUSED: "Wstrzymany",
    CANCELLED: "Anulowany",
  },
  installmentStatus: {
    PENDING: "Oczekuje",
    POSTED: "Zaksięgowane",
    SKIPPED: "Pominięta",
    FAILED: "Nieudana",
  },
  runOutcome: {
    POSTED: "Zaksięgowane",
    PREVIEW: "Podgląd",
    SKIPPED: "Pominięta",
    FAILED: "Nieudana",
  },
  fields: {
    companyId: "Firma",
    scheduleId: "ID harmonogramu",
    scheduleNumber: "Numer",
    kind: "Rodzaj",
    name: "Nazwa",
    description: "Opis zapisu",
    evidenceReference: "Numer umowy lub faktury",
    debitAccountId: "Konto Winien",
    creditAccountId: "Konto Ma",
    currency: "Waluta",
    totalAmount: "Kwota całkowita",
    postedAmount: "Zaksięgowano dotąd",
    remainingAmount: "Pozostało do zaksięgowania",
    createdAt: "Utworzono",
    startMonth: "Pierwszy miesiąc",
    installmentCount: "Liczba miesięcy",
    autoPost: "Księguj automatycznie co miesiąc",
    status: "Status",
    asOfMonth: "Do (włącznie)",
    dryRun: "Podgląd próbny",
    installmentIndex: "#",
    periodMonth: "Miesiąc",
    postingDate: "Data księgowania",
    amount: "Kwota",
    journalEntryNumber: "Zapis w dzienniku",
    lastError: "Ostatni błąd",
    postedAt: "Zaksięgowano",
    total: "Łącznie",
    schedules: "Pozycje",
    installments: "Miesiące",
    processedCount: "Przetworzone",
    postedCount: "Zaksięgowane",
    previewCount: "Podgląd",
    skippedCount: "Pominięte",
    failedCount: "Błędy",
    completedScheduleCount: "Zakończone harmonogramy",
    items: "Pozycje przebiegu",
  },
  placeholders: {
    name: "Ubezpieczenie biura 2027",
    description: "Część ubezpieczenia biura",
    evidenceReference: "POL-2027-88",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Wymagane logowanie",
      description:
        "Zaloguj się, aby uzyskać dostęp do harmonogramów rozliczeń.",
    },
    validation: {
      title: "Nieprawidłowe dane harmonogramu",
      description: "Sprawdź konta, kwotę, miesiąc początkowy i liczbę rat.",
    },
    forbidden: {
      title: "Odmowa dostępu",
      description: "Nie masz uprawnień do wykonania tej akcji w tej firmie.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono żądanego harmonogramu ani firmy.",
    },
    conflict: {
      title: "Konflikt księgowania",
      description:
        "Okres księgowy dla tej raty jest zamknięty lub zablokowany.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się teraz przetworzyć harmonogramów rozliczeń.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description:
        "Wystąpił nieoczekiwany błąd podczas przetwarzania harmonogramów.",
    },
    network: {
      title: "Błąd sieci",
      description: "Połączenie zostało przerwane podczas przetwarzania.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany w tym formularzu.",
    },
    sameAccounts: "Konta Winien i Ma muszą być różne.",
    invalidAccounts:
      "Oba konta muszą być aktywnymi, księgowalnymi kontami tej firmy.",
    invalidAmount:
      "Kwota całkowita musi być dodatnia (maks. 2 miejsca po przecinku) i wynosić co najmniej 0,01 na ratę.",
    invalidMonth: "Wybierz miesiąc i rok.",
    periodClosed:
      "Żaden otwarty okres księgowy nie obejmuje daty księgowania tej raty.",
    scheduleNotFound: "Nie znaleziono harmonogramu dla tej firmy.",
  },
};
