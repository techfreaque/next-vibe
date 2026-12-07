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
    ANNUITY: "Raty równe (annuitetowe)",
    LINEAR_PRINCIPAL: "Raty malejące (równy kapitał)",
    INTEREST_ONLY: "Tylko odsetki / rata balonowa",
  },
  dayCountBasis: {
    "30_360": "30/360",
    ACT_365: "ACT/365",
    ACT_360: "ACT/360",
  },
  facilityStatus: {
    ACTIVE: "Aktywny",
    PAID_OFF: "Spłacony",
    CANCELLED: "Anulowany",
  },
  instalmentStatus: {
    SCHEDULED: "Zaplanowana",
    POSTED: "Zaksięgowana",
    SKIPPED: "Pominięta",
  },
  list: {
    title: "Kredyty i zobowiązania leasingowe",
    titleShort: "Kredyty i leasing",
    description:
      "Zarządzaj kredytami bankowymi, pożyczkami wspólników oraz harmonogramami leasingu finansowego i operacyjnego z księgowaniem w księdze głównej.",
    success: "Załadowano umowy finansowania",
    empty:
      "Dla tej firmy nie zarejestrowano jeszcze żadnych kredytów ani umów leasingu.",
    createAction: "Nowy kredyt lub leasing",
    postInstalmentAction: "Zaksięguj ratę",
    openJournal: "Otwórz zapis",
    allTypes: "Wszystkie typy",
    allStatuses: "Wszystkie statusy",
    back: "Wstecz",
    pickCompany:
      "Wybierz firmę, aby przejrzeć harmonogramy kredytów i leasingu.",
    currencyTotalsTitle: "Pozostałe salda według waluty",
    currencyTotalsHint:
      "Salda są grupowane ściśle według waluty i nigdy nie są sumowane między różnymi walutami.",
    facilitiesCount: "{{active}} aktywnych / {{total}} łącznie",
    remainingPrincipal: "Pozostały kapitał",
    remainingInterest: "Pozostałe odsetki",
    totalScheduledOutflow: "Planowany wypływ",
    nextDueLabel: "Najbliższa rata: #{{number}} dnia {{date}} ({{amount}})",
    noUpcomingInstalment: "Brak nadchodzących zaplanowanych rat",
    progress: "{{posted}} / {{total}} zaksięgowano",
    instalmentsTitle: "Harmonogram spłat",
    leaseDraftBadge:
      "Roboczy harmonogram księgowy — wymaga weryfikacji polityki przez księgowego",
    leaseSectionTitle:
      "Zobowiązanie leasingowe i aktywo z tytułu prawa do użytkowania ROU (robocze)",
    leaseDraftNotice:
      "Robocze zestawienie MSSF 16 / UoR zobowiązania leasingowego i aktywa ROU. Zweryfikuj klasyfikację i stopę dyskontową z księgowym.",
  },
  create: {
    title: "Utwórz harmonogram kredytu lub leasingu",
    titleShort: "Nowy kredyt / leasing",
    description:
      "Skonfiguruj kredyt lub leasing z dokładnością co do grosza w metodzie rat równych, malejących lub odsetkowych.",
    success: "Umowa utworzona",
    previewSuccess: "Obliczono podgląd harmonogramu",
    createdNotice: "Utworzono umowę {{facilityNumber}} z {{count}} ratami.",
    previewNotice:
      "Wygenerowano podgląd {{count}} rat. Dane nie zostały zapisane.",
    submitAction: "Utwórz umowę",
    previewAction: "Podgląd harmonogramu",
    detailsSection: "Warunki umowy i spłaty",
    accountsSection: "Domyślne konta księgowe (opcjonalnie)",
    accountsHint:
      "Konta można przypisać teraz lub wskazać później podczas księgowania raty.",
    previewSection: "Podgląd harmonogramu co do grosza",
    previewEmpty:
      "Podaj dodatni kapitał, poprawną datę rozpoczęcia (RRRR-MM-DD) oraz okres (1–360 miesięcy).",
    previewSummary:
      "{{count}} rat · Kapitał {{principal}} · Odsetki {{interest}} · Łącznie {{total}}",
    selectAccount: "Wybierz konto",
    noAccountSelected: "Nie przypisano",
    viewFacilities: "Wszystkie kredyty i leasingi",
    postFirstAction: "Zaksięguj ratę #1",
    readOnlyNotice:
      "Masz uprawnienia tylko do odczytu księgi skarbcowej tej firmy.",
    back: "Wstecz",
  },
  postInstalment: {
    title: "Zaksięguj ratę kredytu lub leasingu",
    titleShort: "Zaksięguj ratę",
    description:
      "Atomowo księguje zaplanowaną ratę w księdze głównej (Wn Zobowiązanie + Wn Koszty odsetek / Ma Bank lub Zobowiązania).",
    success: "Rata zaksięgowana w księdze głównej",
    postedNotice:
      "Zaksięgowano ratę #{{number}} umowy {{facilityNumber}} jako zapis {{entryNumber}}.",
    paidOffNotice:
      "Wszystkie raty zostały zaksięgowane — status umowy zmieniono na Spłacony.",
    submitAction: "Zaksięguj w księdze głównej",
    detailsSection: "Rata i data księgowania",
    accountsSection: "Nadpisanie kont księgowych (opcjonalnie)",
    accountsHint:
      "Pozostaw puste, aby użyć kont z umowy. Podaj kurs wymiany, jeśli waluta różni się od waluty funkcjonalnej.",
    openJournal: "Otwórz zapis księgowy",
    viewFacilities: "Powrót do kredytów i leasingu",
    back: "Wstecz",
  },
  fields: {
    companyId: "Firma",
    facilityId: "ID umowy",
    facilityNumber: "Numer umowy",
    facilityType: "Typ umowy",
    amortizationMethod: "Metoda spłaty",
    dayCountBasis: "Baza naliczania dni",
    name: "Nazwa umowy",
    lenderName: "Kredytodawca / finansujący",
    currency: "Waluta",
    principalAmount: "Kwota kapitału",
    annualInterestRatePercent: "Roczne oprocentowanie (%)",
    startDate: "Data rozpoczęcia (RRRR-MM-DD)",
    termMonths: "Okres (miesiące)",
    residualValue: "Wartość wykupu / końcowa",
    liabilityAccountId: "Konto zobowiązania głównego",
    interestExpenseAccountId: "Konto kosztów odsetkowych",
    cashAccountId: "Konto bankowe / rozrachunkowe",
    status: "Status",
    dryRun: "Tylko podgląd (dry-run)",
    instalmentId: "ID raty",
    instalmentNumber: "#",
    dueDate: "Termin płatności",
    postingDate: "Data księgowania",
    exchangeRate: "Kurs wymiany (do waluty funkcjonalnej)",
    openingBalance: "Saldo początkowe",
    principalPayment: "Kapitał",
    interestPayment: "Odsetki",
    totalPayment: "Rata łączna",
    closingBalance: "Saldo końcowe",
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
