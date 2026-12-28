import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Wróć",
  save: "Zapisz",
  fields: {
    company: "Firma",
    year: "Rok kalendarzowy",
    month: "Miesiąc",
    monthHelp: "Zostaw puste pole, aby zobaczyć cały rok kalendarzowy.",
    page: "Strona",
    id: "Identyfikator wpisu",
    cashDate: "Data otrzymania lub zapłaty",
    classification: "Klasyfikacja",
    amount: "Kwota",
    amountHelp:
      "Podaj kwotę dodatnią z maksymalnie czterema miejscami po przecinku. Użyj kropki dziesiętnej.",
    currency: "Kod waluty",
    reference: "Numer lub opis dowodu",
    referenceHelp:
      "Podaj numer paragonu, płatności bankowej lub dokumentu. Każda płatność lub pozycja rozliczenia wymaga osobnego oznaczenia.",
    from: "Od",
    until: "Przed",
    method: "Metoda ewidencji",
    wholeYear: "Cały rok",
  },
  methods: {
    actual: "Koszty rzeczywiste",
    flatRate: "Koszty ryczałtowe",
  },
  classes: {
    taxableIncome: "Przychód podlegający opodatkowaniu",
    otherIncome: "Pozostały przychód",
    deductible: "Koszt podlegający odliczeniu",
    nonDeductible: "Koszt niepodlegający odliczeniu",
    paidContribution: "Zapłacone składki podlegające odliczeniu",
  },
  list: {
    title: "Ewidencja podatkowa",
    description:
      "Zapisuj wpływy i wydatki. Sprawdzaj sumy za miesiąc lub rok kalendarzowy.",
    ledger:
      "Wybór dotyczy wpisów dodawanych ręcznie. Faktury, bank i kasa nadal korzystają z obecnej księgi.",
    total: "Znalezione wpisy",
    legalSources: "Oficjalna podstawa prawna",
    sourceLink: "Słowacka ustawa o podatku dochodowym, wersja {{version}}",
    transactions: "Wpływy i wydatki",
    recordCount: "Liczba znalezionych wpisów: {{count}}",
    chooseCompany: "Wybierz firmę, której ewidencję chcesz zobaczyć.",
    empty: "W tym okresie nie ma jeszcze wpisów",
    emptyHint: "Dodaj każdy wpływ i wydatek z datą i numerem dowodu.",
    noMethod: "Wybierz metodę ewidencji na ten rok.",
    summary: "Sumy według waluty",
    income: "Wszystkie otrzymane przychody",
    taxableIncome: "Otrzymane przychody podlegające opodatkowaniu",
    flatRateConditional:
      "Profil Słowacji obsługuje koszty ryczałtowe za 2026 r. dla uprawnionych osób fizycznych.",
    flatRateUnverified:
      "Brakuje zweryfikowanych zasad ryczałtu dla kraju tej firmy i wybranego roku. Koszty rzeczywiste możesz wprowadzać ręcznie.",
    estimate: "Roczny szacunek kosztów ryczałtowych",
    estimateScope:
      "Szacunek obejmuje wpisane tutaj płatności i opiera się na Twoim potwierdzeniu uprawnień. Do zeznania użyj pełnej dokumentacji.",
    estimateBlocked:
      "Nie można obliczyć szacunku. Sprawdź profil kraju i ustal, czy kwalifikujące się wpływy lub składki wymagają zweryfikowanego przeliczenia na EUR.",
    annualOnly: "Wyczyść pole miesiąca, aby zobaczyć szacunek roczny.",
    allowance: "Kwota kosztów ryczałtowych",
    deduction: "Przewidywana łączna kwota odliczenia",
  },
  method: {
    title: "Wybierz metodę ewidencji",
    description:
      "Ustal metodę raz na wybrany rok kalendarzowy. Tutaj zapiszesz wpływy i wydatki.",
    confirmEligibility: "Potwierdzam spełnienie warunków za cały wybrany rok",
    eligibilityDetails:
      "Potwierdź, że jako osoba fizyczna osiągasz przychody określone w § 6 ust. 1 lub 2 w zwykłym roku podatkowym pokrywającym się z kalendarzowym, masz status podatnika VAT najwyżej przez część roku i rozliczysz te przychody metodą ryczałtową.",
    eligibilityReference: "Dowód spełnienia warunków",
    saved: "Zapisano metodę ewidencji",
  },
  entry: {
    title: "Dodaj wpłatę lub wydatek",
    description:
      "Podaj dzień otrzymania lub wydania pieniędzy oraz dowód płatności.",
    eligibleIncomeHelp:
      "Uwzględnij tylko opodatkowane przychody określone w § 6 ust. 1 lub 2.",
    contributionHelp:
      "Wybierz tę kategorię dla udokumentowanych i zapłaconych obowiązkowych składek społecznych lub zdrowotnych związanych z uprawnioną działalnością i nieuwzględnionych wcześniej w rozliczeniu.",
    saved: "Zapisano płatność",
  },
  errors: {
    invalid: "Sprawdź datę, kwotę i dowód płatności.",
    forbidden:
      "Do tej czynności potrzebujesz aktywnego członkostwa w firmie i odpowiednich uprawnień.",
    methodRequired:
      "Administrator firmy musi wybrać metodę ewidencji dla roku tej płatności.",
    methodConflict: "Dla tego roku zapisano już inną metodę lub inny dowód.",
    server: "Nie udało się przetworzyć ewidencji podatkowej.",
    unsaved: "Zapisz lub odrzuć zmiany przed wyjściem.",
    profile:
      "Metoda ryczałtowa jest niedostępna dla kraju tej firmy i wybranego roku.",
    eligibility: "Potwierdź warunki rozliczenia ryczałtowego i podaj dowód.",
    classification: "Ta kategoria jest niedostępna dla wybranej metody.",
    centPrecision:
      "Dla kwalifikujących się przychodów i składek w EUR podaj maksymalnie dwa miejsca po przecinku.",
  },
};
