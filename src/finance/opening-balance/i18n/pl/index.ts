import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Bilans otwarcia",
  title: "Bilans otwarcia",
  description:
    "Przenieś salda i nierozliczone faktury z dotychczasowego systemu. Jeden zapis otwarcia na dzień startu, rozrachunki od razu gotowe do zapłaty.",
  bank: {
    title: "Wpisz początkowy stan konta bankowego",
    help: "Wpisz środki, które wpłaciłeś na konto swojej firmy. Jeśli przenosisz dotychczasową księgowość, użyj pełnego importu.",
    account: "Konto bankowe",
    funding: "Skąd pochodzą pieniądze?",
    fundingHelp:
      "Wybierz, czy zobowiązałeś się wpłacić te pieniądze przy zakładaniu firmy, czy dołożyłeś je z własnej kieszeni.",
    foundingMoney:
      "Pieniądze zadeklarowane przy zakładaniu firmy ({{account}})",
    additionalMoney: "Dodatkowe pieniądze z własnej kieszeni ({{account}})",
    ownerFunds: "Pieniądze wpłacone z własnej kieszeni ({{account}})",
    chooseFunding: "Wybierz rodzaj wpłaty",
    chooseAccount: "Wybierz konto bankowe",
    amount: "Pieniądze na koncie",
    amountError: "Podaj kwotę większą od zera, na przykład 125,50.",
    date: "Stan na dzień",
    dateError: "Podaj datę, na którą ustalono tę kwotę.",
    save: "Zapisz stan konta",
    saved: "Stan konta zapisany: {{amount}}",
    next: "Wpisz teraz towary, które już masz w magazynie. Potem wystaw pierwszą fakturę.",
    stock: "Wpisz stan magazynu",
    loadError: "Nie udało się wczytać kont bankowych",
    retry: "Spróbuj ponownie",
    unavailable: "Konto bankowe nie jest gotowe",
    unavailableHint:
      "Najpierw skonfiguruj księgowość. Potem wpisz kwotę na koncie.",
    fullImport: "Przenieś dotychczasowe salda i niezapłacone faktury",
  },
  previewTitle: "Sprawdź bilans otwarcia",
  previewDescription:
    "Porównuje zestawienie obrotów i sald oraz rozrachunki z planem kont. Nic nie zostaje zapisane.",
  applyTitle: "Zaksięguj bilans otwarcia",
  applyDescription:
    "Księguje zapis otwarcia i w jednym kroku tworzy nierozliczone faktury sprzedaży i zakupu.",
  reverseTitle: "Wycofaj bilans otwarcia",
  reverseDescription:
    "Stornuje zapis otwarcia i anuluje zaimportowane faktury. Możliwe tylko, dopóki żadna z nich nie ma płatności.",
  company: "Firma",
  goLiveDate: "Dzień startu",
  goLiveHelp:
    "Pierwszy dzień księgowania w tym systemie. Zestawienie obrotów i sald pokazuje salda na koniec dnia poprzedniego.",
  trialBalance: "Zestawienie obrotów i sald",
  trialBalanceHelp:
    "Jeden wiersz na konto: accountCode, debit, credit. CSV rozdzielany przecinkiem, średnikiem lub tabulatorem albo tablica JSON.",
  openItems: "Nierozliczone faktury",
  openItemsHelp:
    "Niezapłacone faktury sprzedaży i zakupu na dzień przed startem. Zostaw puste, jeśli ich nie ma.",
  acceptDifference: "Akceptuj różnicę w uzgodnieniu",
  acceptDifferenceHelp:
    "Zaksięguj, mimo że rozrachunki nie zgadzają się z saldem należności lub zobowiązań.",
  differenceReason: "Powód różnicy",
  confirmed: "Podgląd został sprawdzony",
  confirm: "Zaksięguj bilans otwarcia",
  check: "Sprawdź",
  cancel: "Anuluj",
  file: "Wczytaj plik",
  editor: {
    manual: "Wpisz salda",
    paste: "Wklej lub wgraj plik",
    help: "Dla każdego konta wpisz saldo z dnia poprzedzającego start. Bank, należności i inne aktywa zwykle trafiają po stronie Wn, a kredyty, zobowiązania i kapitał po stronie Ma. Obie kolumny muszą dać tę samą sumę.",
    account: "Konto",
    chooseAccount: "Wybierz konto",
    noAccounts:
      "Nie ma jeszcze kont do księgowania. Najpierw przygotuj plan kont.",
    addRow: "Dodaj konto",
    remove: "Usuń wiersz",
    balanced: "Wn i Ma się zgadzają",
  },
  template: {
    title: "Format pliku",
    help: "Separator dziesiętny . lub , bez separatorów tysięcy. Daty w formacie YYYY-MM-DD. Nazwy kolumn zostaw po angielsku.",
    trialBalance: "Pobierz szablon zestawienia obrotów i sald",
    openItems: "Pobierz szablon rozrachunków",
  },
  preview: {
    label: "Wynik sprawdzenia",
    ready: "Gotowe do zaksięgowania",
    notReady: "Przed zaksięgowaniem popraw poniższe błędy",
    alreadyApplied:
      "Ten sam import jest już zaksięgowany. Ponowne księgowanie zwróci istniejący import.",
    accounts: "Konta",
    items: "Rozrachunki",
    totals: "Sumy",
    debit: "Wn",
    credit: "Ma",
    difference: "Różnica",
    accountCode: "Konto",
    accountName: "Nazwa",
    type: "Rodzaj",
    partner: "Kontrahent",
    partnerMatched: "Przypisano do istniejącego kontaktu",
    partnerNew: "Brak pasującego kontaktu: nazwa zostaje na dokumencie",
    documentNumber: "Numer",
    issueDate: "Data wystawienia",
    dueDate: "Termin płatności",
    openAmount: "Do zapłaty",
    functionalAmount: "W walucie firmy",
    exchangeRate: "Kurs",
    receivable: "Należności",
    payable: "Zobowiązania",
    ledger: "Zestawienie obrotów i sald",
    itemsTotal: "Rozrachunki",
    row: "Wiersz",
    importKey: "Klucz importu",
  },
  itemType: {
    INVOICE: "Faktura sprzedaży",
    BILL: "Faktura zakupu",
  },
  receipt: {
    label: "Bilans otwarcia zaksięgowany",
    help: "Zapis otwarcia jest zaksięgowany. Rozrachunki można opłacać, rozliczać i monitować jak każdy inny dokument.",
    entry: "Zapis otwarcia",
    invoices: "Faktury sprzedaży",
    bills: "Faktury zakupu",
    alreadyApplied: "Już zaksięgowano: to istniejący import.",
  },
  imports: {
    label: "Importy",
    empty: "Ta firma nie ma jeszcze zaksięgowanego bilansu otwarcia.",
    goLive: "Dzień startu",
    entry: "Zapis otwarcia",
    reversal: "Zapis storno",
    documents: "Dokumenty",
    debitTotal: "Suma Wn",
    reason: "Zaakceptowana różnica",
  },
  status: {
    posted: "Zaksięgowano",
    reversed: "Wycofano",
  },
  result: {
    label: "Storno",
    help: "Zapis otwarcia został wystornowany, a zaimportowane dokumenty anulowane. Możesz zaimportować dane ponownie.",
    entry: "Zapis storno",
    voidedInvoices: "Anulowane faktury sprzedaży",
    removedBills: "Anulowane faktury zakupu",
  },
  importId: "Import",
  reverseConfirm: "Wycofaj ten import",
  reverseWarning:
    "Zapis otwarcia zostanie wystornowany, a wszystkie zaimportowane faktury anulowane.",
  issues: {
    amount:
      "Kwota musi być nieujemną liczbą z maksymalnie dwoma miejscami po przecinku.",
    unknownAccount: "W planie kont nie ma konta o tym numerze.",
    notPostable:
      "To konto syntetyczne lub nieaktywne. Księguj na koncie, które przyjmuje zapisy.",
    emptyTrialBalance:
      "Zestawienie obrotów i sald musi zawierać co najmniej dwa konta z saldem.",
    unbalanced: "Suma Wn i suma Ma się nie bilansują.",
    itemType: "Rodzaj musi mieć wartość INVOICE lub BILL.",
    itemFields: "Nazwa kontrahenta i numer dokumentu są wymagane.",
    itemDate:
      "Data wystawienia musi być poprawną datą sprzed dnia startu. Termin płatności musi być poprawny lub pusty.",
    itemCurrency: "Ta waluta nie jest obsługiwana.",
    itemRate:
      "Brak kursu tej waluty na dzień przed startem. Dodaj kolumnę exchangeRate.",
    itemDuplicate: "Ten sam dokument występuje w pliku dwa razy.",
    itemAccount:
      "accountCode nie jest księgowalnym kontem należności (faktury) ani zobowiązań (rachunki).",
    itemAccountRequired:
      "Zestawienie obrotów i sald rozkłada należności lub zobowiązania na kilka kont. Dodaj kolumnę accountCode i podaj konto przy każdej pozycji.",
    itemExists: "Dokument o tym numerze już istnieje w tej firmie.",
    receivableMismatch:
      "Nierozliczone faktury sprzedaży nie zgadzają się z saldem należności w zestawieniu obrotów i sald.",
    payableMismatch:
      "Nierozliczone faktury zakupu nie zgadzają się z saldem zobowiązań w zestawieniu obrotów i sald.",
    reasonRequired: "Akceptując różnicę, podaj jej powód.",
    noReceivableAccount:
      "W planie kont brak konta należności, które przyjmuje zapisy.",
    noPayableAccount:
      "W planie kont brak konta zobowiązań, które przyjmuje zapisy.",
    noOpenPeriod:
      "Na dzień startu nie ma otwartego okresu księgowego. Najpierw go otwórz.",
    alreadyImported:
      "Ta firma ma już zaksięgowany bilans otwarcia. Najpierw wycofaj tamten import.",
  },
  errors: {
    validation: "Sprawdź zaznaczone pola.",
    format:
      "Nie udało się odczytać tabeli. Sprawdź wiersz nagłówka i separatory.",
    forbidden:
      "Bilans otwarcia mogą księgować tylko właściciele, administratorzy i księgowi tej firmy.",
    notFound: "Taki import bilansu otwarcia nie istnieje.",
    conflict: "Bilans otwarcia zmienił się w międzyczasie. Sprawdź ponownie.",
    server: "Nie udało się przetworzyć bilansu otwarcia. Spróbuj ponownie.",
    confirm: "Potwierdź, że podgląd został sprawdzony.",
    notReady:
      "Import zawiera nierozwiązane błędy. Sprawdź ponownie i je popraw.",
    posting:
      "Nie udało się zaksięgować zapisu. Sprawdź konta i okres księgowy.",
    alreadyReversed: "Ten import jest już wycofany.",
    hasPayments:
      "Co najmniej jeden zaimportowany dokument ma płatność lub korektę. Najpierw je wycofaj.",
    unsaved: "Masz niezapisane zmiany.",
  },
};
