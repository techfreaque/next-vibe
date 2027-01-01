import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "podatki",
    vat: "VAT",
    oss: "OSS",
    withholding: "podatek u źródła",
  },
  enums: {
    scheme: {
      union: "Procedura unijna (OSS)",
      nonUnion: "Procedura nieunijna (OSS)",
      import: "Procedura importowa (IOSS)",
    },
    incomeType: {
      dividends: "Dywidendy",
      interest: "Odsetki",
      royalties: "Należności licencyjne",
      services: "Usługi nierezydentów",
      other: "Inne przychody",
    },
    direction: {
      withheld: "My pobraliśmy podatek",
      suffered: "Podatek pobrano od nas",
    },
    basis: {
      statutory: "Stawka ustawowa",
      treaty: "Stawka z umowy o unikaniu podwójnego opodatkowania",
      exempt: "Zwolnienie",
      manual: "Stawka wpisana ręcznie",
    },
    status: {
      open: "Otwarte",
      remitted: "Wpłacone do urzędu skarbowego",
      credited: "Odliczone w naszym zeznaniu",
      cancelled: "Anulowane",
    },
    exclusion: {
      domestic: "Sprzedaż krajowa",
      b2b: "Klient firmowy z NIP UE",
      outsideScheme: "Poza tą procedurą",
      notTaxed: "Bez VAT",
      noCountry: "Brak kraju klienta",
    },
  },
  fields: {
    companyId: "Firma",
    scheme: "Procedura",
    period: "Okres",
    periodHelp:
      "Kwartał, np. 2026-Q3. Procedura importowa: miesiąc, np. 2026-10.",
    country: "Państwo członkowskie",
    rate: "Stawka VAT",
    standardRate: "Tamtejsza stawka podstawowa",
    documents: "Dokumenty",
    net: "Podstawa opodatkowania",
    vat: "VAT",
    rows: "Dostawy",
    corrections: "Korekty poprzednich okresów",
    correctedPeriod: "Koryguje",
    excluded: "Pominięte",
    threshold: "Próg unijny",
    thresholdExceeded: "Powyżej progu 10 000 EUR",
    csv: "Eksport (CSV)",
    legalBasis: "Podstawa prawna",
    totalVat: "VAT do zapłaty",
    direction: "Rodzaj",
    counterparty: "Odbiorca lub płatnik",
    payeeName: "Komu zapłacono lub kto zapłacił",
    counterpartyCountry: "Kraj rezydencji",
    counterpartyCountryHelp:
      "Gdzie druga strona jest rezydentem podatkowym, na przykład US lub CZ.",
    incomeType: "Rodzaj przychodu",
    paymentDate: "Data płatności",
    currency: "Waluta",
    gross: "Kwota brutto",
    treatyRatePercent: "Stawka z umowy (%)",
    treatyRateHelp: "Tylko z ważnym certyfikatem rezydencji odbiorcy.",
    exempt: "Zwolnienie (dyrektywa UE lub decyzja)",
    nonCooperative: "Odbiorca w jurysdykcji niewspółpracującej",
    manualRatePercent: "Pobrana stawka (%)",
    manualRateHelp:
      "Dla podatku pobranego od Ciebie lub gdy Twój kraj nie przewiduje ustawowej stawki dla tego przychodu.",
    certificateRef: "Numer certyfikatu lub decyzji",
    sourceDocumentId: "Faktura zakupowa lub sprzedażowa",
    basis: "Podstawa",
    appliedRate: "Stawka",
    withheld: "Pobrany podatek",
    netPaid: "Wypłacono",
    dueDate: "Termin",
    status: "Status",
    settledOn: "Zapłacono lub odliczono",
    settlementRef: "Numer przelewu lub zeznania",
    correctsRecordId: "Wpis do poprawienia",
    correctsRecordIdHelp: "Błędny wpis, który ten zastępuje.",
    correctionReason: "Co było nie tak?",
    correctionReasonHelp:
      "Zostaje przy wpisie, żeby podczas kontroli było widać powód.",
    year: "Rok",
    records: "Wpisy",
    toRemit: "Do wpłaty do urzędu skarbowego",
    remitted: "Wpłacone do urzędu skarbowego",
    creditable: "Podatek pobrany od nas do odliczenia",
    profileId: "Zasady kraju",
  },
  oss: {
    title: "Deklaracja OSS i IOSS",
    titleShort: "OSS / IOSS",
    description:
      "VAT od sprzedaży konsumentom w innych krajach UE, według kraju i stawki, z korektami poprzednich okresów i plikiem CSV do deklaracji.",
    success: "Dane OSS gotowe",
    currentPeriod: "Bieżący okres",
    openCustomers: "Otwórz klientów",
    missingCountry:
      "Przy {{count}} sprzedażach brakuje kraju klienta. Uzupełnij go, inaczej może tu brakować VAT.",
    noSupplies: "W tym okresie brak sprzedaży konsumentom w innych krajach UE.",
    rateMismatch:
      "Stawka różni się od podstawowej. Sprawdź, czy przysługuje stawka obniżona.",
  },
  withholdingList: {
    title: "Rejestr podatku u źródła",
    titleShort: "Podatek u źródła",
    description:
      "Podatek pobrany od płatności za granicę, który musisz jeszcze wpłacić, oraz podatek pobrany od Ciebie, który możesz odliczyć.",
    success: "Rejestr wczytany",
    empty: "Nie ma jeszcze podatku u źródła.",
    emptyHint:
      "Podatek pobierany przy płatnościach za granicę. Dodaj płatność i zobacz stawkę, podatek i termin.",
    add: "Dodaj płatność",
  },
  withholdingGet: {
    title: "Wpis podatku u źródła",
    titleShort: "Wpis",
    description:
      "Jedna płatność z pobranym podatkiem, terminem i informacją, czy jest rozliczona.",
    success: "Wpis wczytany",
    markPaid: "Oznacz jako zapłacone",
    markCredited: "Oznacz jako odliczone",
    markOffset: "Oznacz jako rozliczone",
    correct: "Popraw",
    reverse: "Anuluj wpis",
    reversedOn: "Anulowano {{date}}",
    counterEntry: "Zapis przeciwny",
    counterEntryHelp:
      "Cofa wpis, który był już rozliczony. Urząd skarbowy zwróci tę kwotę albo zaliczy ją na poczet innej.",
    openCounterEntry: "Otwórz zapis przeciwny",
    originalEntry: "Otwórz pierwotny wpis",
    replacedEntry: "Otwórz zastąpiony wpis",
    correctedEntry: "Otwórz poprawiony wpis",
  },
  withholdingCreate: {
    title: "Dodaj podatek u źródła",
    titleShort: "Dodaj",
    description:
      "Wpisz płatność. Stawkę bierzemy z zasad Twojego kraju, umowy o unikaniu podwójnego opodatkowania lub zwolnienia; podatek i termin liczymy za Ciebie.",
    success: "Podatek u źródła zapisany",
    submit: "Zapisz",
  },
  withholdingCorrect: {
    title: "Popraw wpis",
    description:
      "Zmień to, co było błędne, i zapisz. Stary wpis pozostaje widoczny jako anulowany. Jeśli podatek był już wpłacony lub odliczony, cofa go zapis przeciwny, a do rozliczenia zostaje tylko różnica.",
    submit: "Zapisz poprawkę",
  },
  withholdingReverse: {
    title: "Anuluj ten wpis",
    titleShort: "Anuluj",
    description:
      "Jeśli podatek jest jeszcze otwarty, wpis zostaje oznaczony jako anulowany. Jeśli był już wpłacony lub odliczony, wpis zostaje, a zapis przeciwny cofa kwotę. Nic nie jest usuwane.",
    success: "Wpis anulowany",
    submit: "Anuluj wpis",
  },
  withholdingRemit: {
    title: "Oznacz jako wpłacone lub odliczone",
    titleShort: "Rozlicz",
    description:
      "Zapisz, kiedy pobrany podatek trafił do urzędu skarbowego albo w którym zeznaniu odliczyłeś podatek pobrany od Ciebie.",
    success: "Wpis rozliczony",
    submit: "Zapisz",
  },
  draft: {
    title: "Wersja robocza dla doradcy podatkowego",
    notice:
      "Stawki i zasady to wersja robocza. Zanim złożysz deklarację lub zapłacisz, daj je do sprawdzenia doradcy podatkowemu.",
  },
  errors: {
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź pola i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Nie jesteś zalogowany",
      description: "Zaloguj się, aby korzystać z rejestrów podatkowych.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono firmy lub wpisu.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Dane zmieniły się w międzyczasie. Odśwież i spróbuj ponownie.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Coś poszło nie tak po naszej stronie. Spróbuj za chwilę.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Zapisz lub odrzuć zmiany, zanim wyjdziesz.",
    },
    noCountry: "Najpierw ustaw kraj firmy.",
    periodFormat:
      "Podaj kwartał, np. 2026-Q3, a w procedurze importowej miesiąc, np. 2026-10.",
    schemeNotApplicable:
      "Ta procedura nie dotyczy firmy z siedzibą w {{country}}.",
    tooMany: "Za dużo dokumentów w tym okresie. Wybierz krótszy okres.",
    noRate:
      "{{country}} nie przewiduje ustawowej stawki dla tego przychodu. Wpisz pobraną stawkę.",
    treatyAboveStatutory: "Stawka z umowy nie może być wyższa niż ustawowa.",
    certificateRequired:
      "Stawka z umowy lub zwolnienie wymaga numeru certyfikatu rezydencji albo decyzji.",
    manualRateRequired: "Wpisz stawkę, którą płatnik pobrał od Ciebie.",
    notConfigured:
      "Zasady podatku u źródła dla {{country}} nie są jeszcze skonfigurowane. Wpisz pobraną stawkę ręcznie.",
    alreadySettled: "Ten wpis jest już rozliczony.",
    reasonRequired: "Podaj, co było nie tak w starym wpisie.",
    alreadyReversed:
      "Ten wpis jest już anulowany albo sam jest zapisem przeciwnym.",
  },
};
