import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Informacja podsumowująca VAT-UE",
  description:
    "Sprzedaż firmom w innych krajach UE, jeden wiersz na numer VAT klienta.",
  company: "Firma",
  coverage:
    "Liczą się tylko faktury wystawione tutaj. Sprzedaż zapisaną gdzie indziej dodaj samodzielnie.",
  chooseCompany: "Wybierz firmę, której sprzedaż chcesz sprawdzić.",
  jurisdiction: "Jurysdykcja podatkowa",
  period: "Okres sprawozdawczy",
  periodFormat: "Wpisz miesiąc (2026-10) lub kwartał (2026-Q4).",
  issuer: "Twój numer VAT, jeśli masz kilka",
  loaded: "Informacja VAT-UE jest gotowa",
  back: "Wstecz",
  vatReturn: "Deklaracja VAT",
  dateRange: "Od {{from}} do {{to}}",
  filingVatId: "Sprzedano pod numerem VAT {{vatId}}",
  groups: "Sprzedaż według odbiorców",
  unresolved: "Faktury do sprawdzenia",
  noGroups: "Brak sprzedaży firmom z UE w tym okresie",
  vies: "Numery VAT pochodzą z faktur. Nie sprawdzono ich w rejestrze UE (VIES).",
  originalInvoice: "Faktura pierwotna",
  tags: {
    tax: "Podatki",
    eu: "Sprzedaż wewnątrz UE",
  },
  categories: {
    goods: "Wewnątrzwspólnotowa dostawa towarów",
    services: "Usługi z odwrotnym obciążeniem",
    triangular: "Transakcje trójstronne",
  },
  availability: {
    review: "Po sprawdzeniu dokumentów możesz przygotować słowacki plik XML.",
    unresolved:
      "Najpierw wyjaśnij faktury poniżej, potem można przygotować plik XML.",
    empty: "Nie ma czego zgłaszać za ten okres.",
    roundingReview:
      "Po zsumowaniu lub zaokrągleniu wartość tych transakcji wynosi zero euro. Sprawdź dokumenty przed ręcznym złożeniem informacji.",
    profile:
      "Dla tego kraju masz tu kwoty, które zgłaszasz samodzielnie na stronie urzędu skarbowego. Gotowego pliku nie ma.",
    jurisdiction: "Firma nie ma wskazanej jurysdykcji podatkowej w UE.",
    period: "Brak formularza urzędowego dla tego okresu.",
    frequency:
      "Sprawdź częstotliwość składania informacji i rejestrację VAT w tym okresie.",
    open: "Wybrany okres rozliczeniowy jeszcze trwa.",
    schema: "Urzędowy słowacki schemat XML jest niedostępny.",
  },
  issues: {
    snapshot:
      "Brakuje danych podatkowych zapisanych przy wystawieniu tej faktury.",
    original:
      "Ta korekta nie jest jednoznacznie powiązana z korygowaną fakturą.",
    issuer:
      "Na tej fakturze brakuje Twojego numeru VAT lub jego kraju albo do siebie nie pasują.",
    recipient:
      "Brakuje numeru VAT klienta albo nie pasuje on do sprzedaży w UE.",
    regime:
      "Zastosowane rozliczenie VAT jest sprzeczne z przepisami właściwymi w dniu dostawy.",
    void: "Wystawioną fakturę anulowano. Sprawdź związaną z nią korektę podatkową.",
    notice: "Brakuje dowodu, kiedy odbiorca został powiadomiony o korekcie.",
    amount: "Suma faktury nie zgadza się z pozycjami bez VAT.",
    currency: "Brakuje kursu euro dla tej faktury.",
    advance:
      "Zaksięgowano zaliczkę na usługę. Sprawdź podstawę i daty opodatkowania.",
    taxPoint:
      "Brakuje dokumentów potwierdzających datę powstania obowiązku podatkowego.",
  },
  filing: {
    title: "Przygotuj słowacki plik XML",
    description:
      "Utwórz pierwotną informację SVDPHv20 na podstawie sprawdzonych faktur.",
    reference: "Identyfikator dokumentacji uzgodnieniowej",
    confirm:
      "Potwierdzam uzgodnienie pierwszego zgłoszenia za ten okres i numer VAT.",
    checklist:
      "Sprawdź rejestrację VAT na dzień dostawy, dowody dostawy, powiadomienia o korektach, zaliczki na usługi i częstotliwość składania informacji. Uzgodnij kompletność wraz z transakcjami poza fakturowaniem. Użyj formularza urzędowego przy call-off stock, przemieszczaniu własnych towarów, przedstawicielstwie podatkowym i korektach zgłoszenia.",
    download: "Pobierz XML",
    copy: "Kopiuj XML",
    copied: "Skopiowano XML",
    copyError: "Nie udało się skopiować XML",
    ready: "Zweryfikowany plik XML SVDPHv20",
    evidence: "Dokumentacja zgłoszenia",
    prepare: "Sprawdź i przygotuj XML",
  },
  errors: {
    validation: "Sprawdź okres, numer VAT i dokumentację.",
    unauthorized: "Zaloguj się, aby zobaczyć informację VAT-UE.",
    forbidden: "Nie masz dostępu do tej firmy lub czynności.",
    notFound: "Firma jest niedostępna.",
    conflict: "Dokumentacja się zmieniła. Wczytaj raport ponownie.",
    server: "Nie udało się przygotować informacji VAT-UE.",
    network: "Sprawdź połączenie i spróbuj ponownie.",
    unknown: "Nie udało się obsłużyć żądania.",
    unsaved: "Masz niezapisane zmiany.",
    tooMany: "Wybrano zbyt wiele faktur.",
    review: "Potwierdź uzgodnienie i podaj identyfikator dokumentacji.",
    xml: "XML nie przeszedł kontroli zgodności z urzędowym schematem. Plik nie powstał.",
  },
};
