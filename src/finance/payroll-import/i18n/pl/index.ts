import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  statement: {
    exampleFileName: "przyklad-wyplat.csv",
    nameColumn: "Imię i nazwisko (opcjonalnie)",
    personColumn: "Numer pracownika lub imię i nazwisko",
    columnRequired: "Wybierz kolumnę z tą informacją.",
    zeroColumns:
      "Brakuje następujących kwot: {{columns}}. Wstaw zera tylko wtedy, gdy te kwoty rzeczywiście nie występują na liście płac.",
    acceptZeroColumns: "Użyj kolumn i wstaw zera",
    paidRange: "Podaj kwotę od zera do {{amount}}.",
    people: "Koszty według osób",
    employerCost: "Koszt dla Twojej firmy",
    staffPayment: "Do wypłaty pracownikom",
    viewStatement: "Zobacz listę płac",
    savedSummary:
      "Zapisano listę płac za {{month}} z {{employees}} pozycjami. Sprawdź koszty poszczególnych osób i kwoty do zapłaty.",
    otherDetails: "Pozostałe dane",
    unreadableFile: "Nie udało się odczytać pliku. Wybierz go ponownie.",
    viewBank: "Otwórz wszystkie operacje bankowe",
    setupAccounts: "Wybierz, gdzie płace mają trafić w księgach",
    postedNext:
      "Płace są w księgach. Sprawdź w banku, które przelewy już wyszły.",
    reversedNext:
      "Cofnięto wpis w księgach. Sprawdź przelewy, które już wyszły.",
  },
  payments: {
    open: "Do zapłaty",
    paid: "Zapłacono",
    mark: "Oznacz jako zapłacone",
    options: "Opcje płatności",
    partial: "Już zapłacona kwota",
    record: "Zapisz płatność",
    linkBank: "Znajdź przelew",
    recordLinked: "Zapisz powiązaną płatność",
    bankLinked: "Powiązano przelew",
    undo: "Cofnij zapis płatności",
    saved: "Zapisano płatność",
    undone: "Usunięto zapis płatności",
    conflict:
      "Kwota przekracza saldo lub przelew jest już powiązany. Sprawdź rozliczenie i spróbuj ponownie.",
    collective: "Zbiorcze wypłaty",
    collectiveNote:
      "Zbiorcze wypłaty zmniejszają łączne saldo. Przy każdej osobie są widoczne przypisane jej wpłaty.",
    otherRecipients: "Pozostali odbiorcy",
    recognised: "Osoby rozpoznane w pliku",
    payout: "Kwota do wypłaty",
    totalCost: "Łączny koszt dla firmy",
    more: "Więcej",
    paymentId: "Identyfikator płatności",
    recipient: "Odbiorca",
    amountCents: "Kwota w setnych częściach waluty",
    help: "Zapisuj wykonane płatności w rozliczeniu miesięcznym.",
    missingColumns: "W pliku brakuje kolumn: {{columns}}. Wybierz pełny plik.",
    reviewColumns: "Sprawdź brakujące kwoty",
  },
  tags: {
    finance: "finanse",
    payroll: "płace",
    import: "import",
    reconciliation: "uzgadnianie",
  },
  disclaimer:
    "Przed księgowaniem poproś księgowego od płac o sprawdzenie kwot i kont.",
  enums: {
    batchStatus: {
      DRAFT: "Nie zgadza się",
      RECONCILED: "Gotowe do księgowania",
      POSTED: "Zaksięgowane",
      REVERSED: "Księgowanie cofnięte",
    },
    importFormat: {
      CSV_STANDARD: "Plik (CSV)",
      JSON_V1: "Plik (JSON)",
      MANUAL_SUMMARY: "Wpisz ręcznie",
    },
    postAction: {
      POST: "Zaksięguj płace",
      REVERSE: "Cofnij księgowanie",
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
    invalidDate: "Wybierz poprawną datę.",
    invalidReversalDate: "Wybierz dzień wypłaty lub późniejszy.",
    idempotencyConflict:
      "Ten klucz idempotencji został już użyty dla innej paczki płacowej.",
    duplicatePayload: "Ta lista płac już istnieje jako {{batchNumber}}.",
    mappingAccountInvalid:
      "Każde konto płacowe musi być aktywnym kontem księgowalnym tej firmy.",
    mappingAccountTypeMismatch:
      "Konto {{account}} ma zły typ dla tej pozycji płacowej (konta kosztowe dla kosztów płac, konta zobowiązań dla potrąceń i składek).",
    mappingMissing: "Najpierw wybierz konta płacowe.",
    mappingOtherDeductionsMissing:
      "Paczka zawiera inne potrącenia, więc trzeba przypisać konto zobowiązań z tytułu innych potrąceń.",
    alreadyPosted: "Ta lista płac jest już zaksięgowana.",
    alreadyReversed: "Ta paczka płacowa jest już wystornowana.",
    notPosted: "Stornować można tylko zaksięgowane paczki płacowe.",
    unbalancedBatch:
      "Kwoty się nie zgadzają: netto to brutto minus podatek, składki i inne potrącenia.",
    periodClosed: "Miesiąc tej daty jest zamknięty w księgach.",
    exchangeRateMissing:
      "Brak kursu wymiany z {{from}} na {{to}} na dzień wypłaty.",
    postingFailed:
      "Nie udało się utworzyć ani zaksięgować zbilansowanego dowodu płacowego.",
    reversalFailed: "Nie udało się wystornować dowodu płacowego.",
    bankMatchedEntry:
      "Dowód płacowy jest powiązany z pozycją wyciągu bankowego i nie można go wystornować.",
    parse: {
      emptyPayload: "Wybierz plik albo wklej jego zawartość.",
      invalidHeader:
        "Dopasuj do każdego pola płacowego odpowiednią kolumnę. Centrum kosztów możesz pominąć.",
      invalidJson:
        "Dane JSON są uszkodzone lub nie pasują do formatu płacowego JSON v1.",
      invalidRowColumnCount:
        "Wiersz {{line}} ma inną liczbę kolumn niż nagłówek.",
      invalidEmployeeRef: "Wiersz {{line}}: wpisz nazwisko lub numer osoby.",
      invalidAmount:
        "Wiersz {{line}} ma brakującą, ujemną lub błędną kwotę (najwyżej 2 miejsca po przecinku).",
      noLines: "Wpisz co najmniej jedną osobę.",
      tooManyLines:
        "Paczka płacowa może mieć najwyżej 5000 wierszy pracowników.",
      totalTooLarge: "Suma paczki przekracza obsługiwaną kwotę maksymalną.",
    },
  },
  list: {
    title: "Listy płac",
    titleShort: "Płace",
    description: "Wczytaj miesięczną listę płac i zaksięguj ją jednym zapisem.",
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
      totalGross: "Brutto",
      totalEmployerSocial: "Składki społeczne pracodawcy",
      totalEmployerHealth: "Składki zdrowotne pracodawcy",
      totalEmployeeSocial: "Składki społeczne pracownika",
      totalEmployeeHealth: "Składka zdrowotna pracownika",
      totalIncomeTax: "Pobrana zaliczka na podatek",
      totalOtherDeductions: "Inne potrącenia",
      totalNetPayable: "Netto",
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
      configureAccounts: "Konta płacowe",
      importPayroll: "Wczytaj płace",
      disclaimerTitle: "Daj do sprawdzenia",
      profileNotConfiguredTitle: "Brak podpowiedzi kont dla tego kraju",
      profileNotConfiguredMessage:
        "Wybierz konta samodzielnie. Reszta działa tak samo.",
      profileDraftTitle: "Podpowiedziane konta nie są jeszcze sprawdzone",
      profileDraftMessage:
        "Poproś księgowego od płac o potwierdzenie przed księgowaniem.",
      mappingHeading: "Konta płacowe",
      mappingSubtitle: "Używane przy każdym księgowaniu płac.",
      mappingEmptyTitle: "Wybierz raz konta płacowe",
      mappingEmptyMessage:
        "Potem każdą listę płac zaksięgujesz jednym kliknięciem.",
      suggestedLabel: "Propozycja: {{code}}",
      notMapped: "Nie wybrano",
      emptyTitle: "Brak list płac",
      emptyMessage:
        "Prześlij plik z programu płacowego albo przepisz paski wypłat.",
      balancedYes: "Zbilansowana",
      balancedNo: "Niezbilansowana",
      details: "Szczegóły",
      postAction: "Sprawdź i zaksięguj",
      reverseAction: "Cofnij księgowanie",
      discrepancyHeading: "Kwoty się nie zgadzają",
      discrepancyMessage:
        "Różnica {{amount}}. Popraw plik i wczytaj go ponownie.",
      previewHeading: "To zostanie zaksięgowane",
      sideDebit: "Winien",
      sideCredit: "Ma",
      chooseAccounts: "Wybierz konta",
    },
  },
  mapping: {
    title: "Konta płacowe",
    titleShort: "Konta płacowe",
    description: "Wybierz raz konto dla każdej części listy płac.",
    success: {
      title: "Konta zapisane",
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
      submit: "Zapisz",
      savedMessage: "Od teraz każda lista płac trafia na te konta.",
      backToList: "Wszystkie listy płac",
      hint: "Składki pracownika i firmy trafiają na to samo konto.",
    },
  },
  import: {
    manual: {
      person: "Osoba (nazwisko lub numer)",
      costCentre: "Centrum kosztów (opcjonalnie)",
      gross: "Brutto",
      incomeTax: "Podatek dochodowy",
      employeeSocial: "ZUS, pracownik",
      employeeHealth: "Zdrowotne, pracownik",
      otherDeductions: "Inne potrącenia",
      netPayable: "Netto do wypłaty",
      employerSocial: "ZUS, firma",
      employerHealth: "Zdrowotne, firma",
      add: "Dodaj osobę",
      remove: "Usuń osobę {{number}}",
    },
    title: "Wczytaj listę płac",
    titleShort: "Wczytaj płace",
    description:
      "Prześlij plik z programu płacowego albo przepisz kwoty z pasków wypłat. Nic nie jest jeszcze księgowane.",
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
        label: "Jak to wprowadzasz?",
        description: "Prześlij lub wklej plik albo wpisz kwoty ręcznie.",
      },
      payrollPeriod: {
        label: "Miesiąc listy płac",
        description: "Miesiąc, za który jest wypłata.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Dzień wypłaty",
        description:
          "Sprawdź sugerowaną datę. Wpisz dzień, w którym wypłacono lub planujesz wypłacić wynagrodzenie.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Waluta",
        description: "Tylko gdy to nie waluta firmy.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nazwa pliku",
        description: "Aby później łatwo znaleźć plik.",
        placeholder: "place-2026-01.csv",
      },
      rawPayload: {
        label: "Albo wklej tu zawartość",
        description: "Dokładnie tak, jak zapisał program płacowy.",
        placeholder: "Wklej zawartość pliku",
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
      submit: "Sprawdź i zapisz",
      reconciledTitle: "Zapisano. Kwoty się zgadzają.",
      draftTitle: "Zapisano, ale kwoty się nie zgadzają",
      resultSummary:
        "{{batchNumber}} · {{status}} · pracowników: {{employees}} · brutto {{gross}} · netto {{net}}",
      reviewAndPost: "Sprawdź i zaksięguj",
      backToList: "Wszystkie listy płac",
      insertSample: "Wstaw przykład",
      csvHeaderHint:
        "Użyj nazw kolumn z programu płacowego. Nierozpoznane kolumny dopasujesz poniżej.",
      mapColumns: "Dopasuj kolumny listy płac",
      noColumn: "Nie wybrano kolumny",
      sourceColumn: "Kolumna {{index}}: {{header}}",
      useColumns: "Użyj tych kolumn",
      downloadSample: "Pobierz przykładowy plik CSV",
      liveBalanced: "Kwoty się zgadzają",
      liveUnbalanced: "Kwoty się nie zgadzają",
      liveSummary:
        "pracowników: {{employees}} · brutto {{gross}} · netto {{net}} · różnica {{discrepancy}}",
      liveInvalid: "Jeszcze niepełne lub nieczytelne",
      liveInvalidMessage: "Sprawdź wiersz {{line}}.",
      chooseFile: "Wybierz plik",
      otherFile: "Wybierz inny plik",
      dropHint:
        "Wybierz tabelę (.csv) lub plik danych (.json albo .txt) od biura rachunkowego.",
    },
  },
  post: {
    title: "Zaksięguj płace",
    titleShort: "Zaksięguj płace",
    description: "Jeden zapis dla całej listy płac. Można go cofnąć.",
    success: {
      title: "Gotowe",
      description: "Dowód płacowy został zaksięgowany lub wystornowany.",
    },
    fields: {
      batchId: {
        label: "Paczka płacowa",
        description: "Paczka płacowa do zaksięgowania lub storna.",
      },
      action: {
        label: "Co chcesz zrobić?",
        description: "Zaksięguj paczkę w księdze głównej lub ją wystornuj.",
      },
      idempotencyKey: {
        label: "Klucz idempotencji",
        description:
          "Powtórzenie z tym samym kluczem zwraca pierwotny wynik bez podwójnego księgowania.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Data cofnięcia",
        description: "Puste oznacza dzień wypłaty.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Dlaczego?",
        description: "Zapisane przy księgowaniu.",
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
      submitPost: "Zaksięguj teraz",
      submitReverse: "Cofnij księgowanie",
      postedSummary: "{{batchNumber}} · {{status}} · brutto {{gross}}",
      viewList: "Wszystkie listy płac",
      journalHeading: "W księgach",
      glNotice: "Miesiąc dnia wypłaty musi być jeszcze otwarty.",
    },
  },
};
