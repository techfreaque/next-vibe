import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "delegacje",
    fleet: "samochody służbowe",
    tax: "podatki",
  },
  enums: {
    status: {
      withdrawn: "Wycofana",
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
      order: "Dwa przejazdy są w złej kolejności",
    },
    tripChange: {
      corrected: "Poprawiono",
      cancelled: "Anulowano",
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
    assetId: "Samochód z listy majątku firmy",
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
    travelOrderId: "Podróż służbowa",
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
    occasion: "Klient lub powód",
  },
  frequency: {
    NONE: "Bez zaliczek",
    QUARTERLY: "Kwartalnie",
    MONTHLY: "Miesięcznie",
  },
  list: {
    search: "Szukaj miejsca, osoby lub numeru delegacji",
    from: "W podróży od",
    to: "W podróży do",
    title: "Delegacje",
    titleShort: "Delegacje",
    description:
      "Wszystkie delegacje z akceptacją, dietami, kilometrówką i rozliczeniem.",
    success: "Delegacje wczytane",
    empty: "Brak delegacji.",
  },
  get: {
    waitsFor: "Czeka na akceptację: {{names}}",
    noApprover:
      "W tej firmie nikt inny nie może jeszcze zaakceptować delegacji. Dodaj właściciela lub administratora albo ustaw przełożonego tej osoby.",
    howPaid:
      "Po powrocie kliknij „Rozlicz”. Dieta i rachunki pójdą razem do akceptacji i wypłaty.",
    approvers: "Może zaakceptować",
    decidedBy: "Decyzję podjął(-ęła)",
    decidedOn: "Data decyzji",
    approvedBy: "Akceptacja: {{name}}, {{date}}",
    rejectedBy: "Odrzucenie: {{name}}, {{date}}",
    addReceipt: "Dodaj rachunek",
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
    back: "Wstecz",
    meals: "Zapewnione posiłki",
    mealCounts:
      "Śniadania: {{breakfasts}}, obiady: {{lunches}}, kolacje: {{dinners}}",
    onTheWay: "W drodze",
  },
  create: {
    time: "Godzina",
    needDateAndTime: "Wybierz datę i wpisz godzinę.",
    needDate: "Wybierz datę.",
    needTime: "Wpisz godzinę, na przykład 08:30.",
    badTime: "To nie jest godzina. Wpisz ją tak: 08:30.",
    clock: "{{label}} (godzina w formacie 24-godzinnym)",
    title: "Zgłoś delegację",
    titleShort: "Nowa delegacja",
    description: "Podaj dokąd i kiedy. Niżej od razu widać kwotę zwrotu.",
    success: "Delegacja zgłoszona",
    submit: "Wyślij do akceptacji",
    more: "Zapewnione posiłki i zaliczka",
    forMe: "Ja",
  },
  update: {
    title: "Zmień delegację",
    titleShort: "Zmień",
    description:
      "Popraw terminy, miejsce lub środek transportu. Potem delegacja znów wymaga akceptacji.",
    success: "Delegacja zmieniona",
    submit: "Zapisz i poproś o akceptację",
  },
  withdraw: {
    receiptsStay:
      "Zapisane paragony zostają jako szkic w twoich wydatkach. Jeśli mimo to coś zapłacisz, wyślij je stamtąd.",
    title: "Wycofaj delegację",
    titleShort: "Wycofaj",
    description: "Wyjazd się nie odbędzie. Na liście zostanie jako wycofany.",
    success: "Delegacja wycofana",
    submit: "Wycofaj delegację",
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
      "Sprawdź, jak było naprawdę: powrót, km i posiłki. Kwota niżej zmienia się od razu.",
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
    check: "Tu jeszcze coś się nie zgadza",
    gapText:
      "Między przejazdami z {{first}} i {{second}} brakuje {{km}} km (od {{from}} do {{to}} km).",
    overlapText:
      "Przejazdy z {{first}} i {{second}} obejmują te same km od {{from}} do {{to}}.",
    showMore: "Pokaż jeszcze {{count}}",
    chooseVehicle: "Wybierz samochód firmowy",
    noVehicles: "Najpierw zarejestruj samochód firmowy.",
    periodFrom: "Początek okresu",
    periodTo: "Koniec okresu",
    title: "Ewidencja przebiegu pojazdu",
    titleShort: "Ewidencja przebiegu",
    description:
      "Każdy przejazd samochodu służbowego ze stanem licznika. Wybierz auto, dodaj przejazd albo otwórz go, aby poprawić.",
    success: "Ewidencja wczytana",
    show: "Pokaż ewidencję",
    emptyCar: "Dla tego samochodu nie ma jeszcze żadnego przejazdu.",
    empty: "Brak przejazdów tego auta w tym okresie.",
    noFindings: "Stany licznika się zgadzają.",
    chooseCar: "Wybierz samochód",
    orderText:
      "Na liczniku przejazd z {{second}} jest po przejeździe z {{first}} (przy {{to}} km), ale ma wcześniejszą datę. Któraś data albo stan licznika jest błędny.",
    enterMissing: "Dodaj brakujący przejazd",
    nothingFound: "Żaden przejazd nie pasuje do wyszukiwania.",
    search: "Szukaj według miejsca, klienta, kierowcy lub daty",
    driveCount: "Przejazdy: {{count}}",
    lastReading: "Ostatni stan licznika",
    noReading: "Jeszcze nic nie wpisano",
    noFuel: "Brak danych o tankowaniu",
    noDriver: "Nie podano kierowcy",
    cancelled: "Anulowany",
    corrected: "poprawiony",
    downloadCsv: "Pobierz do Excela",
    copyCsv: "Kopiuj jako tabelę",
    copiedCsv: "Skopiowano",
    copyFailed: "Nie udało się skopiować. Spróbuj ponownie.",
  },
  trip: {
    routeHelp: "Skąd i dokąd, na przykład Warszawa - Kraków - Warszawa.",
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
      "Zacznij od daty. Pasujący stan licznika wpisze się sam, także dla przejazdu z zeszłego tygodnia.",
    success: "Przejazd zapisany",
    submit: "Zapisz przejazd",
    fuel: "Tankowanie podczas tego przejazdu",
    occasionHelp:
      "Kogo odwiedzasz lub po co był przejazd, na przykład: Nowak sp. z o.o., naprawa.",
    readNone:
      "Ten samochód nie ma jeszcze żadnego przejazdu. Odczytaj oba stany z licznika.",
    readFirst:
      "Przed tym dniem nie ma żadnego przejazdu. Następny zaczyna się od {{km}} km ({{date}}), więc ten kończy się najpóźniej tam. Wpisz stan licznika z chwili wyjazdu.",
    readClash:
      "Stany licznika przed tym dniem i po nim się wykluczają: {{beforeKm}} km ({{before}}), a potem {{afterKm}} km ({{after}}). Wpisz, co pokazywał licznik, a potem popraw błędny przejazd.",
    readBefore: "Wcześniej licznik pokazywał {{km}} km ({{date}}).",
    readAfter: "Następny przejazd zaczyna się od {{km}} km ({{date}}).",
    distance: "Twój przejazd: {{km}} km.",
    fitBefore: "{{date}} licznik pokazywał już {{km}} km",
    fitAfter: "{{date}} licznik pokazywał dopiero {{km}} km",
    fitHelp:
      "Przejazd nie pasuje do tego dnia. Sprawdź datę i stan licznika albo wstaw pasujący stan.",
    useStart: "Zacznij od {{km}} km",
    useEnd: "Zakończ na {{km}} km",
    saveAnyway: "Stany są poprawne, zapisz tak",
    saveAnywayHelp:
      "Dobre na przykład po wymianie licznika. Ewidencja nadal będzie pokazywać tę niezgodność.",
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
    vehicleHasDrives:
      "W ewidencji są już przejazdy tym autem. Nie można zmienić samochodu w tej delegacji.",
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
    orderInvalid: "Ta podróż służbowa nie należy do tej firmy.",
    driveCancelled: "Ten przejazd jest już anulowany.",
    notYourDrive:
      "Zmienić przejazd może tylko kierowca, osoba, która go wpisała, i księgowość.",
    nothingChanged:
      "Nic się jeszcze nie zmieniło. Najpierw zmień jakąś wartość.",
    driveBefore:
      "{{date}} licznik pokazywał już {{km}} km. Sprawdź datę i stan początkowy albo potwierdź, że stany są poprawne.",
    driveAfter:
      "{{date}} licznik pokazywał dopiero {{km}} km. Sprawdź datę i stan końcowy albo potwierdź, że stany są poprawne.",
  },
  drive: {
    title: "Przejazd",
    titleShort: "Przejazd",
    description:
      "Jeden przejazd z ewidencji: stan licznika, niezgodności i każda zmiana.",
    success: "Wczytano przejazd",
    openOn: "Otwórz przejazd z {{date}}",
    enteredBy: "Dodał(a)",
    enteredOn: "Dodano",
    history: "Historia",
    enteredEvent: "Wpis: {{name}}",
    correctedEvent: "Poprawka: {{name}}",
    cancelledEvent: "Anulowanie: {{name}}",
    because: "Powód: {{reason}}",
    nothing: "Nie podano",
    unknownPerson: "usunięte konto",
    cancelledTitle: "Ten przejazd jest anulowany",
    cancelledHelp:
      "Zostaje w ewidencji dla urzędu skarbowego, ale nie wlicza się już do żadnej sumy.",
  },
  driveUpdate: {
    title: "Popraw przejazd",
    titleShort: "Popraw",
    description:
      "Zmień to, co jest błędne, i podaj powód. Stare dane zostają w historii.",
    success: "Przejazd poprawiony",
    submit: "Zapisz poprawkę",
    reason: "Dlaczego to zmieniasz?",
    reasonHelp:
      "Urząd skarbowy chce to widzieć, na przykład: literówka w stanie końcowym.",
  },
  driveCancel: {
    title: "Anuluj przejazd",
    titleShort: "Anuluj",
    description:
      "Dla przejazdu, którego nie było albo który wpisano dwa razy. Zostaje w ewidencji jako anulowany i nie jest już liczony.",
    success: "Przejazd anulowany",
    submit: "Anuluj przejazd",
    reason: "Dlaczego anulujesz?",
    reasonHelp: "Na przykład: wpisany dwa razy.",
  },
  payback: {
    column: "Do zwrotu",
    you: "Dostaniesz {{amount}} zwrotu",
    person: "{{name}}: {{amount}} zwrotu",
    someone: "Zwrot za ten wyjazd: {{amount}}",
    nothing: "Na razie nic do zwrotu za ten wyjazd",
    giveBack: "{{amount}} z zaliczki wraca do firmy",
    cancelled: "Ten wyjazd się nie odbędzie, więc nic nie zostanie wypłacone",
    day: "Dieta za {{day}}",
    hours: "{{hours}} godz. w podróży",
    tooShort: "za krótko na dietę",
    mealCut: "{{allowance}} minus {{cut}} za zapewnione posiłki",
    perKm: "{{km}} km po {{rate}}",
    receiptOf: "Rachunek z {{day}}",
    companyPaid: "zapłaciła firma, nie wlicza się",
    advance: "Zaliczka już wypłacona",
    sum: "Razem do zwrotu",
    owed: "Wraca do firmy",
    waiting: "Podaj wyjazd i powrót, a zobaczysz tu kwotę zwrotu.",
    receiptsLater:
      "Hotel, bilety i taksówki dochodzą osobno. Rachunki dodasz na stronie wyjazdu.",
    receiptHint:
      "Płacisz za hotel, bilet lub taksówkę? Dodaj rachunek, a wejdzie do sumy.",
    basis:
      "Podstawa: {{basis}}. Przed wypłatą poproś księgowość o sprawdzenie stawek.",
  },
  next: {
    draftTitle: "Został jeden krok: wyślij rozliczenie",
    draftHelp:
      "Otwórz rozliczenie i je wyślij. Po akceptacji pieniądze zostaną wypłacone.",
    submitted: "Wysłane. Czeka na akceptację",
    approved: "Zaakceptowane. Teraz czas na wypłatę",
    paid: "Pieniądze zostały wypłacone",
  },
};
