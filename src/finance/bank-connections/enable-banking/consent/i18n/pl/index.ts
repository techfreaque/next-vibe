import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Połącz bank",
  description:
    "Tylko odczyt. Wybierz bank, potwierdź konto księgowe, zatwierdź w banku. Import ruszy, gdy wrócisz.",
  company: "Firma",
  ledgerAccount: "Konto bankowe w księdze",
  bankCountry: "Kraj banku",
  bankName: "Nazwa banku",
  psu: "Typ logowania do banku",
  personal: "Prywatne konto bankowe",
  business: "Firmowe",
  start: "Rozpocznij autoryzację banku",
  ready: "Autoryzacja jest gotowa",
  continueDescription:
    "Przed kontynuowaniem sprawdź wybrany bank i konto księgowe.",
  starting: "Uruchamianie autoryzacji…",
  authorize: "Przejdź do banku",
  unavailable:
    "Nie udało się rozpocząć autoryzacji banku. Spróbuj ponownie za chwilę.",
  bankUnavailable:
    "Ten bank jest niedostępny w wybranym kraju lub dla wybranego typu logowania. Wróć i sprawdź swój wybór.",
  invalidAuthorizationResponse:
    "Enable Banking nie zwrócił prawidłowego linku do autoryzacji. Spróbuj ponownie lub skontaktuj się z administratorem.",
  redirectNotRegistered:
    "Adres powrotu nie jest zarejestrowany w Enable Banking. Poproś administratora o dodanie go w panelu sterowania.",
  applicationAccessDenied:
    "Enable Banking odmówił aplikacji dostępu. Poproś administratora o sprawdzenie jej aktywacji i uprawnień w panelu sterowania.",
  noLinkedAccounts:
    "Enable Banking wymaga powiązanego konta. Połącz swoje konto bankowe z aplikacją w panelu sterowania i spróbuj ponownie.",
  authorizationRequestRejected:
    "Enable Banking odrzucił żądanie autoryzacji. Poproś administratora o sprawdzenie szczegółów żądania w panelu sterowania.",
  forbidden: "Nie masz dostępu do tej firmy i tego konta bankowego.",
  invalidAccount: "Zgoda bankowa jest niedostępna lub wygasła.",
  expiryTitle: "Zgoda bankowa wkrótce wygaśnie",
  bankStep: "1 z 4 · Wybierz bank",
  ledgerStep: "2 z 4 · Wybierz konto księgowe",
  authorizeStep: "3 z 4 · Zezwól na odczyt",
  next: "Wybierz konto księgowe",
  back: "Wróć do wyboru banku",
  createAccount: "Utwórz nowe konto bankowe w księdze",
  noLedger:
    "Ta firma nie ma jeszcze konta bankowego w księdze. Przygotowaliśmy je dla Ciebie.",
  search: "Wyszukaj bank",
  noBanks: "Brak pasujących banków. Zmień nazwę, kraj lub rodzaj dostępu.",
  loading: "Wczytywanie listy banków…",
  unconfigured:
    "Poproś administratora serwera o skonfigurowanie identyfikatora aplikacji Enable Banking i klucza do podpisywania.",
  directoryUnavailable:
    "Lista banków jest chwilowo niedostępna. Spróbuj załadować ją ponownie.",
  retry: "Spróbuj ponownie",
  newLedgerName: "Bank {{bank}}",
  ledgerHint: "Każda transakcja z tego banku trafi na to konto w księdze.",
  ledgerSuggested: "Proponujemy je, bo nazwa pasuje do Twojego banku.",
  ledgerCode: "Numer konta",
  ledgerName: "Nazwa konta",
  creatingLedger: "Tworzymy…",
  createLedgerAction: "Utwórz i użyj",
  cancel: "Anuluj",
  authorizeHint:
    "Bank otworzy się w tej karcie. Po zatwierdzeniu dostępu do odczytu wrócisz tutaj, a import ruszy sam.",
  accountNumber: "Konto {{ordinal}}",
  accountTypes: {
    current: "Rachunek bieżący",
    savings: "Rachunek oszczędnościowy",
    card: "Rachunek karty",
    loan: "Rachunek kredytowy",
  },
};
