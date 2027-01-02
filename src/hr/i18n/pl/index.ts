import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pracownicy",
  tags: {
    hr: "Kadry",
    employee: "Pracownicy",
    department: "Działy",
    timeOff: "Nieobecności",
  },
  enums: {
    workWeekday: {
      monday: "Poniedziałek",
      tuesday: "Wtorek",
      wednesday: "Środa",
      thursday: "Czwartek",
      friday: "Piątek",
      saturday: "Sobota",
      sunday: "Niedziela",
    },
    employmentType: {
      fullTime: "Pełny etat",
      partTime: "Część etatu",
      contractor: "Współpracownik (B2B, zlecenie)",
      intern: "Stażysta",
    },
    timeOffUnit: {
      days: "Dni",
      hours: "Godziny",
    },
    timeOffStatus: {
      draft: "Szkic",
      submitted: "Czeka na akceptację",
      approved: "Zaakceptowany",
      refused: "Odrzucony",
      cancelled: "Anulowany",
    },
    statusFilter: {
      active: "Aktywni",
      archived: "W archiwum",
      all: "Wszyscy",
    },
    requestScope: {
      all: "Wszystkie wnioski",
      mine: "Moje wnioski",
      toApprove: "Do akceptacji",
    },
    teamDay: {
      there: "Obecny",
      away: "Nieobecny",
      trip: "W delegacji",
      requested: "Złożony wniosek",
      holiday: "Święto",
      free: "Wolne",
    },
  },
  defaultTypes: {
    paidLeave: "Urlop wypoczynkowy",
    sickLeave: "Zwolnienie lekarskie (L4)",
    unpaidLeave: "Urlop bezpłatny",
  },
  fields: {
    workWeek: {
      label: "Zwykłe dni pracy",
      description:
        "Wybierz zwykłe dni pracy tej osoby. Jeśli odznaczysz wszystkie dni, liczą się tylko zmiany z wpisaną datą.",
    },
    extraWorkDays: {
      label: "Dodatkowe zmiany",
      description: "Dodaj daty pracy poza zwykłym tygodniowym harmonogramem.",
    },
    daysOff: {
      label: "Zaplanowane dni wolne",
      description:
        "Dodaj zaplanowane dni wolne, także święta, w które ta osoba nie pracuje.",
    },
    companyId: {
      label: "Firma",
      description: "Firma, do której należy ten wpis.",
    },
    search: {
      label: "Szukaj",
      description: "Imię i nazwisko, numer, stanowisko lub e-mail.",
      placeholder: "Szukaj",
    },
    statusFilter: {
      label: "Status",
      description: "Pokaż aktywne, zarchiwizowane albo wszystkie wpisy.",
    },
    page: {
      label: "Strona",
      description: "Numer strony, od 1.",
    },
    pageSize: {
      label: "Na stronę",
      description: "Wierszy na stronę (maks. 200).",
    },
    name: {
      label: "Imię i nazwisko",
      description: "Pełne imię i nazwisko, jak w umowie i na pasku płacowym.",
      placeholder: "Anna Nowak",
    },
    employeeNumber: {
      label: "Numer ewidencyjny",
      description: "Wewnętrzny numer pracownika. Unikalny w firmie.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Stanowisko",
      description: "Czym zajmuje się ta osoba, np. kierownik magazynu.",
      placeholder: "Kierownik magazynu",
    },
    workEmail: {
      label: "E-mail służbowy",
      description: "Adres, pod którym współpracownicy złapią tę osobę.",
      placeholder: "name@example.com",
    },
    workPhone: {
      label: "Telefon służbowy",
      description: "Numer bezpośredni lub służbowa komórka.",
      placeholder: "+49 30 1234567",
    },
    departmentId: {
      label: "Dział",
      description: "Dział, w którym pracuje ta osoba.",
    },
    departmentFilter: {
      description: "Tylko osoby z tego działu.",
    },
    managerId: {
      label: "Przełożony",
      description:
        "Komu podlega ta osoba. Przełożony akceptuje jej wnioski urlopowe.",
    },
    employmentType: {
      label: "Forma zatrudnienia",
      description: "Pełny etat, część etatu, współpraca albo staż.",
    },
    employmentTypeFilter: {
      description: "Tylko ta forma zatrudnienia.",
    },
    weeklyHours: {
      label: "Godziny tygodniowo",
      description: "Tygodniowy wymiar czasu pracy z umowy.",
      placeholder: "40",
    },
    startDate: {
      label: "Data rozpoczęcia",
    },
    endDate: {
      label: "Data zakończenia",
    },
    employeeStartDate: {
      description: "Pierwszy dzień pracy.",
    },
    employeeEndDate: {
      description: "Ostatni dzień pracy, jeśli jest znany.",
    },
    archiveEndDate: {
      description: "Ostatni dzień pracy. Puste oznacza dzisiaj.",
    },
    country: {
      label: "Kraj pracy",
      description: "Wybierz kraj, w którym pracuje ta osoba.",
      placeholder: "Wybierz kraj",
    },
    loginEmail: {
      label: "Adres e-mail do logowania",
      description:
        "E-mail członka firmy. Z loginem pracownik sam składa wnioski urlopowe.",
      placeholder: "name@example.com",
    },
    iban: {
      label: "IBAN",
      description: "Konto bankowe do zwrotu wydatków.",
      placeholder: "PL61 1090 1014 0000 0712 1981 2874",
    },
    hourlyCost: {
      label: "Koszt godziny pracy",
      description:
        "Koszt godziny w walucie firmy, według którego wyceniamy ewidencję czasu pracy.",
      placeholder: "32.50",
    },
    notes: {
      label: "Notatki poufne",
      description: "Widzą je tylko właściciele, administratorzy i księgowość.",
      placeholder: "Szczegóły umowy, ustalenia",
    },
    isActive: {
      label: "Aktywny",
    },
    code: {
      label: "Kod",
    },
    departmentName: {
      description: "Nazwa działu, np. Magazyn.",
      placeholder: "Magazyn",
    },
    departmentCode: {
      description: "Krótki kod do raportów. Unikalny w firmie.",
      placeholder: "MAG",
    },
    parentId: {
      label: "Dział nadrzędny",
      description: "Dział, do którego należy ten dział.",
    },
    managerEmployeeId: {
      label: "Kierownik działu",
      description: "Pracownik, który kieruje tym działem.",
    },
    createDimension: {
      label: "Raportuj koszty według działów",
      description:
        "Tworzy w księgowości pasujące miejsce powstawania kosztów (MPK), na które księgujesz koszty i wydatki.",
    },
    typeName: {
      description: "Nazwa widoczna dla pracowników, np. Dni szkoleniowe.",
      placeholder: "Dni szkoleniowe",
    },
    typeCode: {
      description: "Stały kod do eksportów, np. TRAINING.",
      placeholder: "TRAINING",
    },
    typeActive: {
      description: "Zarchiwizowanych rodzajów nie można już wnioskować.",
    },
    unit: {
      label: "Jednostka",
      description: "Liczone w dniach albo w godzinach.",
    },
    isPaid: {
      label: "Płatny",
      description:
        "Pracownik zachowuje wynagrodzenie w czasie tej nieobecności.",
    },
    requiresApproval: {
      label: "Wymaga akceptacji",
      description:
        "Przełożony akceptuje każdy wniosek. Wyłączone: złożone wnioski są od razu zaakceptowane.",
    },
    requiresAllocation: {
      label: "Wymaga wymiaru",
      description:
        "Można wykorzystać tylko wymiar na dany rok. Wyłączone: bez limitu, np. L4.",
    },
    sortOrder: {
      label: "Kolejność",
      description: "Niższe liczby są wyżej.",
    },
    employeeId: {
      label: "Pracownik",
      description: "Pracownik.",
    },
    employeeFilter: {
      description: "Tylko ten pracownik.",
    },
    typeId: {
      label: "Rodzaj nieobecności",
      description: "Urlop wypoczynkowy, L4 albo inny rodzaj.",
    },
    typeFilter: {
      description: "Tylko ten rodzaj.",
    },
    year: {
      label: "Rok",
      description: "Rok kalendarzowy, którego dotyczy wymiar.",
    },
    yearFilter: {
      description: "Tylko ten rok kalendarzowy.",
    },
    balanceYear: {
      description: "Rok kalendarzowy. Puste oznacza bieżący rok.",
    },
    amount: {
      label: "Wymiar",
    },
    allocationAmount: {
      description: "Liczba dni lub godzin. Minus koryguje wcześniejszy wpis.",
    },
    note: {
      label: "Notatka",
      description: "Powód, np. urlop zaległy z poprzedniego roku.",
      placeholder: "Urlop zaległy z poprzedniego roku",
    },
    requestEmployee: {
      description: "Kto bierze wolne. Bez uprawnień administratora: ty.",
    },
    requestStart: {
      description: "Pierwszy dzień wolny.",
    },
    requestEnd: {
      description:
        "Ostatni dzień wolny. Przy jednodniowej nieobecności zostaw pole puste.",
    },
    hours: {
      label: "Godziny",
      description: "Godziny wolnego, dla rodzajów liczonych w godzinach.",
    },
    reason: {
      label: "Powód",
      description: "Opcjonalnie. Widzi go osoba akceptująca.",
      placeholder: "Urlop letni",
    },
    requestId: {
      label: "Wniosek o nieobecność",
      description: "Wniosek do zmiany.",
    },
    requestStatus: {
      label: "Status",
      description:
        "Szkic, oczekujący, zaakceptowany, odrzucony albo anulowany.",
    },
    scope: {
      label: "Pokaż",
      description: "Wszystkie wnioski, twoje albo te, które czekają na ciebie.",
    },
    decisionNote: {
      label: "Wiadomość dla pracownika",
      description: "Pracownik zobaczy ją razem z decyzją.",
      placeholder: "Udanego wypoczynku",
    },
  },
  figures: {
    title: "Kadry w liczbach",
    description:
      "Osoby w działach i według rodzaju zatrudnienia, kogo dziś nie ma i które wnioski czekają na decyzję.",
    range: "Okres",
    peopleByDepartment: "Osoby według działu",
    peopleByType: "Osoby według rodzaju zatrudnienia",
    absentToday: "Dziś nieobecni",
    absentTodayHint: "Osoby z zatwierdzoną nieobecnością na dziś.",
    absentTodayList: "Kogo dziś nie ma",
    requestsToApprove: "Nieobecności do zatwierdzenia",
    noDepartment: "Bez działu",
    ownTeamOnly: "Tylko ty i osoby, którymi kierujesz.",
  },
  response: {
    id: "ID",
    total: "Razem",
    currentPage: "Strona",
    pageSizeApplied: "Na stronę",
    pageCount: "Stron",
    selectedCompanyId: "Firma",
    canWrite: "Może edytować",
    canSeePrivate: "Widzi dane poufne",
    hasLogin: "Ma login",
    employee: "Pracownik",
    department: "Dział",
    type: "Rodzaj nieobecności",
    allocation: "Wymiar",
    request: "Wniosek o nieobecność",
    path: "Dział",
    depth: "Poziom",
    employeeCount: "Liczba pracowników",
    dimensionId: "Miejsce powstawania kosztów",
    directReports: "Bezpośredni podwładni",
    daysTakenThisYear: "Zaakceptowane dni w tym roku",
    allocated: "Wymiar",
    taken: "Zaakceptowane",
    pending: "Czeka na akceptację",
    remaining: "Zostało",
    carriedIn: "Przeniesione z poprzedniego roku",
    carriedOut: "Przeniesione na następny rok",
    lastYearLeft: "Zostało z poprzedniego roku",
    canSubmit: "Może złożyć",
    canDecide: "Może zdecydować",
    canCancel: "Może anulować",
    why: "Skąd ta liczba",
    left: "Ile zostało",
    allowanceEntered: "Wymiar wpisany",
  },
  errors: {
    workCalendarOverlap:
      "Ta sama data nie może oznaczać zmiany i dnia wolnego. Usuń ją z jednej z list.",
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych pól albo są niepoprawne.",
    },
    network: {
      title: "Brak połączenia",
      description: "Nie udało się połączyć z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Najpierw się zaloguj",
      description: "Zaloguj się, aby zarządzać pracownikami.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ten wpis nie istnieje albo należy do innej firmy.",
    },
    server: {
      title: "Błąd serwera",
      description: "Coś poszło nie tak po naszej stronie. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Teraz się nie da",
      description: "Wpis się zmienił albo koliduje z innym.",
    },
    nameRequired: "Podaj imię i nazwisko.",
    invalidIban: "{{value}} nie jest poprawnym numerem IBAN.",
    invalidDates: "Data zakończenia jest wcześniejsza niż data rozpoczęcia.",
    unknownDepartment: "Wybierz dział tej firmy.",
    unknownManager: "Wybierz pracownika tej firmy.",
    unknownType: "Wybierz rodzaj nieobecności tej firmy.",
    managerCycle:
      "Nikt nie może podlegać sam sobie ani komuś, kto podlega jemu.",
    departmentCycle:
      "Dział nie może leżeć w sobie samym ani w jednym ze swoich poddziałów.",
    duplicateNumber: "Numer ewidencyjny {{number}} ma już {{name}}.",
    duplicateCode: "Kod {{code}} jest już zajęty.",
    notAMember:
      "{{email}} nie jest członkiem tej firmy. Najpierw wyślij zaproszenie, potem połącz login.",
    loginLinked: "Ten login należy już do: {{name}}.",
    managesOthers:
      "{{name}} nadal jest przełożonym dla: {{names}}. Najpierw przypisz im nowego przełożonego.",
    departmentInUse:
      "{{name}} ma jeszcze aktywnych pracowników: {{employees}} i aktywnych poddziałów: {{children}}. Najpierw ich przenieś.",
    employeeInactive: "Ten pracownik jest w archiwum.",
    hoursExceedSpan:
      "{{hours}} godzin nie mieści się w {{days}} dniach. Wpisz najwyżej 24 godziny na dzień.",
    crossYear:
      "Podziel ten urlop na koniec roku: jeden wniosek do 31 grudnia {{year}}, drugi od 1 stycznia. Każdy rok rozlicza swoje dni z własnej puli.",
    unitInUse:
      "Ten rodzaj ma już wymiary lub wnioski, więc jednostki nie da się zmienić. Utwórz nowy rodzaj.",
    typeInactive: "Ten rodzaj nieobecności jest w archiwum.",
    hoursRequired: "Podaj godziny: ten rodzaj liczy się w godzinach.",
    noWorkingDays: "Ta osoba nie ma zaplanowanych dni pracy w podanym okresie.",
    zeroAmount: "Podaj wartość różną od 0.",
    overlap: "{{name}} ma już nieobecność od {{start}} do {{end}}.",
    overBalance:
      "Z puli {{type}} na {{year}} zostało tylko {{remaining}}. Ten wniosek wymaga {{amount}}.",
    notSelfService:
      "Możesz składać i zmieniać tylko własne wnioski. Administratorzy zarządzają wnioskami wszystkich.",
    selfApproval: "Nie możesz zaakceptować ani odrzucić własnego wniosku.",
    notApprover:
      "O tym wniosku decyduje tylko przełożony pracownika albo administrator firmy.",
    wrongStatus: "Status wniosku: {{status}}. Ten krok nie jest teraz możliwy.",
  },
  employeeCreate: {
    title: "Nowy pracownik",
    titleShort: "Nowy pracownik",
    description: "Dodaj osobę, która pracuje dla firmy. Login jest opcjonalny.",
    success: {
      title: "Pracownik dodany",
      description: "Pracownik jest już w ewidencji.",
    },
  },
  employeeList: {
    title: "Pracownicy",
    titleShort: "Pracownicy",
    description: "Wszyscy, którzy pracują dla firmy, według działów.",
    success: {
      title: "Pracownicy wczytani",
      description: "Lista pracowników jest aktualna.",
    },
  },
  employeeGet: {
    title: "Pracownik",
    titleShort: "Pracownik",
    description:
      "Pracownik z działem, przełożonym, podwładnymi i urlopem pozostałym w tym roku.",
    success: {
      title: "Pracownik wczytany",
      description: "Dane pracownika są aktualne.",
    },
  },
  employeeUpdate: {
    title: "Edytuj pracownika",
    titleShort: "Edytuj",
    description:
      "Zmień stanowisko, dział, przełożonego, login lub dane poufne.",
    success: {
      title: "Pracownik zapisany",
      description: "Zmiany są zapisane.",
    },
  },
  employeeArchive: {
    title: "Archiwizuj pracownika",
    titleShort: "Archiwizuj",
    description: "Oznacz osobę, która odeszła z firmy. Jej historia zostaje.",
    success: {
      title: "Pracownik w archiwum",
      description: "Nie widać go już na liście aktywnych.",
    },
    widget: {
      consequence:
        "Osoba znika z listy pracowników i nie może już składać wniosków. Dawne wnioski i wymiary zostają.",
    },
  },
  departmentCreate: {
    title: "Nowy dział",
    titleShort: "Nowy dział",
    description: "Dodaj dział, w razie potrzeby wewnątrz innego.",
    success: {
      title: "Dział dodany",
      description: "Możesz już przypisywać do niego pracowników.",
    },
  },
  departmentList: {
    title: "Działy",
    titleShort: "Działy",
    description: "Struktura firmy z kierownikami i liczbą pracowników.",
    success: {
      title: "Działy wczytane",
      description: "Struktura działów jest aktualna.",
    },
  },
  departmentUpdate: {
    title: "Edytuj dział",
    titleShort: "Edytuj",
    description: "Zmień nazwę, położenie lub kierownika działu.",
    success: {
      title: "Dział zapisany",
      description: "Zmiany są zapisane.",
    },
  },
  departmentArchive: {
    title: "Archiwizuj dział",
    titleShort: "Archiwizuj",
    description: "Zamknij dział, w którym nikt już nie pracuje.",
    success: {
      title: "Dział w archiwum",
      description: "Nie widać go już w aktywnej strukturze.",
    },
    widget: {
      consequence:
        "Możliwe tylko wtedy, gdy nie ma w nim aktywnego pracownika ani aktywnego poddziału.",
    },
  },
  typeCreate: {
    title: "Nowy rodzaj nieobecności",
    titleShort: "Nowy rodzaj",
    description:
      "Dodaj rodzaj nieobecności, np. dni szkoleniowe albo urlop rodzicielski.",
    success: {
      title: "Rodzaj nieobecności dodany",
      description: "Pracownicy mogą już o niego wnioskować.",
    },
  },
  typeList: {
    title: "Rodzaje nieobecności",
    titleShort: "Rodzaje nieobecności",
    description: "Jakie nieobecności oferuje twoja firma i na jakich zasadach.",
    success: {
      title: "Rodzaje nieobecności wczytane",
      description: "Lista jest aktualna.",
    },
  },
  typeUpdate: {
    title: "Edytuj rodzaj nieobecności",
    titleShort: "Edytuj",
    description: "Zmień nazwę, zasady albo przenieś rodzaj do archiwum.",
    success: {
      title: "Rodzaj nieobecności zapisany",
      description: "Zmiany obowiązują dla nowych wniosków.",
    },
  },
  allocationCreate: {
    title: "Wpisz wymiar urlopu",
    titleShort: "Wpisz wymiar",
    description: "Ile dni lub godzin osoba może wykorzystać w roku.",
    carry: {
      done: "Z {{year}} przeszło na {{next}}: {{amount}}",
      from: "Rok, z którego pochodzą dni",
      title: "Przenieś zaległy urlop z {{year}}",
      help: "Dni znikają z {{year}} i liczą się w {{next}}. Nic nie liczy się dwa razy.",
      note: "Przeniesienie z {{year}} na {{next}}",
    },
    success: {
      title: "Wymiar wpisany",
      description: "Dni można już wykorzystać.",
    },
  },
  allocationList: {
    title: "Wymiar urlopu na rok",
    titleShort: "Wymiary",
    description:
      "Ile dni lub godzin przysługuje każdej osobie w roku. Ile z nich zostało, pokazuje Pozostały urlop.",
    success: {
      title: "Wczytano wymiary",
      description: "Lista jest aktualna.",
    },
  },
  requestCreate: {
    title: "Wniosek o wolne",
    titleShort: "Wniosek o wolne",
    description: "Wybierz rodzaj i daty. Wniosek złożysz w następnym kroku.",
    success: {
      title: "Szkic zapisany",
      description: "Złóż go, aby trafił do przełożonego.",
    },
  },
  requestList: {
    title: "Nieobecności",
    titleShort: "Nieobecności",
    description: "Wnioski według statusu i w kalendarzu.",
    success: {
      title: "Nieobecności wczytane",
      description: "Lista jest aktualna.",
    },
  },
  requestSubmit: {
    title: "Złóż wniosek",
    titleShort: "Złóż",
    description: "Wyślij szkic do przełożonego.",
    success: {
      title: "Wniosek złożony",
      description:
        "Teraz decyduje przełożony. Rodzaje bez akceptacji są zaakceptowane od razu.",
    },
    widget: {
      consequence:
        "Dni są oznaczone jako oczekujące i zmniejszają pulę, dopóki przełożony nie zdecyduje.",
    },
  },
  requestApprove: {
    title: "Zaakceptuj wniosek",
    titleShort: "Zaakceptuj",
    description: "Udziel wolnego.",
    success: {
      title: "Wniosek zaakceptowany",
      description: "Dni odjęto od wymiaru.",
    },
    widget: {
      approvedFor: "Wniosek zaakceptowany: {{name}}.",
      leftAfter: "Potem zostanie",
      alsoAway: "W tym czasie nie będzie też",
      nobodyAway: "Nikt inny",
      consequence: "Nieobecność będzie potwierdzona, a dni odjęte od wymiaru.",
    },
  },
  requestRefuse: {
    title: "Odrzuć wniosek",
    titleShort: "Odrzuć",
    description: "Odrzuć wniosek z krótkim uzasadnieniem.",
    success: {
      title: "Wniosek odrzucony",
      description: "Dni wracają do salda.",
    },
    widget: {
      consequence: "Pracownik zobaczy twoją wiadomość. Dni wracają do salda.",
    },
  },
  requestCancel: {
    title: "Anuluj wniosek",
    titleShort: "Anuluj",
    description: "Wycofaj wniosek, nawet już zaakceptowany.",
    success: {
      title: "Wniosek anulowany",
      description: "Dni wracają do salda.",
    },
    widget: {
      consequence: "Dni oczekujące i zaakceptowane wracają do salda.",
    },
  },
  balance: {
    plusLastYear: "{{left}} + {{amount}} z {{year}}",
    search: "Wyszukaj pracownika po nazwisku",
    grants: "Zobacz wymiar",
    title: "Pozostały urlop",
    titleShort: "Pozostały urlop",
    description: "Ile urlopu zostało każdej osobie i skąd ta liczba.",
    success: {
      title: "Wczytano",
      description: "Salda są aktualne.",
    },
    why: {
      allowance: "wymiar: {{amount}}",
      carriedIn: "z {{year}} przeniesiono {{amount}}",
      carriedOut: "na {{year}} przeniesiono {{amount}}",
      approved: "zaakceptowane: {{amount}} ({{dates}})",
      waiting: "czeka na akceptację: {{amount}} ({{dates}})",
      more: "jeszcze {{count}}",
      noAllowance: "Nie wpisano jeszcze wymiaru na {{year}}.",
      lastYear: "z {{year}} zostało {{amount}}, jeszcze nieprzeniesione",
      nothing: "Brak wpisów.",
    },
    takeOver: "Przenieś zaległy urlop z {{year}} ({{amount}})",
    left: "{{type}} {{year}}: zostało {{remaining}}",
    sentence: "{{type}} {{year}}: teraz zostało {{remaining}} ({{why}}).",
    after: "Po tej nieobecności: {{amount}}.",
    requests: "Zobacz nieobecności",
    leftIn: "Zostało w {{year}}",
    approvedIn: "Zaakceptowane dni w {{year}}",
    notEntered: "Nie wpisano",
  },
  workflow: {
    upcoming: "Najbliższe nieobecności",
    nextWeek: "Przyszły tydzień",
    recordTimeOff: "Wpisz dni wolne",
    recordNow:
      "Dni zostaną wpisane lub trafią do zatwierdzenia, jeśli jest wymagane.",
    recorded: "Dni wolne zapisane",
    recordedMessage: "Daty są zatwierdzone. Nie musisz nic więcej robić.",
    submitted: "Wysłano do zatwierdzenia",
    submittedMessage: "Daty zostaną potwierdzone po zatwierdzeniu wniosku.",
    allowanceAdded: "Wymiar na {{year}} wzrósł o {{amount}}.",
    grantAndRecord: "Zwiększ wymiar o {{amount}} i zapisz nieobecność",
    grantDays: "Wpisz wymiar",
    employeeReady:
      "{{name}} jest już na liście pracowników. Możesz teraz wpisać dni wolne tej osoby.",
    saveEmployee: "Zapisz pracownika",
  },
  widget: {
    back: "Wstecz",
    save: "Zapisz",
    saveDraft: "Zapisz szkic",
    edit: "Edytuj",
    archive: "Archiwizuj",
    submit: "Złóż",
    approve: "Zaakceptuj",
    refuse: "Odrzuć",
    cancelRequest: "Anuluj wniosek",
    retry: "Spróbuj ponownie",
    loading: "Wczytywanie",
    yes: "Tak",
    no: "Nie",
    active: "Aktywny",
    archived: "W archiwum",
    count: "{{shown}} z {{total}}",
    newEmployee: "Nowy pracownik",
    newDepartment: "Nowy dział",
    newType: "Nowy rodzaj",
    newAllocation: "Wpisz wymiar",
    newRequest: "Wniosek o wolne",
    openEmployee: "Otwórz pracownika",
    allDepartments: "Wszystkie działy",
    allTypes: "Wszystkie rodzaje",
    allRequests: "Wszystkie wnioski",
    requestTimeOff: "Wniosek o wolne",
    sectionIdentity: "Osoba",
    sectionWorkCalendar: "Harmonogram pracy",
    addCalendarDate: "Dodaj datę do: {{label}}",
    removeCalendarDate: "Usuń {{date}}",
    datedShiftsOnly: "Tylko zmiany z wpisaną datą",
    sectionWork: "Praca",
    sectionPrivate: "Poufne",
    sectionMore: "Więcej danych",
    sectionPay: "Konto bankowe, koszt i notatki (poufne)",
    sectionTimeOff: "Nieobecności {{year}}",
    noLogin: "Bez loginu",
    remainingOf: "Zostało {{remaining}} z {{allocated}}",
    unlimited: "Bez limitu",
    headcount: "Osoby: {{count}}",
    period: "Okres",
    holidaysHint:
      "Liczą się tylko dni pracy danej osoby. Święta nie zmniejszają urlopu.",
    noCompany: "Nie należysz jeszcze do żadnej firmy.",
    emptyEmployees: "Brak pracowników",
    emptyEmployeesHint:
      "Dodaj osoby, które dla ciebie pracują, z loginem albo bez.",
    emptyDepartments: "Brak działów",
    emptyDepartmentsHint: "Dodaj działy, aby grupować pracowników i koszty.",
    emptyTypes: "Brak rodzajów nieobecności",
    emptyAllocations: "Brak wpisanych wymiarów",
    emptyAllocationsHint:
      "Ustal, ile dni lub godzin wolnego przysługuje tej osobie w danym roku.",
    emptyRequests: "Brak wniosków o wolne",
    nothingToApprove: "Nic nie czeka na twoją akceptację",
    emptyBalances: "Brak pracowników",
  },
  holidays: {
    counted: "Liczba dni do odjęcia: {{amount}}.",
    free: "{{days}}: święta, te dni się nie liczą.",
    regionUnknown:
      "Święta regionalne liczą się dopiero, gdy region jest w adresie firmy.",
    national:
      "Znamy tylko święta ogólnokrajowe. Regionalne wpisz w harmonogramie jako dni wolne.",
    missing:
      "Dla tego kraju nie ma kalendarza świąt. Wpisz święta w harmonogramie jako dni wolne.",
  },
  team: {
    title: "Kto jest w pracy?",
    description: "Wybierz dzień i zobacz, kto jest, a kogo nie ma.",
    success: {
      title: "Wczytano",
      description: "Tydzień jest aktualny.",
    },
    summary: "{{day}}: {{parts}}",
    thereOf: "{{there}} z {{total}} obecnych",
    awayCount: "nieobecni: {{count}}",
    tripCount: "w delegacji: {{count}}",
    askedCount: "wnioski bez decyzji: {{count}}",
    asked: "Wniosek bez decyzji ({{count}})",
    decide: "Rozpatrz wnioski",
    holiday: "{{day}} to święto",
    nobodyWorks: "{{day}}: nikt nie ma zaplanowanej pracy",
    day: {
      label: "Dzień",
      description: "Dzień do sprawdzenia. Puste: dzisiaj.",
    },
    week: "Cały tydzień",
    previousWeek: "Poprzedni tydzień",
    nextWeek: "Następny tydzień",
    today: "Dzisiaj",
    away: "Nieobecni ({{count}})",
    there: "Obecni ({{count}})",
    off: "Nie pracują tego dnia ({{count}})",
    trip: "W delegacji ({{count}})",
    awayUntil: "{{type}} do {{date}}",
    tripUntil: "Delegacja: {{place}}, do {{date}}",
    askedUntil: "Wniosek: {{type}} do {{date}}",
    allThere: "{{day}}: wszyscy obecni ({{total}})",
  },
};
