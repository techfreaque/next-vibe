import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "podatki",
    vat: "VAT",
    advances: "zaliczki na podatek",
  },
  kind: {
    MOVABLE: "Środek ruchomy (maszyna, pojazd, wyposażenie)",
    IMMOVABLE: "Budynek lub grunt",
  },
  frequency: {
    NONE: "Bez zaliczek",
    QUARTERLY: "Kwartalnie",
    MONTHLY: "Miesięcznie",
  },
  fields: {
    companyId: "Firma",
    taxYear: "Rok podatkowy",
    baseYear: "Rok bazowy",
    baseYearHelp:
      "Rok ostatniego ustalonego podatku, od którego liczysz zaliczki. Zwykle rok poprzedni.",
    baseTax: "Podatek za rok bazowy",
    baseTaxHelp:
      "Podatek dochodowy za rok bazowy, przed odliczeniem wpłaconych zaliczek.",
    taxableSupplies: "Sprzedaż opodatkowana",
    exemptSupplies: "Sprzedaż zwolniona bez prawa do odliczenia",
    provisionalPercent: "Proporcja stosowana w trakcie roku (%)",
    provisionalPercentHelp:
      "Udział odliczenia z deklaracji w tym roku, zwykle ostateczna proporcja z zeszłego roku.",
    mixedInputVat: "VAT naliczony od kosztów mieszanych",
    kind: "Rodzaj środka",
    acquisitionYear: "Rok oddania do użytkowania",
    initialInputVat: "VAT naliczony przy zakupie",
    initialDeductionPercent: "Udział odliczenia przy zakupie (%)",
    adjustmentYear: "Sprawdzany rok",
    currentDeductionPercent: "Udział odliczenia w tym roku (%)",
    profileId: "Zasady kraju",
    legalBasis: "Podstawa prawna",
    currency: "Waluta",
    frequency: "Rytm płatności",
    upliftPercent: "Podwyżka (%)",
    annualAdvance: "Zaliczki za rok",
    instalments: "Harmonogram wpłat",
    number: "Nr",
    dueDate: "Termin",
    amount: "Kwota",
    rawPercent: "Dokładny udział (%)",
    finalPercent: "Ostateczna proporcja (%)",
    provisionalDeduction: "Odliczone w trakcie roku",
    finalDeduction: "Do odliczenia za rok",
    adjustment: "Korekta",
    periodYears: "Okres korekty (lata)",
    yearNumber: "Rok okresu",
    annualShare: "VAT na jeden rok",
    changePoints: "Zmiana (punkty procentowe)",
    calculatedAdjustment: "Wyliczona korekta",
    belowMateriality: "Poniżej progu drobnych kwot",
    remainingYears: "Lata do dalszej kontroli",
    year: "Rok",
  },
  advances: {
    title: "Harmonogram zaliczek na podatek",
    titleShort: "Zaliczki na podatek",
    description:
      "Na podstawie zeszłorocznego podatku pokazuje, jak często, ile i do kiedy płacisz zaliczki.",
    success: "Harmonogram wyliczony",
    calculate: "Wylicz harmonogram",
    noAdvances:
      "Nie płacisz zaliczek: podatek jest poniżej progu obowiązku zaliczek.",
  },
  coefficient: {
    title: "Proporcja odliczenia VAT",
    titleShort: "Proporcja VAT",
    description:
      "Dzieli VAT od kosztów służących sprzedaży opodatkowanej i zwolnionej oraz pokazuje korektę na koniec roku.",
    success: "Proporcja wyliczona",
    calculate: "Wylicz proporcję",
    deductMore: "W ostatniej deklaracji roku odlicz dodatkowo {{amount}} VAT.",
    payBack: "W ostatniej deklaracji roku zwróć {{amount}} VAT.",
    noChange: "Korekta na koniec roku nie jest potrzebna.",
  },
  capitalGoods: {
    asset: "Środek trwały",
    assetHelp: "Rok oddania do używania pochodzi z ewidencji środków trwałych.",
    openAsset: "Otwórz środek trwały",
    removeAsset: "Wyczyść wybór",
    title: "Korekta VAT od środków trwałych",
    titleShort: "Korekta VAT środków",
    description:
      "Sprawdza, czy VAT od maszyny, pojazdu lub budynku trzeba skorygować, bo zmieniło się jego opodatkowane użycie.",
    success: "Korekta wyliczona",
    calculate: "Wylicz korektę",
    outsidePeriod:
      "Rok {{year}} jest poza okresem korekty. Za ten rok brak korekty.",
    belowMateriality:
      "Korekta {{amount}} jest poniżej progu drobnych kwot i nie jest księgowana.",
    deductMore: "Za rok {{year}} odlicz dodatkowo {{amount}} VAT.",
    payBack: "Za rok {{year}} zwróć {{amount}} VAT.",
    noChange: "Użycie bez zmian. Za rok {{year}} brak korekty.",
  },
  draft: {
    title: "Wersja robocza dla doradcy podatkowego",
    notice:
      "Te liczby opierają się na roboczych zasadach dla Twojego kraju. Zanim złożysz deklarację lub zapłacisz, daj je do sprawdzenia doradcy podatkowemu.",
  },
  errors: {
    assetNotFound: "Tego środka trwałego nie ma w ewidencji tej firmy.",
    assetFirstUseRequired:
      "Uzupełnij datę oddania do używania, aby uwzględnić środek w obliczeniu.",
    firstUseYearRequired:
      "Podaj rok rozpoczęcia użytkowania lub wybierz środek trwały.",
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź pola i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, aby korzystać z wyliczeń podatkowych.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz dostępu do wyliczeń podatkowych tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono firmy.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Dane w międzyczasie się zmieniły. Odśwież i spróbuj ponownie.",
    },
    network: {
      title: "Błąd sieci",
      description: "Serwer jest nieosiągalny. Spróbuj ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Wyliczenie nieoczekiwanie się nie powiodło.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Zapisz lub odrzuć zmiany przed wyjściem.",
    },
    notConfigured:
      "Te wyliczenia podatkowe nie są jeszcze skonfigurowane dla kraju tej firmy.",
    notConfiguredCurrency:
      "Te wyliczenia podatkowe działają tylko dla firm prowadzących księgi w {{currency}}.",
    noSupplies: "Podaj sprzedaż opodatkowaną lub zwolnioną większą od zera.",
    baseYearAfterTaxYear: "Rok bazowy musi być wcześniejszy niż rok podatkowy.",
  },
};
