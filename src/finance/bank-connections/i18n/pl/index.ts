import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  possibleDuplicateBookings:
    "Operacje mogą pokrywać się z wcześniejszym importem. Przed ponowną próbą sprawdź konto bankowe w księdze. Nie zapisano żadnych operacji.",
  privacyBeforeImport:
    "Ustaw zasady prywatności przed podglądem lub importem operacji.",
  previewResult: "Wynik podglądu",
  importResult: "Wynik importu",
  bookingDay: "Data księgowania {{date}}",
  bookingWindow: "Okres księgowania od {{from}} do {{to}}",
  providerBookings: "Sprawdzone operacje od dostawcy",
  eligibleBookings: "Dopuszczone operacje firmowe",
  savedBookings: "Zaksięgowane",
  previewPrivacyResult:
    "Odrzucone operacje nie spełniały Twoich zasad prywatności. Dopasowanie faktur następuje przy zapisie. Niejednoznaczne dopasowania pozostają otwarte.",
  importPrivacyResult:
    "Odrzucone operacje nie spełniały Twoich zasad prywatności. Niejednoznaczne dopasowania faktur pozostają otwarte.",
  setup: "Skonfiguruj import bankowy",
  setupHint:
    "Zapisz konto księgowe i datę początkową, a następnie ustaw prywatność. Konfiguracja nie odczytuje operacji.",
  privacyAction: "Ustaw prywatność",
  privacyRequired:
    "Zapisz ustawienia prywatności przed pobraniem operacji bankowych.",
  setupSaved: "Ustawienia zapisane. Możesz teraz dodać reguły dla dostawców.",
  supplierTotals: "Sumy dla dopasowanych dostawców w okresie",
  errors: {
    validation: {
      title: "Sprawdź dane",
      description:
        "Wybierz firmę i aktywne księgowe konto bankowe w jej walucie.",
    },
    network: {
      title: "Błąd połączenia",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, aby uzgadniać wyciągi.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w firmie nie pozwala na tę operację.",
    },
    notFound: {
      title: "Pozycja bankowa lub konto niedostępne",
      description: "Sprawdź wybraną firmę i konto bankowe.",
    },
    server: {
      title: "Operacja bankowa nie powiodła się",
      description: "Spróbuj ponownie. Po błędzie dane pozostają bez zmian.",
    },
    unknown: {
      title: "Nieoczekiwany błąd bankowy",
      description: "Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Zmiany nadal znajdują się w formularzu.",
    },
    conflict: {
      title: "Konflikt uzgadniania",
      description: "Odśwież wyciąg i sprawdź wybrany zapis.",
    },
  },
  maintenance: "Obsługa połączeń bankowych",
  maintenanceHint:
    "Usuwa wygasłe dane prywatne, przypomina właścicielom o odnowieniu zgody i odświeża włączone połączenia.",
  completed: "Zaktualizowane połączenia",
  failedFeeds: "Połączenia do sprawdzenia",
  notified: "Wysłane przypomnienia",
  syncEnabled: "Codzienna synchronizacja z bankiem włączona",
  matchedOnly: "Zachowuj tylko transakcje zgodne z regułami dostawców",
  discardedCount: "Odrzucono",
  autoMatched: "Powiązano z fakturami",
  discardHint:
    "Po włączeniu transakcje bez reguły firmowej znikają bez śladu. Zostaw wyłączone: poczekają 30 dni w skrzynce do sprawdzenia.",
  company: "Firma",
  account: "Konto bankowe w księdze",
  start: "Pierwszy dzień księgowania",
  daily: "Pobieraj codziennie",
  connect: "Połącz bank",
  review: "Sprawdź transakcje",
  held: "Czeka na sprawdzenie",
  privateCount: "Prywatne",
  connected:
    "Pierwszy import właśnie się zaczyna. Pobiera do roku zaksięgowanych transakcji, póki bank je jeszcze udostępnia.",
  failed: "Nie udało się połączyć z bankiem. Spróbuj ponownie.",
  consentFailure: {
    attemptUnavailable:
      "Ten link logowania do banku wygasł lub został już użyty. Wybierz Połącz bank, aby zacząć od nowa.",
    denied:
      "Logowanie do banku zostało przerwane lub odrzucone. Wybierz Połącz bank i spróbuj jeszcze raz.",
    noLinkedAccounts:
      "Logowanie do banku się udało, ale nie wróciło żadne konto. Jeśli bank pokazuje listę kont, zaznacz co najmniej jedno. Jeśli jej nie pokazał, administrator musi najpierw połączyć ten bank z aplikacją Enable Banking (Control Panel, Link accounts). Potem połącz ponownie.",
    forbidden:
      "Bank może połączyć tylko administrator firmy. Poproś administratora.",
    ledgerAccountUnavailable:
      "Wybrane konto bankowe w księdze jest nieaktywne albo nie przyjmuje już księgowań. Wybierz aktywne konto i połącz ponownie.",
    bankMismatch:
      "Bank potwierdził inny bank lub inny typ konta niż wybrany. Wybierz dokładnie ten bank oraz Prywatne lub Firmowe i połącz ponownie.",
    consentExpired:
      "Zgoda udzielona przez bank już wygasła. Połącz ponownie, aby uzyskać nową.",
    providerUnavailable:
      "Bank lub Enable Banking nie odpowiedział. Odczekaj kilka minut i połącz ponownie.",
    providerRejected:
      "Enable Banking odrzucił odpowiedź banku. Połącz ponownie. Jeśli dwa razy się nie uda, napisz do wsparcia i podaj godzinę próby.",
    applicationAccessDenied:
      "Enable Banking odmówił dostępu tej aplikacji. Sprawdź status aplikacji i połącz ponownie.",
    invalidSession:
      "Bank przesłał dane konta, których nie umiemy odczytać. Przyczynę zapisaliśmy. Napisz do wsparcia i podaj godzinę próby.",
    unexpected:
      "Nie udało się zapisać połączenia. Przyczynę zapisaliśmy. Spróbuj ponownie za kilka minut.",
  },
  check: "Sprawdź usługę łączenia z bankiem",
  active: "Aplikacja ma dostęp do informacji o rachunkach.",
  inactive: "Dostęp aplikacji do informacji o rachunkach jest nieaktywny.",
  appUnavailable: "Nie można sprawdzić stanu aplikacji.",
  linking:
    "Połącz bank, aby importować jego zaksięgowane transakcje. Firmowe trafiają do ksiąg, nieznane czekają na Twoją decyzję.",
  pick: "Wybierz rachunek, aby zobaczyć podgląd zaksięgowanych transakcji.",
  finishPeriod: "Zakończ ten okres",
  apply: "Wykonaj import",
  previewAction: "Podgląd importu",
  dailyHint:
    "Wybierz datę początkową i sprawdź dopasowania dostawców przed importem.",
  importFile: "Zaimportuj plik",
  title: "Połączone rachunki bankowe",
  description: "Bank sam przesyła tu nowe transakcje.",
  select: "Wybierz połączenie bankowe",
  preview: "Tylko podgląd",
  sync: "Pobierz operacje bankowe",
  connection: "Połączenie bankowe",
  consentUntil: "Zgoda ważna do",
  period: "Okres księgowania",
  imported: "Zaimportowano",
  skipped: "Już zaimportowano",
  unavailable:
    "Połączenie z bankiem jest niedostępne. Sprawdź konfigurację i uprawnienia.",
  consent: "Zgoda wygasła. Odnów ją w banku przed pobraniem operacji.",
  rateLimit: "Bank jest zajęty. Spróbuj ponownie później.",
  invalidResponse:
    "Bank zwrócił niepełny wyciąg. Zachowano poprzednią datę importu.",
  windowTooLarge: "Za dużo operacji w tym okresie. Zaimportuj krótszy wyciąg.",
  empty: "Brak połączonych rachunków",
  noBookings: "Brak księgowań w tym okresie.",
  newBookings: "Nowe operacje",
  through: "Ostatni zaimportowany dzień",
  viewTransactions: "Pokaż zaimportowane transakcje",
  connectedTitle: "Bank połączony",
  failedTitle: "Nie udało się połączyć banku",
  connectAgain: "Połącz ponownie",
  bookedInto: "Księguje na {{account}}",
  notInBooks: "Jeszcze nie w księgach",
  mapHint:
    "Wybierz konto bankowe w księdze, na które ma księgować to konto. Import ruszy zaraz potem.",
  mapAction: "Księguj na to konto",
  importFirst: "Importuj historię",
  importNew: "Importuj nowe transakcje",
  importRunning: "Importujemy transakcje zaksięgowane od {{date}}…",
  importRunningNew: "Importujemy nowe transakcje…",
  importRunningHint: "To potrwa do minuty. Możesz zostać na tej stronie.",
  importFailed: "Import przerwany",
  nextReview:
    "Dalej: oznacz jako firmowe lub prywatne transakcje, których nie rozpoznały reguły ({{count}}).",
  nextMatch:
    "Dalej: dopasuj otwarte transakcje do faktur i rachunków ({{count}}).",
  nextDone:
    "Wszystkie zaimportowane transakcje są dopasowane. Nowe przyjdą z kolejnym importem.",
  reviewAction: "Sprawdź teraz ({{count}})",
  matchAction: "Dopasuj transakcje ({{count}})",
  balances: {
    title: "Kontrola salda bankowego",
    titleShort: "Kontrola salda",
    description:
      "Porównuje saldo podawane przez bank z Twoimi księgami, dzień po dniu. Płatności prywatne liczą się tylko jako suma dzienna.",
    from: "Od",
    to: "Do",
    feeds: "Rachunki bankowe",
    rangeInvalid:
      "Wybierz datę początkową przed końcową, najwyżej 400 dni różnicy.",
    booksInto: "Księguje na {{account}}",
    latest: "Saldo w banku {{amount}} na dzień {{date}}",
    types: {
      CLBD: "Saldo na koniec dnia",
      ITBD: "Zaksięgowane do tej pory tego dnia",
      XPCD: "Zawiera płatności jeszcze oczekujące",
    },
    noBalance:
      "Brak zapisanego salda. Następna synchronizacja z bankiem je pobierze.",
    needTwo:
      "Kontrola ruszy, gdy zapisane będą salda z dwóch różnych dni. Codzienna synchronizacja dodaje jedno dziennie.",
    mismatchSummary:
      "Dni z różnicą: {{count}}. Tego dnia brakuje księgowania albo jest błędne.",
    allMatch: "Każdy dzień się zgadza. Bank i księgi są zgodne.",
    table: "Dzienna kontrola salda dla {{name}}",
    columns: {
      day: "Dzień",
      balance: "Saldo w banku",
      bankChange: "Zmiana w banku",
      ledgerChange: "Zaksięgowane",
      privateSum: "Prywatne",
      notBooked: "Jeszcze niezaksięgowane",
      difference: "Wynik",
    },
    total: "{{from}} do {{to}}",
    compact: "Bank {{bank}} · zaksięgowane {{booked}} · prywatne {{private}}",
    matches: "Zgadza się",
    off: "Różnica {{amount}}",
    formula:
      "Zmiana w banku = zaksięgowane + prywatne + jeszcze niezaksięgowane. Niezaksięgowane to operacje bankowe bez księgowania i płatności czekające na Twoją decyzję.",
    noFeeds: "Brak połączenia z bankiem",
    noFeedsHint:
      "Połącz bank w zakładce Konta bankowe. Kontrola salda zacznie się po pierwszej synchronizacji.",
    openCheck: "Sprawdź salda",
  },
  wallet: {
    title: "Wczytaj portfel krypto",
    description:
      "Twoje transakcje krypto z Revoluta trafią do sprawdzenia. Nic nie zostanie zaksięgowane.",
    from: "Od",
    action: "Wczytaj portfel",
    read: "Wczytane transakcje",
    new: "Nowe",
    known: "Już do sprawdzenia lub rozstrzygnięte",
    unpriced: "Bez wartości w EUR",
    notConfigured: "To połączenie bankowe nie ma ustawionego portfela krypto.",
    checkInput: "Wybierz datę początkową, która nie jest w przyszłości.",
    refused:
      "Revolut odrzucił klucz do portfela. Sprawdź, czy jest aktywny i może odczytywać transakcje.",
    unavailable:
      "Revolut nie zwrócił pełnej listy. Nic nie zapisano. Spróbuj ponownie za kilka minut.",
  },
};
