import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Raport kasowy",
  description: "Gotówka w kasie, z każdą wpłatą i wypłatą.",
  company: "Firma",
  desk: "Krótka nazwa kasy",
  deskHelp:
    "Użyj maksymalnie 24 liter, cyfr lub łączników. Każda kasa ma osobną numerację dla każdej waluty.",
  desks: "Kasy",
  currency: "Waluta kasy",
  account: "Numer konta księgowego",
  cashAccount: "Konto kasy",
  counterAccount: "Zaksięguj na",
  openedOn: "Data otwarcia",
  openingAmount: "Stan początkowy",
  balance: "Stan gotówki",
  balanceAfter: "Saldo po zaksięgowaniu",
  vouchers: "Dowody kasowe",
  voucher: "Dowód kasowy",
  page: "Strona",
  previous: "Poprzednia strona",
  next: "Następna strona",
  number: "Numer dowodu",
  date: "Data",
  recordedAt: "Zarejestrowano (UTC)",
  amount: "Kwota",
  reason: "Za co",
  counterparty: "Od kogo lub komu",
  evidence: "Numer dowodu",
  evidenceHelp:
    "Przy otwarciu podaj numer protokołu przeliczenia gotówki. Dla każdej płatności podaj odrębny numer dowodu.",
  accountant: "Zewnętrzny księgowy zatwierdzający otwarcie",
  acceptedOn: "Data zatwierdzenia",
  acceptance: "Numer dokumentu zatwierdzenia",
  acceptanceTitle: "Zatwierdzenie przez zewnętrznego księgowego",
  relationship: "Umowa lub zamówienie",
  relationshipHelp:
    "Stosuj ten sam identyfikator dla wszystkich wpłat i wypłat z tej samej umowy lub zobowiązania, także w innych kasach i walutach.",
  relationshipTotal: "Uzgodniona pełna kwota (EUR)",
  relationshipTotalHelp:
    "Podaj pełną należność, razem z ratami i kwotami rozliczonymi poza tym raportem.",
  statutoryAmount: "Kwota uwzględniona w limicie (EUR)",
  statutoryRule: "Reguła limitu gotówkowego",
  statutoryRateDate: "Data kursu urzędowego",
  statutoryQuote: "Jednostki waluty kasy za 1 EUR",
  document: "Numer faktury",
  documentHelp:
    "Przy wpłacie podaj numer faktury sprzedaży, a przy wypłacie numer faktury zakupu. Jeśli płatność nie dotyczy faktury, zostaw pole puste.",
  fiscalReceipt: "Identyfikator zewnętrznego paragonu fiskalnego",
  fiscalHelp:
    "Podaj identyfikator już wystawionego paragonu. Wymagany przy wpłacie za fakturę i wpłacie na konto przychodów.",
  journal: "Zapis w dzienniku",
  postedBy: "Zarejestrował",
  record: "Zarejestruj operację kasową",
  recordDescription: "Zapisz gotówkę otrzymaną lub wypłaconą.",
  openHelp:
    "Podaj gotówkę przeliczoną na początku wybranego dnia. Kwota musi się zgadzać z wcześniejszym saldem osobnego konta kasy. Wpisz zero, jeśli kasa jest pusta.",
  confirm:
    "Potwierdzam stan gotówki i zapisanie zgody zewnętrznego księgowego.",
  confirmVoucher:
    "Sprawdziłem dokumenty i pełną kwotę zobowiązania. Płatność i związana z nią transakcja odbyły się na Słowacji. Wymagany paragon fiskalny został już wystawiony.",
  saved: "Operacja kasowa zapisana",
  replayed: "Już zarejestrowano",
  emptyDesks: "Nie ma jeszcze kasy",
  emptyVouchers: "Brak dowodów w tej kasie",
  chooseAccount: "Wybierz konto",
  review: "Sprawdź dowód",
  submit: "Zatwierdź i zaksięguj",
  actions: {
    open: "Otwórz kasę",
    in: "Wpłata",
    out: "Wypłata",
  },
  errors: {
    unauthorized: "Zaloguj się, aby otworzyć raport kasowy.",
    validation: "Sprawdź datę, walutę, kwotę i wymagane dokumenty.",
    forbidden:
      "Dostęp do raportu kasowego mają aktywni właściciele, administratorzy i księgowi tej firmy.",
    server: "Nie udało się wykonać operacji kasowej.",
    unknown: "Raport kasowy zwrócił nieoczekiwany wynik.",
    conflict: "Operacja koliduje z wcześniejszym zapisem.",
    network:
      "Nie udało się połączyć. Spróbuj ponownie z tym samym numerem dokumentu źródłowego.",
    notFound: "Nie znaleziono kasy dla tej firmy i waluty.",
    unsaved: "Ta operacja ma niezapisane zmiany.",
    duplicate:
      "Ten dokument lub kasa zostały już zarejestrowane z innymi danymi.",
    chronology: "Wybierz datę otwarcia, ostatniego dowodu lub późniejszą.",
    period: "Przed zaksięgowaniem otwórz okres obejmujący tę datę.",
    balance: "Po tej wypłacie stan kasy byłby ujemny.",
    account: "Wybierz aktywne konto księgowe odpowiedniego typu dla tej firmy.",
    accountInUse: "To konto jest już przypisane do kasy. Wybierz osobne konto.",
    carry:
      "Stan z przeliczenia musi odpowiadać saldu sprzed otwarcia. Najpierw rozlicz zapisy z dnia otwarcia i późniejsze oraz zapisy w innej walucie.",
    acceptance:
      "Podaj imię i nazwisko zewnętrznego księgowego, datę akceptacji i numer dokumentu.",
    rule: "Brakuje sprawdzonej reguły lub urzędowego kursu dla tej płatności. Księgowanie jest zablokowane.",
    limit:
      "Łączna należność lub suma wpłat i wypłat przekracza limit albo zmieniono zgłoszoną kwotę zobowiązania.",
    document:
      "Sprawdź numer faktury, walutę, pozostałą kwotę i konto rozrachunkowe. W walucie funkcjonalnej można przyjąć część należności lub zapłacić całą fakturę dostawcy.",
    fiscal:
      "Przed zaksięgowaniem wpisz identyfikator wystawionego paragonu fiskalnego.",
    posting: "Nie udało się zaksięgować zapisu. Sprawdź konta, okres i kurs.",
  },
  emptyDesksHint:
    "Policz gotówkę i otwórz kasę z tą kwotą. Potem zapisuj tu każdą płatność.",
  whichDesk: "Kasa",
  payment: "Płatność",
  openingSection: "Kasa",
  moreSection: "Dotyczy faktury",
  wholeAmount: "To cała kwota transakcji, bez rat",
  wholeHint:
    "Limit gotówki obejmuje wszystko, co uzgodniono z tą samą stroną, także zapłacone inaczej.",
};
