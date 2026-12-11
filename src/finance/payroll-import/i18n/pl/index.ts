import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanse",
    payroll: "płace",
    import: "import",
    reconciliation: "uzgadnianie",
  },
  disclaimer:
    "Wersja robocza do weryfikacji: przed zaksięgowaniem niech Twój księgowy płacowy sprawdzi kwoty i przypisanie kont.",
  enums: {
    batchStatus: {
      DRAFT: "Szkic",
      RECONCILED: "Uzgodniona",
      POSTED: "Zaksięgowana",
      REVERSED: "Stornowana",
    },
    importFormat: {
      CSV_STANDARD: "Standardowy CSV",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "Ręczne wiersze zbiorcze",
    },
    postAction: {
      POST: "Zaksięguj listę płac w księdze głównej",
      REVERSE: "Wystornuj zaksięgowaną listę płac",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Koszt wynagrodzeń brutto",
      EMPLOYER_SOCIAL_EXPENSE: "Składki społeczne pracodawcy",
      EMPLOYER_HEALTH_EXPENSE: "Składki zdrowotne pracodawcy",
      NET_WAGES_PAYABLE: "Zobowiązania z tytułu wynagrodzeń netto",
      INCOME_TAX_PAYABLE: "Zobowiązania z tytułu zaliczek na podatek",
      SOCIAL_FUND_PAYABLE: "Zobowiązania wobec ubezpieczeń społecznych",
      HEALTH_FUND_PAYABLE: "Zobowiązania wobec ubezpieczenia zdrowotnego",
      OTHER_DEDUCTIONS_PAYABLE: "Zobowiązania z tytułu innych potrąceń",
    },
  },
  errors: {
    validation: {
      title: "Błędne dane",
      description: "Sprawdź dane importu płac i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, aby zarządzać importem płac.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz uprawnień do importu płac tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono tej paczki płacowej.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "W obecnym statusie tej paczki płacowej nie można przetworzyć.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description:
        "Podczas przetwarzania paczki płacowej wystąpił nieoczekiwany błąd.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Zapisz lub odrzuć zmiany, zanim opuścisz stronę.",
    },
    invalidDate: "Data musi być poprawną datą w formacie RRRR-MM-DD.",
    invalidReversalDate:
      "Data storna musi być poprawną datą (RRRR-MM-DD) w dniu wypłaty lub później.",
    idempotencyConflict:
      "Ten klucz idempotencji został już użyty dla innej paczki płacowej.",
    duplicatePayload:
      "Dokładnie te dane płacowe zaimportowano już jako paczkę {{batchNumber}}.",
    mappingAccountInvalid:
      "Każde konto płacowe musi być aktywnym kontem księgowalnym tej firmy.",
    mappingAccountTypeMismatch:
      "Konto {{account}} ma zły typ dla tej pozycji płacowej (konta kosztowe dla kosztów płac, konta zobowiązań dla potrąceń i składek).",
    mappingMissing:
      "Przed księgowaniem ustaw przypisanie kont płacowych dla tej firmy.",
    mappingOtherDeductionsMissing:
      "Paczka zawiera inne potrącenia, więc trzeba przypisać konto zobowiązań z tytułu innych potrąceń.",
    alreadyPosted: "Ta paczka płacowa jest już zaksięgowana.",
    alreadyReversed: "Ta paczka płacowa jest już wystornowana.",
    notPosted: "Stornować można tylko zaksięgowane paczki płacowe.",
    unbalancedBatch:
      "Paczka płacowa się nie bilansuje. Każdy wiersz i suma paczki muszą spełniać: brutto = netto + podatek + składki pracownika + inne potrącenia.",
    periodClosed:
      "Brak otwartego okresu księgowego dla daty księgowania lub storna.",
    exchangeRateMissing:
      "Brak kursu wymiany z {{from}} na {{to}} na dzień wypłaty.",
    postingFailed:
      "Nie udało się utworzyć ani zaksięgować zbilansowanego dowodu płacowego.",
    reversalFailed: "Nie udało się wystornować dowodu płacowego.",
    bankMatchedEntry:
      "Dowód płacowy jest powiązany z pozycją wyciągu bankowego i nie można go wystornować.",
    parse: {
      emptyPayload: "Dane płacowe są puste.",
      invalidHeader:
        "Nagłówek CSV musi brzmieć: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "Dane JSON są uszkodzone lub nie pasują do formatu płacowego JSON v1.",
      invalidRowColumnCount: "Wiersz {{line}} nie ma dokładnie 10 kolumn.",
      invalidEmployeeRef:
        "Wiersz {{line}} ma pusty lub za długi identyfikator pracownika.",
      invalidAmount:
        "Wiersz {{line}} ma brakującą, ujemną lub błędną kwotę (najwyżej 2 miejsca po przecinku).",
      noLines: "Dane płacowe nie zawierają żadnych wierszy pracowników.",
      tooManyLines:
        "Paczka płacowa może mieć najwyżej 5000 wierszy pracowników.",
      totalTooLarge: "Suma paczki przekracza obsługiwaną kwotę maksymalną.",
    },
  },
  list: {
    title: "Import płac z zewnętrznego programu",
    titleShort: "Import płac",
    description:
      "Importuj listy płac z programu kadrowo-płacowego, uzgadniaj je co do grosza i księguj jednym zbilansowanym dowodem w księdze głównej.",
    success: {
      title: "Wczytano paczki płacowe",
      description: "Wczytano paczki płacowe i przypisanie kont.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, której paczki płacowe chcesz zobaczyć.",
      },
      status: {
        label: "Status",
        description: "Filtruj paczki płacowe według statusu.",
        placeholder: "Wszystkie statusy",
      },
      page: {
        label: "Strona",
        description: "Numer strony listy paczek.",
      },
      pageSize: {
        label: "Liczba na stronie",
        description: "Liczba paczek na stronie.",
      },
    },
    response: {
      totalCount: "Paczek łącznie",
      selectedCompanyId: "ID wybranej firmy",
      selectedCompanyName: "Firma",
      selectedCompanyCurrency: "Waluta firmy",
      profileStatus: "Status profilu kraju",
      profileId: "Profil kraju",
      mappingConfigured: "Przypisanie kont ustawione",
      disclaimer: "Uwaga",
      legKey: "Pozycja dowodu",
      accountCode: "Numer konta",
      accountName: "Nazwa konta",
      suggestedAccountCode: "Proponowane konto",
      batchNumber: "Numer paczki",
      payrollPeriod: "Okres płacowy",
      payDate: "Dzień wypłaty",
      sourceFormat: "Format źródła",
      sourceFileName: "Plik źródłowy",
      sourceSha256: "SHA-256 źródła",
      currency: "Waluta",
      employeeCount: "Pracownicy",
      totalGross: "Wynagrodzenia brutto",
      totalEmployerSocial: "Składki społeczne pracodawcy",
      totalEmployerHealth: "Składki zdrowotne pracodawcy",
      totalEmployeeSocial: "Składki społeczne pracownika",
      totalEmployeeHealth: "Składka zdrowotna pracownika",
      totalIncomeTax: "Pobrana zaliczka na podatek",
      totalOtherDeductions: "Inne potrącenia",
      totalNetPayable: "Wynagrodzenia netto do wypłaty",
      isBalanced: "Zbilansowana",
      discrepancy: "Różnica",
      status: "Status",
      notes: "Notatki",
      createdAt: "Zaimportowano",
      postedAt: "Zaksięgowano",
      reversedAt: "Wystornowano",
      employeeRef: "Identyfikator pracownika",
      side: "Strona",
      amount: "Kwota",
    },
    widget: {
      configureAccounts: "Ustaw konta",
      importPayroll: "Importuj płace",
      allStatuses: "Wszystkie",
      disclaimerTitle: "Wymagana weryfikacja księgowego",
      profileNotConfiguredTitle: "Brak konfiguracji dla tego kraju",
      profileNotConfiguredMessage:
        "Dla kraju tej firmy nie ma jeszcze profilu płacowego. Możesz importować, uzgadniać i księgować płace na kontach przypisanych samodzielnie. Propozycje kont pojawią się po skonfigurowaniu kraju.",
      profileDraftTitle:
        "Profil kraju w wersji roboczej, potrzebna weryfikacja",
      profileDraftMessage:
        "Proponowane konta dla tego kraju to wersja robocza. Przed księgowaniem niech księgowy płacowy potwierdzi przypisanie składek.",
      mappingHeading: "Przypisanie kont płacowych",
      mappingSubtitle: "Konta księgowe dla każdej pozycji dowodu płacowego.",
      mappingEmptyTitle: "Brak przypisania kont",
      mappingEmptyMessage:
        "Przypisz pozycje płacowe do kont księgowych, zanim zaksięgujesz paczkę.",
      suggestedLabel: "Propozycja: {{code}}",
      notMapped: "Nie przypisano",
      batchesHeading: "Paczki płacowe",
      emptyTitle: "Brak paczek płacowych",
      emptyMessage:
        "Zaimportuj CSV, JSON lub wiersze zbiorcze z programu płacowego.",
      employeesCount: "Pracowników: {{count}}",
      payDateLabel: "Wypłata {{date}}",
      balancedYes: "Zbilansowana",
      balancedNo: "Niezbilansowana",
      details: "Szczegóły",
      hideDetails: "Ukryj szczegóły",
      postAction: "Sprawdź i zaksięguj",
      reverseAction: "Wystornuj",
      discrepancyHeading: "Paczka się nie bilansuje",
      discrepancyMessage:
        "Różnica {{amount}}. Popraw dane źródłowe i zaimportuj ponownie. Niezbilansowanej paczki nie da się zaksięgować.",
      previewHeading: "Podgląd dowodu księgowego",
      sideDebit: "Winien",
      sideCredit: "Ma",
      pageInfo: "Strona {{page}} z {{total}}",
      previous: "Wstecz",
      next: "Dalej",
    },
  },
  mapping: {
    title: "Przypisanie kont płacowych",
    titleShort: "Konta płacowe",
    description:
      "Wybierz konta księgowe, na które trafia paczka płacowa po zaksięgowaniu.",
    success: {
      title: "Zapisano przypisanie",
      description: "Przypisanie kont płacowych zostało zapisane.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, której dotyczy przypisanie.",
      },
      expenseAccount: {
        description: "Konto kosztowe tej firmy.",
      },
      liabilityAccount: {
        description: "Konto zobowiązań tej firmy.",
      },
      otherDeductionsAccount: {
        description:
          "Opcjonalne konto zobowiązań, potrzebne tylko, gdy paczki zawierają inne potrącenia.",
      },
    },
    response: {
      saved: "Zapisano",
      mappingId: "ID przypisania",
      updatedAt: "Zaktualizowano",
    },
    widget: {
      back: "Wstecz",
      submit: "Zapisz przypisanie",
      savedMessage:
        "Paczki płacowe tej firmy będą księgowane na zapisanych kontach.",
      backToList: "Wróć do paczek płacowych",
      hint: "Składki pracownika i pracodawcy trafiają na te same konta zobowiązań wobec ubezpieczeń społecznych i zdrowotnych.",
    },
  },
  import: {
    title: "Import listy płac",
    titleShort: "Importuj płace",
    description:
      "Wklej lub wgraj listę płac. Kwoty są przeliczane co do grosza, a każdy wiersz i suma paczki są sprawdzane wzorem płacowym.",
    success: {
      title: "Zaimportowano paczkę płacową",
      description:
        "Paczka płacowa została wczytana, opatrzona sumą kontrolną i zapisana.",
    },
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, do której należy lista płac.",
      },
      sourceFormat: {
        label: "Format",
        description: "Format danych płacowych.",
      },
      payrollPeriod: {
        label: "Okres płacowy",
        description: "Miesiąc listy płac w formacie RRRR-MM.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Dzień wypłaty",
        description: "Data księgowania dowodu w formacie RRRR-MM-DD.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Waluta",
        description: "Trzyliterowy kod waluty ISO. Domyślnie waluta firmy.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nazwa pliku źródłowego",
        description: "Opcjonalna nazwa wyeksportowanego pliku płacowego.",
        placeholder: "place-2026-01.csv",
      },
      rawPayload: {
        label: "Dane płacowe",
        description:
          "Tekst CSV lub JSON dokładnie taki, jak wyeksportował program płacowy.",
        placeholder: "employeeRef,costCentreCode,gross,...",
      },
      manualLines: {
        label: "Ręczne wiersze zbiorcze (JSON)",
        description:
          "Lista wierszy pracowników, wszystkie kwoty w całych groszach.",
      },
      notes: {
        label: "Notatki",
        description: "Opcjonalne notatki wewnętrzne do paczki.",
        placeholder: "Zwykła lista miesięczna",
      },
      idempotencyKey: {
        label: "Klucz idempotencji",
        description:
          "Opcjonalny klucz: ponowne wywołanie zwraca tę samą paczkę zamiast importować ją drugi raz.",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "ID paczki",
      idempotentReplay: "Powtórzone wywołanie",
    },
    widget: {
      back: "Wstecz",
      submit: "Importuj paczkę",
      reconciledTitle: "Paczka uzgodniona",
      draftTitle: "Zapisano jako szkic, znaleziono różnicę",
      resultSummary:
        "{{batchNumber}} · {{status}} · pracowników: {{employees}} · brutto {{gross}} · netto {{net}}",
      reviewAndPost: "Sprawdź i zaksięguj",
      backToList: "Wróć do paczek płacowych",
      insertSample: "Wstaw przykład testowy",
      csvHeaderHint:
        "Nagłówek: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "Dane się bilansują",
      liveUnbalanced: "Dane się nie bilansują",
      liveSummary:
        "pracowników: {{employees}} · brutto {{gross}} · netto {{net}} · różnica {{discrepancy}}",
      liveInvalid: "Nie można odczytać danych",
      liveInvalidMessage: "Sprawdź dane w okolicy wiersza {{line}}.",
    },
  },
  post: {
    title: "Księgowanie listy płac",
    titleShort: "Zaksięguj płace",
    description:
      "Zaksięguj uzgodnioną paczkę płacową jednym zbilansowanym dowodem w księdze głównej albo wystornuj zaksięgowaną paczkę.",
    success: {
      title: "Zaktualizowano dowód płacowy",
      description: "Dowód płacowy został zaksięgowany lub wystornowany.",
    },
    fields: {
      batchId: {
        label: "Paczka płacowa",
        description: "Paczka płacowa do zaksięgowania lub storna.",
      },
      action: {
        label: "Działanie",
        description: "Zaksięguj paczkę w księdze głównej lub ją wystornuj.",
      },
      idempotencyKey: {
        label: "Klucz idempotencji",
        description:
          "Powtórzenie z tym samym kluczem zwraca pierwotny wynik bez podwójnego księgowania.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Data storna",
        description:
          "Domyślnie dzień wypłaty. Musi przypadać w tym dniu lub później i w otwartym okresie.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Powód storna",
        description: "Opcjonalna notatka zapisana przy stornie.",
        placeholder: "Błędna lista płac",
      },
    },
    response: {
      id: "ID paczki",
      journalEntryId: "ID dowodu księgowego",
      reversalJournalEntryId: "ID dowodu storna",
    },
    widget: {
      back: "Wstecz",
      submitPost: "Zaksięguj w księdze głównej",
      submitReverse: "Wystornuj dowód",
      postedSummary: "{{batchNumber}} · {{status}} · brutto {{gross}}",
      viewList: "Wróć do paczek płacowych",
      journalHeading: "Pozycje dowodu księgowego",
      glNotice:
        "Do zaksięgowania potrzebujesz otwartego okresu na dzień wypłaty, zapisanego przypisania kont i paczki zbilansowanej co do grosza.",
    },
  },
};
