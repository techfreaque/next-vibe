import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Informacja podsumowująca VAT-UE",
  description:
    "Sprawdź sprzedaż unijną według numeru VAT odbiorcy i rodzaju transakcji.",
  company: "Firma",
  coverage:
    "Raport obejmuje wystawione faktury. Uzgodnij osobno transakcje podlegające zgłoszeniu, które zapisano w innych źródłach.",
  chooseCompany: "Wybierz firmę, której sprzedaż chcesz sprawdzić.",
  jurisdiction: "Jurysdykcja podatkowa",
  period: "Okres sprawozdawczy",
  periodFormat: "Wpisz miesiąc (2026-10) lub kwartał (2026-Q4).",
  issuer: "Numer VAT wystawcy",
  loaded: "Informacja VAT-UE jest gotowa",
  back: "Wstecz",
  vatReturn: "Deklaracja VAT",
  dateRange: "Od {{from}} do {{to}}",
  filingVatId: "Numer VAT wystawcy {{vatId}}",
  groups: "Sprzedaż według odbiorców",
  unresolved: "Faktury do sprawdzenia",
  noGroups: "Brak sklasyfikowanej sprzedaży w tym okresie",
  vies: "Numery VAT pochodzą z wystawionych faktur. Ich status w VIES pozostaje niezweryfikowany.",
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
    unresolved: "Wyjaśnij braki w dokumentacji przed utworzeniem pliku XML.",
    empty: "Brak pozycji do wykazania dla tego numeru VAT i okresu.",
    roundingReview:
      "Po zsumowaniu lub zaokrągleniu wartość tych transakcji wynosi zero euro. Sprawdź dokumenty przed ręcznym złożeniem informacji.",
    profile:
      "Dla tego kraju możesz sprawdzić faktury. Urzędowy eksport XML jest niedostępny.",
    jurisdiction: "Firma nie ma wskazanej jurysdykcji podatkowej w UE.",
    period: "Brak formularza urzędowego dla tego okresu.",
    frequency:
      "Sprawdź częstotliwość składania informacji i rejestrację VAT w tym okresie.",
    open: "Wybrany okres rozliczeniowy jeszcze trwa.",
    schema: "Urzędowy słowacki schemat XML jest niedostępny.",
  },
  issues: {
    snapshot: "Brakuje utrwalonych danych podatkowych wystawionej faktury.",
    original:
      "Brakuje faktury pierwotnej lub powiązania z korektą albo dane są sprzeczne.",
    issuer: "Brak lub niezgodność numeru VAT albo kraju rejestracji wystawcy.",
    recipient:
      "Brak numeru VAT odbiorcy albo numer wykracza poza unijny zakres tej transakcji.",
    regime:
      "Zastosowane rozliczenie VAT jest sprzeczne z przepisami właściwymi w dniu dostawy.",
    void: "Wystawioną fakturę anulowano. Sprawdź związaną z nią korektę podatkową.",
    notice: "Brakuje dowodu, kiedy odbiorca został powiadomiony o korekcie.",
    amount: "Kwota faktury nie zgadza się z sumą pozycji bez VAT.",
    currency: "Brakuje dokumentacji przeliczenia na EUR według przepisów.",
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
