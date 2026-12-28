import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanse",
    treasury: "skarbiec",
    debt: "kredyty",
    leases: "leasing",
  },
  facilityType: {
    BANK_LOAN: "Kredyt bankowy",
    SHAREHOLDER_LOAN: "Pożyczka wspólnika",
    FINANCE_LEASE: "Leasing finansowy",
    OPERATING_LEASE: "Leasing operacyjny",
  },
  amortizationMethod: {
    ANNUITY: "Równe raty co miesiąc",
    LINEAR_PRINCIPAL: "Stały kapitał, malejące odsetki",
    INTEREST_ONLY: "Tylko odsetki, spłata na końcu",
  },
  dayCountBasis: {
    "30_360": "Każdy miesiąc to 30 dni (30/360)",
    ACT_365: "Rzeczywiste dni, rok 365 (ACT/365)",
    ACT_360: "Rzeczywiste dni, rok 360 (ACT/360)",
  },
  facilityStatus: {
    ACTIVE: "Aktywny",
    PAID_OFF: "Spłacony",
    CANCELLED: "Anulowany",
  },
  instalmentStatus: {
    CANCELLED: "Anulowany",
    SCHEDULED: "Zaplanowana",
    POSTED: "Zaksięgowana",
    SKIPPED: "Pominięta",
  },
  list: {
    title: "Kredyty i leasing",
    titleShort: "Kredyty i leasing",
    description:
      "Ile jeszcze zostało, kiedy następna rata i co jest już zaksięgowane.",
    success: "Załadowano umowy finansowania",
    empty: "Brak kredytów i umów leasingu.",
    createAction: "Nowy kredyt lub leasing",
    postInstalmentAction: "Zaksięguj ratę",
    openJournal: "Otwórz zapis",
    allTypes: "Wszystkie rodzaje",
    allStatuses: "Wszystkie statusy",
    back: "Wstecz",
    pickCompany: "Wybierz firmę, aby zobaczyć jej kredyty i leasing.",
    currencyTotalsTitle: "Pozostało do spłaty",
    currencyTotalsHint: "Każda waluta osobno.",
    facilitiesCount: "{{active}} z {{total}} w toku",
    remainingPrincipal: "Kapitał do spłaty",
    remainingInterest: "Przyszłe odsetki",
    totalScheduledOutflow: "Wszystkie przyszłe płatności",
    nextDueLabel: "Najbliższa rata: #{{number}} dnia {{date}} ({{amount}})",
    noUpcomingInstalment: "Nic do zapłaty",
    progress: "Zaksięgowano {{posted}} z {{total}}",
    instalmentsTitle: "Raty",
    leaseDraftBadge:
      "Roboczy harmonogram księgowy — wymaga weryfikacji polityki przez księgowego",
    leaseSectionTitle:
      "Zobowiązanie leasingowe i aktywo z tytułu prawa do użytkowania ROU (robocze)",
    leaseDraftNotice:
      "Robocze zestawienie MSSF 16 / UoR zobowiązania leasingowego i aktywa ROU. Zweryfikuj klasyfikację i stopę dyskontową z księgowym.",
  },
  create: {
    title: "Nowy kredyt lub leasing",
    titleShort: "Nowy kredyt lub leasing",
    description:
      "Wpisz warunki z umowy. Każdą ratę zobaczysz przed zapisaniem.",
    success: "Zapisano",
    previewSuccess: "Obliczono podgląd harmonogramu",
    createdNotice: "{{facilityNumber}}, liczba rat: {{count}}.",
    previewNotice:
      "Wygenerowano podgląd {{count}} rat. Dane nie zostały zapisane.",
    submitAction: "Zapisz",
    previewAction: "Podgląd harmonogramu",
    detailsSection: "Z Twojej umowy",
    accountsSection: "Domyślne konta księgowe (opcjonalnie)",
    accountsHint: "Konta może wybrać księgowość później, przy pierwszej racie.",
    previewSection: "Twoje raty",
    previewEmpty:
      "Podaj kwotę, datę początku i liczbę miesięcy, aby zobaczyć każdą ratę.",
    previewSummary:
      "Raty: {{count}}. {{principal}} plus {{interest}} odsetek, razem {{total}}",
    selectAccount: "Wybierz konto",
    noAccountSelected: "Wybierz później",
    viewFacilities: "Wszystkie kredyty i leasingi",
    postFirstAction: "Zaksięguj pierwszą ratę",
    readOnlyNotice:
      "Masz uprawnienia tylko do odczytu księgi skarbcowej tej firmy.",
    back: "Wstecz",
    moreSection: "Rata końcowa, waluta i konta",
  },
  postInstalment: {
    title: "Zaksięguj ratę",
    titleShort: "Zaksięguj ratę",
    description: "Księguje kapitał, odsetki i płatność z banku w jednym kroku.",
    success: "Rata zaksięgowana",
    postedNotice:
      "Rata {{number}} z {{facilityNumber}} to zapis {{entryNumber}}.",
    paidOffNotice: "To była ostatnia rata. Wszystko spłacone.",
    submitAction: "Zaksięguj ratę",
    detailsSection: "Która rata i kiedy?",
    accountsSection: "Konta",
    accountsHint: "Konta zapisane przy kredycie są już wpisane.",
    openJournal: "Otwórz zapis księgowy",
    viewFacilities: "Wróć do kredytów i leasingu",
    back: "Wstecz",
    whichLoan: "Kredyt lub leasing",
    chooseLoan: "Wybierz umowę",
    whichInstalment: "Rata",
    chooseInstalment: "Wybierz ratę",
    chooseAccount: "Wybierz konto",
  },
  fields: {
    companyId: "Firma",
    facilityId: "ID umowy",
    facilityNumber: "Numer",
    facilityType: "Rodzaj",
    amortizationMethod: "Jak spłacasz?",
    dayCountBasis: "Dni odsetkowe",
    name: "Nazwa",
    lenderName: "Bank lub firma leasingowa",
    currency: "Waluta",
    principalAmount: "Kwota",
    annualInterestRatePercent: "Oprocentowanie roczne (%)",
    startDate: "Data rozpoczęcia (RRRR-MM-DD)",
    termMonths: "Liczba miesięcy",
    residualValue: "Rata końcowa na koniec",
    liabilityAccountId: "Konto kredytu",
    interestExpenseAccountId: "Konto odsetek",
    cashAccountId: "Zapłacono z",
    status: "Status",
    dryRun: "Tylko podgląd (dry-run)",
    instalmentId: "ID raty",
    instalmentNumber: "#",
    dueDate: "Termin płatności",
    postingDate: "Zapłacono dnia",
    exchangeRate: "Kurs",
    openingBalance: "Przed ratą",
    principalPayment: "Kapitał",
    interestPayment: "Odsetki",
    totalPayment: "Płacisz",
    closingBalance: "Po racie",
    journalEntryId: "ID zapisu",
    journalEntryNumber: "Zapis księgowy",
    postedAt: "Zaksięgowano",
    total: "Razem",
    facilities: "Umowy",
    instalments: "Raty",
    currencyTotals: "Sumy według walut",
    totalPrincipal: "Łączny kapitał",
    totalInterest: "Łączne odsetki",
    totalPayments: "Łączne płatności",
    remainingInstalments: "Pozostałe raty",
    presentValue: "Wartość bieżąca zobowiązania (PV)",
    initialRouAsset: "Początkowa wartość aktywa ROU",
    monthlyRouAmortization: "Miesięczna amortyzacja ROU",
    finalMonthRouAmortization: "Amortyzacja ROU w ostatnim miesiącu",
    totalLeasePayments: "Łączne opłaty leasingowe",
    totalInterestUnwinding: "Łączne koszty odsetek",
    impliedMonthlyPayment: "Kalkulacyjna rata miesięczna",
  },
  placeholders: {
    name: "np. Kredyt obrotowy 2026",
    lenderName: "np. PKO BP / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Wymagane logowanie",
      description:
        "Zaloguj się, aby uzyskać dostęp do harmonogramów kredytów i leasingu.",
    },
    validation: {
      title: "Nieprawidłowe dane umowy",
      description:
        "Sprawdź kapitał, wartość końcową, oprocentowanie, daty, okres oraz konta księgowe.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Nie masz uprawnień do wykonania tej operacji dla tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono żądanej umowy lub raty.",
    },
    conflict: {
      title: "Konflikt księgowania",
      description:
        "Ta rata została już zaksięgowana, anulowana lub przypada w zamkniętym okresie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie można obecnie przetworzyć harmonogramów zadłużenia.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description:
        "Wystąpił nieoczekiwany błąd podczas przetwarzania harmonogramów zadłużenia.",
    },
    network: {
      title: "Błąd sieci",
      description:
        "Przerwano połączenie podczas przetwarzania harmonogramów zadłużenia.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany w tym formularzu.",
    },
    invalidSchedule:
      "Kapitał musi być dodatni (maks. 2 miejsca po przecinku), wartość końcowa nie może go przekraczać, data musi mieć format RRRR-MM-DD, a okres 1–360 miesięcy.",
    invalidAccounts:
      "Wszystkie konta księgowe muszą być aktywne, księgowalne, różne i należeć do tej firmy.",
    missingAccounts:
      "Wymagane są konta zobowiązania, kosztów odsetek (gdy odsetki > 0) oraz banku/rozrachunków.",
    missingInstalmentTarget:
      "Podaj identyfikator raty lub numer raty do zaksięgowania.",
    facilityNotFound: "Nie znaleziono umowy dla tej firmy.",
    facilityCancelled: "Nie można księgować rat anulowanej umowy.",
    instalmentNotFound: "Nie znaleziono raty dla tej umowy.",
    alreadyPosted: "Ta rata została już zaksięgowana w księdze głównej.",
    instalmentNotScheduled: "Zaksięgować można wyłącznie zaplanowane raty.",
    invalidPostingDate:
      "Podaj poprawną datę księgowania w formacie RRRR-MM-DD.",
    periodClosed:
      "Żaden otwarty okres księgowy nie obejmuje wybranej daty księgowania.",
    exchangeRateRequired:
      "Kurs wymiany jest wymagany, gdy waluta umowy różni się od waluty funkcjonalnej firmy.",
    invalidJournalEntry: "Wygenerowane pozycje księgowe nie bilansują się.",
  },
};
