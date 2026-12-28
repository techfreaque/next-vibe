import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    nothingHint:
      "Nie ma czego zamykać. Wybierz inny rok albo najpierw wprowadź brakujące zapisy.",
    nothingTitle: "Brak zapisów w tym roku",
    title: "Lista kontrolna zamknięcia roku",
    next: "Następny krok",
    steps: {
      calendar: "Poczekaj na koniec roku obrotowego",
      periods: "Sprawdź okresy tego roku",
      opening: "Przygotuj następny rok",
      ledger: "Sprawdź księgi",
      setup: "Sprawdź ustawienia księgowości",
      posting: "Sprawdź i zaksięguj zamknięcie",
    },
    status: {
      done: "Gotowe",
      todo: "Do zrobienia",
      blocked: "Zablokowane",
      later: "Później",
    },
    actions: {
      periods: "Otwórz okresy",
      journal: "Otwórz dziennik",
      balance: "Otwórz zestawienie obrotów i sald",
      accounts: "Otwórz plan kont",
    },
  },
  title: "Zamknięcie roku",
  description:
    "Uzgodnij rok obrotowy i sprawdź zapisy zamknięcia oraz otwarcia ksiąg.",
  tag: "Zamknięcie ksiąg",
  company: "Firma",
  year: "Rok rozpoczęcia roku obrotowego",
  yearHelp:
    "Podaj rok kalendarzowy, w którym rozpoczął się rok obrotowy firmy.",
  summary: "Uzgodnienie przed zamknięciem",
  range: "Rok obrotowy",
  nextFrom: "Początek następnego roku obrotowego",
  currency: "Waluta funkcjonalna",
  debit: "Winien",
  credit: "Ma",
  difference: "Różnica w zestawieniu obrotów i sald",
  beforeTax: "Wynik przed opodatkowaniem",
  currentTax: "Zaksięgowany bieżący podatek dochodowy",
  result: "Wynik po opodatkowaniu",
  retained: "Konta zysku zatrzymanego i straty z lat ubiegłych",
  accounts: "Salda kont przed zamknięciem",
  account: "Konto",
  opening: "Saldo otwarcia",
  closing: "Saldo przed zamknięciem",
  plan: "Zapisy zamknięcia i otwarcia",
  entry: "Zapis",
  amount: "Kwota",
  blocked: "Wyjaśnij przed księgowaniem",
  token: "Identyfikator podglądu",
  missingAccounts: "Brakujące konto",
  missingAccountsList:
    "W planie kont brakuje: {{codes}}. Dodaj te konta z wzorcowego planu kont kraju albo przywróć je, a potem odśwież podgląd.",
  pendingReview: {
    title: "Czeka na weryfikację księgowego",
    message:
      "Przypisania kont dla tego kraju nie sprawdził jeszcze żaden księgowy. Przed zaksięgowaniem przejrzyj każdy dekret ze swoim księgowym lub doradcą podatkowym. To nie jest zamknięcie roku potwierdzone przez biegłego.",
  },
  receipt: "Rejestr księgowania",
  postedAt: "Zakwalifikowano do ksiąg (UTC)",
  unavailable: "Niedostępne",
  preview: "Sprawdź zamknięcie roku",
  review: "Przejrzyj i potwierdź",
  back: "Wstecz",
  confirmTitle: "Zaksięguj zamknięcie i otwarcie",
  confirmDescription:
    "Zaksięguj sprawdzone zapisy, zablokuj zakończony rok i otwórz następny.",
  evidenceTitle: "Dokumenty księgowego",
  evidenceDescription:
    "Podaj odniesienie do każdej kontroli. Wszystkie wymagane korekty zaksięguj przed potwierdzeniem.",
  assessedTax: "Wyliczony bieżący podatek dochodowy",
  assessedTaxHelp:
    "Podaj wyliczoną kwotę w walucie funkcjonalnej z kropką dziesiętną. Wpisz zero tylko wtedy, gdy wynika z wyliczenia.",
  confirm:
    "Sprawdziłem dokumenty i warunki zamknięcia ksiąg. Zatwierdzam księgowanie oraz blokadę roku.",
  posted: "Zamknięcie roku zaksięgowane",
  postedHelp:
    "Rok jest zablokowany. Salda do przeniesienia zaksięgowano jako salda otwarcia.",
  replayed: "Księgowanie już zapisano",
  stage: {
    nominal: "Zamknięcie kont przychodów i kosztów",
    balance: "Zamknięcie kont bilansowych",
    result: "Przeniesienie wyniku rocznego",
    opening: "Otwarcie następnego roku obrotowego",
  },
  evidence: {
    eligibility: "Forma prawna i warunki zamknięcia",
    reconciliation: "Uzgodnienie ksiąg pomocniczych",
    fx: "Wycena walutowa",
    depreciation: "Amortyzacja i utrata wartości",
    provisions: "Rezerwy i rozliczenia międzyokresowe",
    stocktake: "Inwentaryzacja i potwierdzenia sald",
    tax: "Wyliczenie podatku dochodowego",
  },
  evidenceHelp: {
    eligibility:
      "Wskaż dokumenty potwierdzające wspieraną procedurę ksiąg podwójnych oraz brak ostatecznego lub zmienionego zatwierdzenia albo złożonego sprawozdania.",
    reconciliation:
      "Wskaż uzgodnienie należności, zobowiązań, rachunków bankowych, kasy i pozostałych ksiąg pomocniczych z księgą główną.",
    fx: "Wskaż wycenę na dzień zamknięcia i jej księgowania albo wynik kontroli, który potwierdza brak korekty.",
    depreciation:
      "Wskaż przegląd środków trwałych i zaksięgowaną amortyzację lub odpisy.",
    provisions:
      "Wskaż dokumentację rezerw i rozliczeń międzyokresowych oraz odpowiednie zapisy korygujące.",
    stocktake:
      "Wskaż podpisane arkusze spisowe i potwierdzenia sald wraz z rozliczeniem różnic.",
    tax: "Wskaż wyliczenie podatku bieżącego i przegląd podatku odroczonego wraz z zapisami albo uzasadnieniem kwoty zerowej.",
  },
  blockers: {
    profile:
      "Brakuje zweryfikowanej procedury księgowania dla tego profilu krajowego lub roku.",
    currency:
      "Brakuje waluty funkcjonalnej lub jest ona inna niż waluta profilu.",
    periods:
      "Rok musi obejmować okresy bez przerw, otwarty okres końcowy i dopuszczalne okresy wcześniejsze.",
    priorPeriods:
      "Wcześniejszy okres jest nadal edytowalny. Zamknij go ostatecznie przed przeniesieniem sald.",
    openingPeriod:
      "Na pierwszy dzień kolejnego roku przygotuj dopuszczalny otwarty okres.",
    future: "Zaczekaj do końca roku obrotowego.",
    amended:
      "Jeden z okresów został ponownie otwarty. Wyjaśnij zmianę z księgowym.",
    drafts: "Zaksięguj lub wyjaśnij szkice zapisów z tego roku.",
    openingActivity:
      "Okres otwarcia zawiera już zapisy lub późniejszy rok jest ostateczny. Uzgodnij otwarcie osobno.",
    existingClose:
      "Księga główna zawiera już zapis zamknięcia lub nieoczekiwane obroty na kontach technicznych.",
    empty: "W wybranym zakresie nie ma zaksięgowanych zapisów.",
    valuations:
      "Co najmniej jedna pozycja nie ma spójnej wyceny w walucie funkcjonalnej.",
    integrity:
      "Co najmniej jeden zapis jest niepełny, niebilansujący się lub przypisany do innej firmy albo okresu.",
    unbalanced:
      "Zestawienie obrotów i sald w walucie funkcjonalnej wykazuje różnicę.",
    mapping: "Sprawdź konta zwykłe i ustawowe według profilu krajowego.",
    priorNominal:
      "Wyjaśnij salda otwarcia kont kosztów lub przychodów z poprzednich lat.",
    priorResult:
      "Rozlicz saldo wyniku poprzedniego roku oczekujące na zatwierdzenie.",
    foreignOpening:
      "Otwarte salda walutowe wymagają przeniesienia w obu walutach.",
    precision:
      "Pozycja przekracza dozwoloną precyzję lub limit kwoty w księdze głównej.",
    taxPosting:
      "Przed zamknięciem uzgodnij zaksięgowany podatek bieżący z kontem rozrachunkowym podatku.",
  },
  errors: {
    unauthorized: "Zaloguj się, aby sprawdzić rok obrotowy.",
    validation:
      "Uzupełnij wszystkie odniesienia do dokumentów i potwierdź księgowanie.",
    forbidden:
      "Tę czynność może wykonać aktywny właściciel, administrator lub księgowy firmy.",
    server: "Nie udało się wykonać operacji zamknięcia roku.",
    unknown: "Podczas zamykania roku wystąpił nieoczekiwany błąd.",
    conflict: "Podgląd się zmienił. Odśwież go przed potwierdzeniem.",
    network: "Sprawdź połączenie i spróbuj ponownie.",
    notFound: "Nie znaleziono roku obrotowego.",
    unsaved: "Masz niezapisane zmiany w dokumentacji.",
    blocked:
      "Usuń przeszkody wskazane w podglądzie, zanim zaksięgujesz zamknięcie.",
    taxMismatch:
      "Wyliczony podatek bieżący różni się od zaksięgowanego. Uzgodnij podatek i odśwież podgląd.",
    final: "Ten rok ma już niezmienny zapis księgowania zamknięcia.",
  },
};
