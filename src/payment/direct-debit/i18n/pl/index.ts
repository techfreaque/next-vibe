import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    scheme: {
      core: "CORE (konsumenci i firmy)",
      b2b: "B2B (tylko firmy)",
    },
    mandateStatus: {
      active: "Aktywne",
      revoked: "Odwołane",
      expired: "Wygasłe",
    },
    sequence: {
      first: "Pierwsze obciążenie",
      recurring: "Cykliczne",
    },
    itemStatus: {
      submitted: "Wysłane do banku",
      returned: "Zwrócone",
    },
    mandateAction: {
      save: "Zapisz mandat",
      revoke: "Odwołaj mandat",
    },
    skip: {
      noMandate: "Brak aktywnego mandatu",
      mandateExpired: "Mandat wygasł: nieużywany od 36 miesięcy",
      notEur: "Nie w euro",
      preNotification:
        "Faktura zbyt świeża: klient musi dostać zawiadomienie na czas",
      alreadySubmitted: "Już w poleceniu zapłaty",
      nothingOpen: "Nic do pobrania",
    },
  },
  tags: {
    directDebit: "polecenie zapłaty",
    sepa: "SEPA",
  },
  overview: {
    title: "Polecenie zapłaty",
    titleShort: "Polecenie zapłaty",
    description:
      "Pobieraj otwarte faktury od klientów, którzy podpisali mandat SEPA. Tu tworzysz plik obciążeń i wgrywasz go do banku. Wpłata księguje się, gdy pozycja z wyciągu zostanie dopasowana.",
    success: "Polecenie zapłaty wczytane",
    show: "Pokaż",
    createCollection: "Utwórz plik obciążeń",
    addMandate: "Dodaj mandat",
    settings: "Identyfikator wierzyciela",
    notAvailableTitle: "Polecenie zapłaty niedostępne",
    setupTitle: "Brakuje konfiguracji",
    setupMessage:
      "Zanim utworzysz plik obciążeń, podaj identyfikator wierzyciela SEPA i rachunek firmy (IBAN w ustawieniach płatności).",
    rules:
      "Klient dostaje zawiadomienie {{notice}} dni wcześniej, plik idzie do banku {{lead}} dzień roboczy przed terminem, mandat wygasa po {{months}} miesiącach bez użycia.",
    change: "Zmień",
    revoke: "Odwołaj",
    markReturned: "Oznacz jako zwrot",
    nextTitle: "Faktury do pobrania {{date}}: {{count}}, {{total}}",
    noMandates: "Nie ma jeszcze mandatów",
    openFile: "Otwórz plik",
    enterCreditorId: "Wpisz identyfikator wierzyciela",
    enterIban: "Dodaj konto bankowe",
  },
  mandate: {
    title: "Mandat SEPA",
    titleShort: "Mandat",
    description:
      "Podpisana zgoda klienta na pobieranie pieniędzy z jego rachunku. Zachowaj podpisany formularz: bank może o niego poprosić.",
    success: "Mandat zapisany",
    submit: "Zapisz mandat",
    revokeTitle: "Odwołaj mandat",
    revokeDescription:
      "Na podstawie tego mandatu nic więcej nie zostanie pobrane. Otwarte faktury zostają otwarte.",
    revokeSubmit: "Odwołaj",
    errors: {
      notFound: "Ten mandat nie istnieje.",
      pickMandate: "Wybierz mandat do odwołania.",
      notActive: "Ten mandat nie jest już aktywny.",
      pickCustomer: "Wybierz klienta, który podpisał mandat.",
      customerNotFound: "Ten klient nie istnieje w firmie.",
      badIban:
        "Brak IBAN albo jest błędny. Wpisz go tutaj lub w kontakcie klienta.",
      badBic: "BIC jest nieprawidłowy. Zostaw puste, jeśli go nie znasz.",
      signedInFuture: "Data podpisu nie może być w przyszłości.",
      referenceTaken:
        "Numer mandatu {{reference}} jest już zajęty. Każdy mandat musi mieć własny.",
      alreadyActive:
        "Ten klient ma już aktywny mandat w tym schemacie. Zmień go albo odwołaj.",
    },
    more: "Numer mandatu, właściciel konta i notatka",
  },
  settings: {
    title: "Identyfikator wierzyciela SEPA",
    titleShort: "Identyfikator wierzyciela",
    description:
      "Identyfikator wierzyciela nadany przez bank centralny lub urząd. Trafia do każdego pliku obciążeń.",
    success: "Zapisano",
    submit: "Zapisz",
    ibanFrom: "Pieniądze wpływają na {{iban}} z ustawień płatności.",
    noIban:
      "Brak IBAN firmy. Dodaj go w ustawieniach płatności, potem utworzysz pliki obciążeń.",
    errors: {
      badCreditorId:
        "Ten identyfikator wierzyciela jest nieprawidłowy. Zaczyna się kodem kraju i dwiema cyframi kontrolnymi, na przykład DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "Plik obciążeń",
    titleShort: "Obciążenie",
    description:
      "Bierze wszystkie otwarte faktury klientów z aktywnym mandatem, płatne do daty obciążenia. Najpierw podgląd, potem wyłącz podgląd i utwórz plik.",
    success: "Gotowe",
    submit: "Oblicz",
    download: "Pobierz {{fileName}}",
    copy: "Kopiuj XML",
    copied: "Skopiowano",
    copyFailed: "Nie udało się skopiować",
    created: "Obciążenie {{number}} utworzone",
    previewTitle: "Podgląd: plik jeszcze nie powstał",
    summary: "{{count}} faktur, {{total}}",
    errors: {
      tooEarly:
        "Bank potrzebuje pliku wcześniej. Najbliższa możliwa data obciążenia to {{date}}.",
      noCreditorId: "Najpierw podaj identyfikator wierzyciela SEPA.",
      noCompanyIban:
        "Brak IBAN lub BIC firmy w ustawieniach płatności albo są błędne.",
      nothingToCollect: "W dniu {{date}} nie ma czego pobrać.",
      notFound: "Tego pliku nie ma w firmie.",
    },
    create: "Utwórz plik poleceń zapłaty",
    uploadHint:
      "Faktury: {{count}}, {{total}}. Pobierz plik i wgraj go w bankowości internetowej.",
    nothing: "Tego dnia nie można pobrać żadnej faktury",
    nothingHint:
      "Klient musi mieć aktywny mandat, a termin płatności faktury musi minąć do dnia pobrania.",
    leftOut: "Pominięte: {{count}}",
    intro:
      "Wybierz dzień i faktury. Plik trafia do banku, który pobiera pieniądze z kont klientów.",
  },
  returned: {
    title: "Zwrot polecenia zapłaty",
    titleShort: "Zwrot",
    description:
      "Bank zwrócił obciążenie. Wpisz kod przyczyny z wyciągu: faktura znów jest otwarta, a zamknięty rachunek lub brak mandatu kończy mandat.",
    success: "Zwrot zapisany",
    submit: "Zapisz zwrot",
    done: "Zwrot dla {{invoice}} zapisany",
    mandateRevoked:
      "Mandat został odwołany: poproś klienta o nowe dane bankowe.",
    invoiceOpenAgain: "Faktura może trafić do następnego obciążenia.",
    revokeReason: "Zwrócone przez bank ({{code}})",
    errors: {
      notFound: "Ta pozycja obciążenia nie istnieje.",
      alreadyReturned: "To obciążenie jest już oznaczone jako zwrócone.",
    },
  },
  fields: {
    companyId: "Firma",
    collectionDate: "Data obciążenia",
    collectionDateHint:
      "Dzień pobrania pieniędzy (RRRR-MM-DD). Puste pole oznacza najbliższy możliwy dzień.",
    datePlaceholder: "2026-12-31",
    profile: "Zasady",
    rules: "Zasady",
    creditorId: "Identyfikator wierzyciela",
    creditorIdHint:
      "Kod kraju, cyfry kontrolne, kod działalności i identyfikator krajowy.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Wpływa na",
    mandates: "Mandaty",
    candidates: "Faktury na ten dzień",
    collections: "Pliki obciążeń",
    items: "Pobrane faktury",
    action: "Akcja",
    mandateId: "Mandat",
    mandateIdHint: "Puste pole tworzy nowy mandat.",
    partnerId: "Klient",
    partnerIdHint: "Kontakt, który podpisał mandat.",
    scheme: "Schemat",
    schemeHint:
      "CORE działa dla wszystkich. B2B tylko dla firm, bez prawa do zwrotu.",
    reference: "Numer mandatu",
    referenceHint: "Widnieje na podpisanym formularzu. Puste pole nada numer.",
    signedOn: "Data podpisu",
    signedOnHint:
      "Data z podpisanego formularza (RRRR-MM-DD). Puste pole oznacza dziś.",
    iban: "IBAN",
    ibanHint: "Puste pole bierze IBAN z kontaktu klienta.",
    bic: "BIC",
    debtorName: "Właściciel rachunku",
    debtorNameHint: "Puste pole bierze nazwę klienta.",
    revokeReason: "Powód",
    note: "Notatka",
    mandate: "Mandat",
    excludeInvoices: "Pomiń",
    excludeInvoicesHint: "Numery faktur do pominięcia, oddzielone przecinkami.",
    preview: "Tylko podgląd",
    previewHint: "Pokazuje faktury bez tworzenia pliku.",
    collectionNumber: "Obciążenie",
    total: "Suma",
    itemCount: "Faktury",
    included: "W pliku",
    skipped: "Pominięte",
    fileName: "Plik",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Pozycja obciążenia",
    itemIdHint: "Pobrana faktura, którą bank zwrócił.",
    reasonCode: "Kod przyczyny",
    reasonCodeHint:
      "Cztery znaki z wyciągu bankowego, na przykład AM04 (brak środków) lub MD01 (brak mandatu).",
    reasonCodePlaceholder: "AM04",
    status: "Status",
    invoiceNumber: "Faktura",
    invoiceDate: "Data faktury",
    dueDate: "Termin",
    amount: "Kwota",
    mandateRevoked: "Mandat odwołany",
    lastCollection: "Ostatnie obciążenie",
    sequence: "Rodzaj obciążenia",
    existingCollectionId: "Wcześniejsze pobranie",
    existingCollectionIdHint:
      "Zwraca zapisany plik tego pobrania zamiast tworzyć nowy.",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Niektóre pola są puste lub błędne.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby kontynuować.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Do poleceń zapłaty potrzebujesz w tej firmie roli księgowego, administratora lub właściciela.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ta firma nie istnieje.",
    },
    server: {
      title: "Coś poszło nie tak",
      description: "Nic nie zapisano. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Stało się coś nieoczekiwanego. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz zmiany, które nie są jeszcze zapisane.",
    },
    conflict: {
      title: "Teraz się nie da",
      description: "Rekord się zmienił. Odśwież i spróbuj ponownie.",
    },
    notAvailable:
      "Polecenie zapłaty SEPA nie jest dostępne dla firm z kraju {{country}}. Wymaga firmy w kraju SEPA i faktur w euro.",
  },
};
