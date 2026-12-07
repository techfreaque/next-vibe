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
    title: "Rozliczenia międzyokresowe i zapisy cykliczne",
    titleShort: "Harmonogramy rozliczeń",
    description:
      "Zarządzaj kosztami i przychodami rozliczanymi w czasie, pozycjami szacunkowymi oraz cyklicznymi księgowaniami.",
    success: "Załadowano harmonogramy rozliczeń",
    empty:
      "Dla tej firmy nie utworzono jeszcze żadnych harmonogramów rozliczeń.",
    createAction: "Nowy harmonogram",
    runDueAction: "Zaksięguj należne",
    allKinds: "Wszystkie rodzaje",
    allStatuses: "Wszystkie statusy",
    back: "Wstecz",
    pickCompany: "Wybierz firmę, aby zobaczyć harmonogramy rozliczeń.",
    activeSchedules: "Aktywne harmonogramy",
    postedInstallments: "Zaksięgowane raty",
    pendingInstallments: "Oczekujące raty",
    autoPostOn: "Autoksięgowanie włączone",
    autoPostOff: "Tylko ręczne uruchomienie",
    progress: "{{posted}} / {{total}} zaksięgowanych",
    installmentsTitle: "Raty miesięczne",
    openJournal: "Otwórz dziennik",
  },
  create: {
    title: "Utwórz harmonogram rozliczeń lub zapisów cyklicznych",
    titleShort: "Nowy harmonogram",
    description:
      "Zdefiniuj miesięczny harmonogram rozliczeń międzyokresowych lub zapisów cyklicznych z podziałem co do grosza.",
    success: "Harmonogram utworzony",
    createdNotice:
      "Utworzono harmonogram {{scheduleNumber}} z {{count}} ratami miesięcznymi.",
    submitAction: "Utwórz harmonogram",
    detailsSection: "Szczegóły harmonogramu",
    accountsSection: "Konta Winien i Ma",
    previewSection: "Podgląd rat miesięcznych",
    previewEmpty:
      "Podaj dodatnią kwotę całkowitą, miesiąc początkowy (RRRR-MM) i liczbę rat (1–120), aby zobaczyć podział.",
    previewTotal: "Suma {{count}} rat: {{total}}",
    autoPostHint:
      "Opcjonalne: domyślnie wyłączone. Po włączeniu codzienny cron automatycznie księguje należne raty.",
    selectAccount: "Wybierz konto",
    viewSchedules: "Wszystkie harmonogramy",
    runDueAction: "Zaksięguj należne",
    readOnlyNotice: "Masz tylko dostęp do odczytu ksiąg tej firmy.",
    back: "Wstecz",
  },
  run: {
    title: "Uruchom należne raty rozliczeń",
    titleShort: "Uruchom rozliczenia",
    description:
      "Sprawdź lub zaksięguj należne miesięczne raty rozliczeń międzyokresowych i zapisów cyklicznych.",
    success: "Przebieg rozliczeń zakończony",
    previewRun: "Podgląd należnych rat",
    applyRun: "Zaksięguj należne raty",
    openSchedules: "Zobacz harmonogramy",
    empty:
      "Brak należnych oczekujących rat dla wybranego miesiąca granicznego.",
    back: "Wstecz",
  },
  kind: {
    PREPAID_EXPENSE: "Rozliczenie kosztów czynne",
    DEFERRED_REVENUE: "Przychody przyszłych okresów",
    ACCRUED_EXPENSE: "Rozliczenie kosztów bierne",
    ACCRUED_REVENUE: "Naliczone przychody",
    ESTIMATED_ITEM: "Pozycja szacunkowa",
    RECURRING: "Zapis cykliczny",
  },
  scheduleStatus: {
    ACTIVE: "Aktywny",
    COMPLETED: "Zakończony",
    PAUSED: "Wstrzymany",
    CANCELLED: "Anulowany",
  },
  installmentStatus: {
    PENDING: "Oczekująca",
    POSTED: "Zaksięgowana",
    SKIPPED: "Pominięta",
    FAILED: "Nieudana",
  },
  runOutcome: {
    POSTED: "Zaksięgowana",
    PREVIEW: "Podgląd",
    SKIPPED: "Pominięta",
    FAILED: "Nieudana",
  },
  fields: {
    companyId: "Firma",
    scheduleId: "ID harmonogramu",
    scheduleNumber: "Numer harmonogramu",
    kind: "Rodzaj harmonogramu",
    name: "Nazwa harmonogramu",
    description: "Opis",
    evidenceReference: "Numer dowodu / referencja",
    debitAccountId: "Konto Winien",
    creditAccountId: "Konto Ma",
    currency: "Waluta",
    totalAmount: "Kwota całkowita",
    startMonth: "Miesiąc początkowy (RRRR-MM)",
    installmentCount: "Liczba rat (miesiące)",
    autoPost: "Autoksięgowanie przez codzienny cron",
    status: "Status",
    asOfMonth: "Stan na miesiąc (RRRR-MM)",
    dryRun: "Podgląd próbny",
    installmentIndex: "#",
    periodMonth: "Miesiąc",
    postingDate: "Data księgowania",
    amount: "Kwota",
    journalEntryNumber: "Zapis w dzienniku",
    lastError: "Ostatni błąd",
    postedAt: "Zaksięgowano",
    total: "Łącznie",
    schedules: "Harmonogramy",
    installments: "Raty",
    processedCount: "Przetworzone",
    postedCount: "Zaksięgowane",
    previewCount: "Podgląd",
    skippedCount: "Pominięte",
    failedCount: "Błędy",
    completedScheduleCount: "Zakończone harmonogramy",
    items: "Pozycje przebiegu",
  },
  placeholders: {
    name: "np. Roczne ubezpieczenie biura",
    description: "Miesięczny odpis opłaconego z góry ubezpieczenia",
    evidenceReference: "np. POL-2026-88 / Umowa nr 4",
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
    invalidMonth: "Podaj prawidłowy rok i miesiąc w formacie RRRR-MM.",
    periodClosed:
      "Żaden otwarty okres księgowy nie obejmuje daty księgowania tej raty.",
    scheduleNotFound: "Nie znaleziono harmonogramu dla tej firmy.",
  },
};
