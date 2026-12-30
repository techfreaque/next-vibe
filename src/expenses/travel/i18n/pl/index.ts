import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "delegacje",
    fleet: "samochody służbowe",
    tax: "podatki",
  },
  enums: {
    status: {
      requested: "Czeka na akceptację",
      approved: "Zaakceptowana",
      rejected: "Odrzucona",
      settled: "Rozliczona",
    },
    transport: {
      companyVehicle: "Samochód służbowy",
      privateCar: "Samochód prywatny",
      publicTransport: "Pociąg, autobus lub samolot",
      other: "Inne",
    },
    decision: {
      approve: "Zaakceptuj delegację",
      reject: "Odrzuć delegację",
    },
    tripPurpose: {
      business: "Służbowy",
      private: "Prywatny",
    },
    fuel: {
      petrol: "Benzyna",
      diesel: "Olej napędowy",
      hybrid: "Hybryda",
      plugInHybrid: "Hybryda plug-in",
      electric: "Elektryczny",
      gas: "Gaz (LPG, CNG)",
    },
    issue: {
      gap: "Brakujące km między dwoma przejazdami",
      overlap: "Dwa przejazdy obejmują te same km",
    },
  },
  fields: {
    companyId: "Firma",
    employeeId: "Delegowany pracownik",
    employeeIdHelp: "Zostaw puste, aby zgłosić delegację dla siebie.",
    status: "Status",
    purpose: "Cel podróży",
    destination: "Miejsce docelowe",
    destinationCountry: "Kraj docelowy",
    destinationCountryHelp: "Dwuliterowy kod, np. DE lub SK.",
    departAt: "Wyjazd",
    returnAt: "Powrót",
    transport: "Środek transportu",
    vehicleAssetId: "Samochód służbowy",
    distanceKm: "Dystans (km)",
    breakfasts: "Zapewnione śniadania",
    lunches: "Zapewnione obiady",
    dinners: "Zapewnione kolacje",
    mealsHelp:
      "Posiłki opłacone przez firmę lub gospodarza pomniejszają dietę.",
    foreignDailyRate: "Dieta zagraniczna",
    foreignDailyRateHelp:
      "Stawka za pełną dobę w kraju docelowym według oficjalnej tabeli. Wymagana przy podróżach zagranicznych.",
    advance: "Wypłacona zaliczka",
    decision: "Decyzja",
    note: "Uwagi",
    perDiemAccountId: "Konto dla diet",
    mileageAccountId: "Konto dla kilometrówki",
    accountHelp: "Zostaw puste, a księgowość wybierze konto przy księgowaniu.",
    orderNumber: "Delegacja",
    perDiem: "Dieta",
    mileage: "Kilometrówka (auto prywatne)",
    total: "Razem",
    netDue: "Do wypłaty pracownikowi",
    expenseReport: "Rozliczenie wydatków",
    days: "Dni",
    day: "Dzień",
    hours: "Godziny",
    allowance: "Dieta",
    mealCut: "Potrącenie za posiłki",
    amount: "Kwota",
    profileId: "Zasady krajowe",
    legalBasis: "Podstawa prawna",
    currency: "Waluta",
    orders: "Delegacje",
    assetId: "Samochód z ewidencji środków trwałych",
    plate: "Numer rejestracyjny",
    fuel: "Paliwo",
    powerKw: "Moc silnika (kW)",
    engineCc: "Pojemność silnika (cm³)",
    firstRegistration: "Pierwsza rejestracja",
    annualTaxBase: "Roczny podatek od środków transportowych z tabeli stawek",
    annualTaxBaseHelp:
      "Roczna kwota dla tego silnika według oficjalnej tabeli, przed korektą za wiek i rodzaj paliwa.",
    businessUseFrom: "Używany służbowo od",
    businessUseTo: "Używany służbowo do",
    from: "Skąd",
    to: "Dokąd",
    driverEmployeeId: "Kierowca",
    travelOrderId: "Polecenie wyjazdu służbowego",
    tripDate: "Data",
    odometerStart: "Stan licznika na początku",
    odometerEnd: "Stan licznika na końcu",
    tripPurpose: "Rodzaj przejazdu",
    route: "Trasa",
    fuelLitres: "Paliwo (litry)",
    fuelCost: "Koszt paliwa",
    km: "km",
    trips: "Przejazdy",
    businessKm: "Km służbowe",
    privateKm: "Km prywatne",
    businessShare: "Udział służbowy",
    consumption: "Litry na 100 km",
    findings: "Kontrola stanu licznika",
    vehicleName: "Samochód",
    taxYear: "Rok podatkowy",
    advancesPaid: "Zapłacone zaliczki",
    months: "Miesiące użytkowania",
    agePercent: "Korekta za wiek (%)",
    fuelPercent: "Korekta za paliwo (%)",
    exempt: "Zwolniony",
    missingBase: "Brak kwoty rocznej",
    tax: "Podatek",
    totalTax: "Podatek za rok",
    balance: "Pozostało do zapłaty",
    dueDate: "Termin",
    frequency: "Zaliczki w przyszłym roku",
    instalments: "Raty zaliczek",
    number: "Nr",
    savedAt: "Zapisano",
    odometer: "Stan licznika",
  },
  frequency: {
    NONE: "Bez zaliczek",
    QUARTERLY: "Kwartalnie",
    MONTHLY: "Miesięcznie",
  },
  list: {
    title: "Delegacje",
    titleShort: "Delegacje",
    description:
      "Wszystkie delegacje z akceptacją, dietami, kilometrówką i rozliczeniem.",
    success: "Delegacje wczytane",
    empty: "Brak delegacji.",
  },
  get: {
    openTrip: "Otwórz podróż",
    loggedDistance: "Kilometry w ewidencji",
    noLoggedDistance: "Nie zapisano jeszcze przejazdu",
    companyCarHelp: "Za jazdę autem firmowym kilometrówka nie przysługuje.",
    title: "Delegacja",
    titleShort: "Delegacja",
    description:
      "Jedna delegacja z akceptacją, dietą, kilometrówką i rozliczeniem wydatków.",
    success: "Delegacja wczytana",
    trip: "Podróż",
    money: "Koszty",
    openTraveller: "Otwórz pracownika",
    back: "Wstecz",
  },
  create: {
    clock: "{{label}} (godzina w formacie 24-godzinnym)",
    title: "Zgłoś delegację",
    titleShort: "Nowa delegacja",
    description:
      "Podaj dokąd i kiedy. Dieta i kilometrówka zostaną wstępnie wyliczone według zasad Twojego kraju.",
    success: "Delegacja zgłoszona",
    submit: "Wyślij do akceptacji",
    more: "Zapewnione posiłki i zaliczka",
  },
  decide: {
    title: "Akceptacja delegacji",
    titleShort: "Zatwierdź lub odrzuć",
    description:
      "Przed wyjazdem decyduje przełożony, właściciel lub administrator. Nikt nie akceptuje własnej delegacji.",
    success: "Decyzja zapisana",
    submit: "Zapisz decyzję",
  },
  settle: {
    title: "Rozlicz delegację",
    titleShort: "Rozlicz",
    description:
      "Wpisz faktyczną godzinę powrotu, przejechane km i posiłki. Powstanie rozliczenie wydatków z dietą i kilometrówką; tam dodasz rachunki za hotel i bilety.",
    success: "Delegacja rozliczona",
    submit: "Rozlicz delegację",
    openReport: "Otwórz rozliczenie wydatków",
    meals: "Posiłki, za które nie płaciłeś",
    accounts: "Konta księgowe",
  },
  vehicle: {
    title: "Rejestracja samochodu służbowego",
    titleShort: "Samochód służbowy",
    description:
      "Uzupełnij numer rejestracyjny, silnik i datę pierwszej rejestracji samochodu z ewidencji środków trwałych. Korzystają z nich ewidencja przebiegu i podatek od środków transportowych.",
    success: "Samochód zapisany",
    submit: "Zapisz samochód",
  },
  logbook: {
    chooseVehicle: "Wybierz samochód firmowy",
    noVehicles: "Najpierw zarejestruj samochód firmowy.",
    periodFrom: "Początek okresu",
    periodTo: "Koniec okresu",
    title: "Ewidencja przebiegu pojazdu",
    titleShort: "Ewidencja przebiegu",
    description:
      "Każdy przejazd samochodem służbowym ze stanem licznika, udziałem służbowym i tankowaniem.",
    success: "Ewidencja wczytana",
    show: "Pokaż ewidencję",
    empty: "Brak przejazdów dla tego samochodu.",
    noFindings: "Stany licznika się zgadzają.",
    chooseCar: "Wybierz samochód służbowy, aby zobaczyć jego przejazdy.",
  },
  trip: {
    chooseDate: "Wybierz datę",
    noOrder: "Bez delegacji",
    linkHelp:
      "Przejazd służbowy możesz powiązać z delegacją, jeśli zgadzają się samochód, data i kierowca. Możesz też dodać przejazd bezpośrednio z delegacji.",
    orderIneligible:
      "Delegacja nie pasuje do przejazdu. Sprawdź samochód, datę i kierowcę.",
    savedWithoutOrder:
      "Przejazd zapisano w ewidencji bez powiązania z delegacją.",
    title: "Dodaj przejazd",
    titleShort: "Dodaj przejazd",
    description:
      "Jeden wiersz na przejazd: data, trasa, stany licznika i paliwo. Stan początkowy musi być równy stanowi końcowemu z poprzedniego przejazdu.",
    success: "Przejazd dodany",
    submit: "Dodaj przejazd",
    finding:
      "Sprawdź licznik: różnica {{km}} km względem poprzedniego przejazdu.",
    fuel: "Paliwo kupione na tym przejeździe",
  },
  motorTax: {
    title: "Podatek od środków transportowych",
    titleShort: "Podatek od pojazdów",
    description:
      "Roczny podatek za samochody służbowe używane w firmie, z korektą za wiek i paliwo, kwotą do zapłaty po zaliczkach i zaliczkami na przyszły rok.",
    success: "Podatek wyliczony",
    submit: "Wylicz",
    noVehicles: "W tym roku żaden samochód służbowy nie był używany w firmie.",
    missingBase:
      "Części samochodów brakuje kwoty rocznej z tabeli stawek. Uzupełnij ją przed złożeniem deklaracji.",
  },
  draft: {
    title: "Projekt do weryfikacji",
    notice:
      "Stawki i zasady to projekt z profilu kraju. Księgowy lub doradca podatkowy sprawdza je przed każdą wypłatą i złożeniem deklaracji.",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych pól lub są nieprawidłowe.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, aby pracować z delegacjami.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description:
        "Ta delegacja, samochód lub firma nie istnieje albo nie masz do niej dostępu.",
    },
    server: {
      title: "Błąd serwera",
      description: "Coś poszło nie tak po naszej stronie. Spróbuj za chwilę.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany problem.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Rekord został w międzyczasie zmieniony. Odśwież i spróbuj ponownie.",
    },
    notConfigured:
      "Zasady rozliczania delegacji dla {{country}} nie są jeszcze ustawione. Poproś księgowego o dodanie ich do profilu kraju.",
    notConfiguredCurrency:
      "Zasady rozliczania delegacji działają tylko dla ksiąg prowadzonych w {{currency}}.",
    motorTaxNotFiled:
      "W tym kraju firmy nie składają deklaracji; urząd ustala podatek osobno dla każdego pojazdu.",
    noEmployee:
      "Nie masz w tej firmie karty pracownika. Poproś dział kadr o powiązanie Twojego konta.",
    employeeInvalid: "Ta osoba nie jest aktywnym pracownikiem firmy.",
    notSelfService:
      "Delegacje za innych zgłaszają tylko właściciele, administratorzy i księgowi.",
    returnBeforeDeparture: "Powrót musi nastąpić po wyjeździe.",
    foreignRateMissing:
      "To delegacja zagraniczna. Wpisz stawkę za pełną dobę dla {{country}} z oficjalnej tabeli.",
    vehicleRequired: "Wybierz samochód służbowy dla tej delegacji.",
    vehicleInvalid: "Tego samochodu nie ma w ewidencji środków trwałych firmy.",
    wrongStatus:
      "Ta delegacja ma status {{status}} i nie można jej tak zmienić.",
    ownTrip: "Nikt nie akceptuje własnej delegacji.",
    notApprover:
      "O delegacji decyduje tylko przełożony, właściciel lub administrator.",
    accountInvalid: "Tego konta nie ma w planie kont firmy.",
    odometerOrder: "Stan końcowy nie może być niższy od początkowego.",
    vehicleNotRegistered:
      "Najpierw zarejestruj samochód (numer rejestracyjny, silnik, pierwsza rejestracja).",
    orderInvalid: "To polecenie wyjazdu nie należy do tej firmy.",
  },
};
