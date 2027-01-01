import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Raport kasowy",
  description: "Gotówka w kasie, z każdą wpłatą i wypłatą.",
  tillDutyTitle: "Dla firm bez kasy elektronicznej",
  tillDuty:
    "Od {{date}} potrzebujesz kasy elektronicznej z certyfikowanym zabezpieczeniem (TSE), jeśli twój roczny obrót przekracza {{turnover}}, a co najmniej {{cash}} z tego przyjmujesz w gotówce. Ten raport kasowy jej nie zastępuje.",
  company: "Firma",
  desk: "Nazwa kasy",
  deskHelp: "Na przykład SKLEP. Nazwa jest na każdym dowodzie kasowym.",
  deskFormat:
    "Tylko litery bez polskich znaków, cyfry i łączniki, najwyżej 24 znaki, bez spacji.",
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
  evidenceHelp: "Numer z dowodu. Każdy dowód można użyć tylko raz.",
  countEvidence: "Dowód przeliczenia",
  accountant: "Sprawdził(a)",
  acceptedOn: "Data sprawdzenia",
  acceptance: "Potwierdzenie, na przykład podpisana kartka",
  acceptanceTitle: "Ktoś inny sprawdził stan gotówki",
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
    "Przelicz gotówkę i wpisz, ile jest w kasie. Jeszcze pusta? Wpisz 0.",
  confirm: "Gotówka została przeliczona i kwota się zgadza.",
  confirmVoucher: "Dowód jest na miejscu, a kwota się zgadza.",
  saved: "Operacja kasowa zapisana",
  opened: "Kasa {{desk}} jest otwarta",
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
    balance: "W kasie jest tylko {{amount}}.",
    account: "Wybierz aktywne konto księgowe odpowiedniego typu dla tej firmy.",
    accountInUse: "To konto jest już przypisane do kasy. Wybierz osobne konto.",
    carry:
      "W księgach do tego dnia jest {{books}} gotówki, a naliczono {{counted}}. Przelicz jeszcze raz albo najpierw zapisz brakujące płatności.",
    carryLater:
      "Na tym koncie kasowym są już zapisy od tego dnia lub w innej walucie. Wybierz późniejszy dzień albo inne konto kasowe.",
    acceptance:
      "Podaj, kto i kiedy sprawdził stan gotówki oraz jakie jest potwierdzenie. Albo zostaw wszystkie trzy pola puste.",
    rule: "Brakuje urzędowego kursu na ten dzień, więc płatności nie można zaksięgować.",
    limit:
      "Jedna transakcja może mieć najwyżej {{amount}} gotówką. Ta płatność przekracza limit albo wcześniej podano inną kwotę całej transakcji.",
    document:
      "Ta płatność nie pasuje do faktury. Wybierz zatwierdzoną fakturę zakupu i zapłać dokładnie otwartą kwotę albo otwartą fakturę sprzedaży i przyjmij najwyżej otwartą kwotę.",
    fiscal:
      "Przed zaksięgowaniem wpisz identyfikator wystawionego paragonu fiskalnego.",
    posting: "Nie udało się zaksięgować zapisu. Sprawdź konta, okres i kurs.",
    wholeAmount: "Podaj pełną kwotę transakcji. Od niej zależy limit gotówki.",
  },
  emptyDesksHint:
    "Policz gotówkę i otwórz kasę z tą kwotą. Potem zapisuj tu każdą płatność.",
  actionQuestion: "Co chcesz zapisać?",
  noCashAccount:
    "Każda kasa potrzebuje własnego konta kasowego w księgach, a wszystkie Twoje są już zajęte.",
  addCashAccount: "Dodaj konto kasowe",
  whichDesk: "Kasa",
  chooseDesk: "Wybierz kasę",
  payment: "Płatność",
  openingSection: "Kasa",
  wholeAmount: "To cała kwota transakcji, bez rat",
  wholeHint:
    "Jedna transakcja może mieć najwyżej {{amount}} gotówką. Części zapłacone inaczej też się liczą.",
  confirmFiscal:
    "Dowód jest na miejscu, a kwota się zgadza. Jeśli wymagany jest paragon eKasa, został już wystawiony.",
  cashLimit: "Limit gotówki na transakcję (EUR)",
  bill: "Faktura zakupu",
  invoice: "Faktura sprzedaży",
};
