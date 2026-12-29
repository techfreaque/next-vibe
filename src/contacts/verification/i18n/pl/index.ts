import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    compliance: "zgodność",
    contacts: "kontakty",
    verification: "weryfikacja",
  },
  enums: {
    checkKind: {
      vies: "Unijny numer VAT (VIES)",
      vatRegistration: "Status podatnika VAT",
      bankAccount: "Opublikowane konto bankowe",
      legalEntity: "Rejestr firm",
      financialStatements: "Złożone sprawozdania finansowe",
      taxDebtor: "Lista dłużników podatkowych",
      insolvency: "Rejestr niewypłacalności",
    },
    status: {
      verified: "Potwierdzone",
      notRegistered: "Brak w rejestrze",
      warning: "Ostrzeżenie",
      unavailable: "Sprawdzenie niedostępne",
      notConfigured: "Niedostępne dla tego kraju",
      missingIdentifier: "Brak identyfikatora",
    },
    provider: {
      euVies: "UE VIES",
      czAdis: "CZ rejestr podatników VAT (ADIS)",
      czAres: "CZ rejestr firm (ARES)",
      czIsir: "CZ rejestr niewypłacalności (ISIR)",
      skRpo: "SK rejestr osób prawnych (RPO)",
      skRuz: "SK rejestr sprawozdań finansowych (RÚZ)",
      skFsDebtors: "SK lista dłużników podatkowych (administracja skarbowa)",
      none: "Brak źródła",
    },
    notConfiguredReason: {
      country:
        "Dla tego kraju nie podłączyliśmy jeszcze bezpłatnego rejestru publicznego.",
      keyRequired:
        "Rejestr wymaga zarejestrowanego klucza dostępu, którego nie skonfigurowano.",
      noFreeSource:
        "Ten kraj nie ma bezpłatnego rejestru publicznego dla tej weryfikacji.",
    },
  },
  fields: {
    companyId: "Firma",
    partnerId: "Kontakt",
    checkKinds: "Weryfikacje",
    checkKind: "Weryfikacja",
    status: "Wynik",
    provider: "Rejestr",
    subject: "Sprawdzony identyfikator",
    checkedAt: "Sprawdzono",
    sourceDate: "Stan rejestru na",
    partnerName: "Kontakt",
    country: "Kraj",
    results: "Wyniki",
    checked: "Wykonane weryfikacje",
    stored: "Zapisane wyniki",
    vendorsOnly: "Tylko dostawcy",
    olderThanDays: "Sprawdź ponownie wyniki starsze niż (dni)",
    limit: "Kontakty na jedno uruchomienie",
    partnersChecked: "Sprawdzone kontakty",
    partnersRemaining: "Kontakty do sprawdzenia",
    onlyLatest: "Tylko ostatni wynik",
    stale: "Czas na ponowną weryfikację",
    total: "Razem",
    items: "Wyniki weryfikacji",
    warnings: "Ostrzeżenia",
    finding: "Uwagi",
  },
  placeholders: {
    olderThanDays: "30",
    limit: "20",
  },
  details: {
    registryName: "Nazwa w rejestrze",
    registryAddress: "Adres w rejestrze",
    registeredSince: "Wpisany od",
    terminatedOn: "Wykreślony",
    legalForm: "Forma prawna",
    nameMatches: "Nazwa zgodna z kontaktem",
    unreliablePayer: "Nierzetelny podatnik VAT",
    publishedIbans: "Opublikowane konta bankowe",
    partnerIban: "Konto bankowe w kontakcie",
    debtAmount: "Zaległość podatkowa z listy",
    lastStatementPeriodEnd: "Ostatnie sprawozdanie za okres do",
    lastStatementFiledOn: "Złożone",
    statementCount: "Złożone sprawozdania",
    proceedings: "Postępowania upadłościowe",
    activeProceedings: "Otwarte postępowania",
    consultationNumber: "Numer zapytania VIES",
    errorCode: "Odpowiedź rejestru",
    unreadableResponse:
      "Nie udało się odczytać odpowiedzi rejestru. Sprawdź kontakt ponownie.",
    attribution: "Źródło i licencja",
    notConfiguredReason: "Dlaczego weryfikacja nie ruszyła",
    yes: "Tak",
    no: "Nie",
    none: "Brak",
  },
  warnings: {
    unpublishedIban:
      "Konta bankowego tego kontaktu nie ma na opublikowanej liście. Płacąc na nie, możesz odpowiadać za VAT dostawcy.",
    unreliablePayer:
      "Urząd skarbowy prowadzi tego dostawcę jako nierzetelnego podatnika VAT.",
    terminated: "Według rejestru ta firma została zlikwidowana.",
    debtorListed:
      "Ten kontakt jest na opublikowanej liście dłużników podatkowych.",
    activeInsolvency: "Rejestr niewypłacalności pokazuje otwarte postępowanie.",
    noRecentStatement:
      "Przez ostatnie dwa lata nie złożono żadnego sprawozdania finansowego.",
    nameMismatch:
      "Nazwa w rejestrze różni się od nazwy kontaktu. Sprawdź, czy to właściwa firma.",
  },
  check: {
    title: "Sprawdź kontakt w rejestrach publicznych",
    titleShort: "Sprawdź kontakt",
    description:
      "Sprawdza klienta lub dostawcę w bezpłatnych rejestrach publicznych jego kraju: unijny numer VAT, status podatnika VAT, opublikowane konta, rejestr firm, złożone sprawozdania, dłużnicy podatkowi i niewypłacalność. Każdy wynik zapisujemy z datą.",
    success: "Kontakt sprawdzony",
    action: "Uruchom weryfikację",
    empty: "Nie uruchomiono jeszcze żadnej weryfikacji.",
  },
  list: {
    title: "Weryfikacja kontaktów w rejestrach",
    titleShort: "Wyniki weryfikacji",
    description:
      "Ostatnie wyniki z rejestrów publicznych dla Twoich klientów i dostawców, ostrzeżenia na górze.",
    success: "Wyniki wczytane",
    empty: "Żaden kontakt nie był jeszcze sprawdzany",
    emptyHint:
      "Sprawdź klienta lub dostawcę w publicznych rejestrach jego kraju.",
    recheckAction: "Sprawdź dostawców ponownie",
    verifyAction: "Sprawdź kontakt",
  },
  record: {
    title: "Kontakt w rejestrach",
    description: "Ostatnia odpowiedź każdego rejestru publicznego.",
    openContact: "Otwórz kontakt",
    checkAgain: "Sprawdź ponownie",
  },
  recheck: {
    title: "Ponowna weryfikacja dostawców w rejestrach",
    titleShort: "Sprawdź dostawców ponownie",
    description:
      "Ponownie sprawdza kontakty, których ostatni wynik nie istnieje albo jest starszy niż limit. Najlepiej przed każdym przelewem zbiorczym.",
    success: "Ponowna weryfikacja zakończona",
    action: "Sprawdź teraz",
  },
  errors: {
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź pola i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, aby sprawdzać kontakty.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz uprawnień do kontaktów tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono kontaktu.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Dane zmieniły się w międzyczasie. Odśwież i spróbuj ponownie.",
    },
    network: {
      title: "Błąd sieci",
      description: "Serwer jest nieosiągalny. Spróbuj ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Weryfikacja nieoczekiwanie się nie powiodła.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Zapisz lub odrzuć zmiany przed wyjściem.",
    },
    partnerNotFound: "Nie znaleziono kontaktu w tej firmie.",
  },
};
