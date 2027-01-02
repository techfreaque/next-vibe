import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    revenue: "Zafakturowano w projektach",
    margin: "Marża na projektach",
    cost: "Koszt pracowników w projektach",
    amountToInvoice: "Praca w projektach do zafakturowania",
  },
  category: "Projekty",
  tags: {
    projects: "Projekty",
    project: "Projekt",
    task: "Zadania",
    timesheet: "Ewidencja czasu pracy",
    invoicing: "Fakturowanie",
  },
  enums: {
    planClash: {
      off: "Nieobecny",
      holiday: "Święto",
      notScheduled: "Poza grafikiem",
      trip: "W delegacji",
      doubleBooked: "Dwa zlecenia naraz",
    },
    projectStatus: {
      active: "Aktywny",
      onHold: "Wstrzymany",
      done: "Zakończony",
      cancelled: "Anulowany",
    },
    billingMode: {
      nonBillable: "Bez fakturowania",
      timeAndMaterials: "Za godziny pracy",
      fixedPrice: "Cena ryczałtowa",
    },
    taskStatus: {
      backlog: "Na później",
      todo: "Do zrobienia",
      inProgress: "W toku",
      review: "Do sprawdzenia",
      waitingDeploy: "Czeka na odbiór",
      waitingDecision: "Czeka na decyzję",
      done: "Gotowe",
      cancelled: "Anulowane",
    },
    activityKind: {
      created: "Utworzenie",
      comment: "Komentarz",
      status: "Zmiana etapu",
      updated: "Edycja",
    },
    inbox: {
      overdue: "Po terminie",
      all: "Wszystkie zadania",
      newFromPeople: "Nowe od zespołu",
      open: "Otwarte zadania",
    },
    taskPriority: {
      normal: "Normalny",
      high: "Wysoki",
      urgent: "Pilny",
    },
    scope: {
      all: "Wszyscy",
      mine: "Moje",
    },
    period: {
      all: "Cały okres",
      thisWeek: "Ten tydzień",
      lastWeek: "Poprzedni tydzień",
      thisMonth: "Ten miesiąc",
    },
    billingState: {
      toInvoice: "Do zafakturowania",
      invoiced: "Zafakturowane",
      nonBillable: "Bez fakturowania",
    },
    invoiceGrouping: {
      perTask: "Jedna pozycja na zadanie",
      perEmployee: "Jedna pozycja na pracownika",
    },
    invoiceMode: {
      hours: "Zarejestrowane godziny",
      milestone: "Etap w cenie ryczałtowej",
    },
  },
  plan: {
    week: {
      title: "Plan tygodnia",
      description: "Kto gdzie pracuje, dzień po dniu.",
      success: {
        title: "Wczytano",
        description: "Plan jest aktualny.",
      },
    },
    add: {
      title: "Zaplanuj pracę",
      description:
        "Przypisz jedną lub kilka osób do projektu, na jeden dzień lub więcej.",
      submit: "Zaplanuj",
      success: {
        title: "Praca zaplanowana",
        description: "Jest już w planie tygodnia.",
      },
    },
    update: {
      title: "Zmień pracę",
      description: "Przenieś na inny dzień, godzinę lub osobę.",
      success: {
        title: "Praca zmieniona",
        description: "Plan tygodnia pokazuje nowe dane.",
      },
    },
    delete: {
      title: "Usuń pracę",
      description:
        "Zdejmuje tę osobę z pracy w tym dniu. Wpisane godziny zostają.",
      success: {
        title: "Praca usunięta",
        description: "Nie ma jej już w planie tygodnia.",
      },
    },
    copy: {
      title: "Kopiuj tydzień",
      description:
        "Przenieś prace z jednego tygodnia do drugiego, dzień po dniu.",
      submit: "Kopiuj tydzień",
      submitMove: "Przesuń tydzień",
      success: {
        title: "Tydzień gotowy",
        description: "Prace są teraz w drugim tygodniu.",
      },
    },
    fields: {
      startTime:
        "Kiedy zaczyna się praca. Puste: ostatnie godziny w tym projekcie, a jeśli ich brak, zwykłe godziny tej osoby.",
      endTime: "Kiedy się kończy. Puste: tak jak przy rozpoczęciu.",
      project: "Dla którego projektu jest ta praca.",
      task: "Zadanie z tego projektu, jeśli się przyda.",
      person: "Kto wykonuje pracę.",
      assignmentId: "Zaplanowana praca",
      week: {
        label: "Tydzień",
        description: "Dowolny dzień tygodnia. Bez wyboru: bieżący tydzień.",
      },
      date: {
        label: "Dzień",
        description: "Dzień pracy.",
      },
      fromDate: {
        label: "Od",
        description: "Pierwszy dzień zlecenia.",
      },
      toDate: {
        label: "Do",
        description:
          "Ostatni dzień. Puste: tylko jeden dzień. Dni wolne i święta po drodze pomijamy.",
      },
      note: {
        label: "Notatka",
        description:
          "Co ta osoba powinna wiedzieć, na przykład o kluczu lub materiale.",
      },
      people: {
        label: "Kto",
        description: "Wybierz co najmniej jedną osobę.",
      },
      fromWeek: {
        label: "Z tygodnia",
        description: "Dowolny dzień tygodnia, z którego bierzesz prace.",
      },
      toWeek: {
        label: "Na tydzień",
        description: "Dowolny dzień tygodnia docelowego.",
      },
      move: {
        label: "Przesuń zamiast kopiować",
        description: "Prace znikają ze starego tygodnia.",
      },
    },
    response: {
      skipped: "Pominięte",
      clashCount: "Prace z kolizją",
      people: "Osoby",
      assignments: "Prace",
      alreadyPlanned: "Już zaplanowane",
      copied: "Skopiowane prace",
    },
    widget: {
      timesHint:
        "Bez godzin przyjmiemy ostatnie z tego projektu, a jeśli ich brak, zwykłe godziny tej osoby.",
      nothingPlanned: "Nic nie zaplanowano",
      planFor: "Zaplanuj pracę dla: {{name}}, {{day}}",
      jobs: "Prace: {{count}}",
      clashes: "Z kolizją: {{count}}",
      myWeek: "Mój tydzień",
      team: "Wszyscy",
      noEmployeeRecord:
        "Twoje konto nie jest powiązane z pracownikiem, więc nie masz własnego tygodnia.",
      noEmployees: "Nie ma jeszcze pracowników.",
      loading: "Wczytywanie tygodnia",
      projectFirst: "Najpierw wybierz projekt.",
      alreadyPlanned: "Było już w planie: {{count}}",
      moved: "Przesunięte: {{count}}",
      copied: "Skopiowane: {{count}}",
      showWeek: "Pokaż ten tydzień",
    },
    errors: {
      range: "Ostatni dzień jest przed pierwszym.",
      rangeTooLong: "Najwyżej {{days}} dni naraz.",
      projectCancelled: "Ten projekt jest anulowany.",
      taskOfProject: "To zadanie należy do innego projektu.",
      employee: "Ta osoba nie jest aktywnym pracownikiem tej firmy.",
      alreadyPlanned: "Ta osoba ma już tę pracę o tej godzinie.",
      sameWeek: "Wybierz dwa różne tygodnie.",
    },
  },
  fields: {
    startTime: {
      label: "Początek",
      description:
        "Kiedy zaczęła się praca. Z początkiem i końcem godziny liczą się same.",
    },
    endTime: {
      label: "Koniec",
      description:
        "Kiedy praca się skończyła. Koniec przed początkiem oznacza następny dzień.",
    },
    breakMinutes: {
      label: "Przerwa (minuty)",
      description: "Niepłatna przerwa między początkiem a końcem.",
    },
    companyId: {
      label: "Firma",
      description: "Firma, do której należy ten rekord.",
    },
    search: {
      label: "Szukaj",
      description: "Szukaj po nazwie, kodzie, kliencie lub opisie.",
      placeholder: "Szukaj",
    },
    scope: {
      label: "Czyje",
      description: "Wpisy wszystkich pracowników albo tylko własne.",
    },
    page: { label: "Strona", description: "Numer strony." },
    pageSize: { label: "Na stronę", description: "Wierszy na stronę." },
    projectId: {
      label: "Projekt",
      description: "Projekt.",
    },
    projectFilter: {
      description: "Pokaż tylko ten projekt.",
    },
    employeeId: {
      label: "Pracownik",
    },
    employeeFilter: {
      description: "Pokaż tylko tego pracownika.",
    },
    partnerFilter: {
      description: "Pokaż tylko projekty tego klienta.",
    },
    managerFilter: {
      description: "Pokaż tylko projekty prowadzone przez tę osobę.",
    },
    name: {
      label: "Nazwa",
      description: "Nazwa projektu.",
      placeholder: "Nowa wersja strony internetowej",
    },
    code: {
      label: "Kod",
      description: "Krótkie oznaczenie, unikalne w obrębie firmy.",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "Klient",
      description: "Komu wystawiana jest faktura za godziny.",
    },
    managerEmployeeId: {
      label: "Kierownik projektu",
      description: "Pracownik odpowiedzialny za projekt.",
    },
    billingMode: {
      label: "Rozliczenie",
      description:
        "Za godziny pracy: faktura obejmuje zarejestrowany czas według stawki. Cena ryczałtowa: faktury za kolejne etapy. Bez fakturowania: czas zostaje do celów wewnętrznych.",
    },
    hourlyRate: {
      label: "Stawka godzinowa",
      description: "Cena sprzedaży za godzinę, netto.",
      placeholder: "90",
    },
    currency: {
      label: "Waluta",
      description: "Waluta stawki i faktur.",
      placeholder: "Waluta firmy",
    },
    fixedPrice: {
      label: "Cena ryczałtowa",
      description: "Uzgodniona cena za cały projekt, netto.",
      placeholder: "12000",
    },
    budgetHours: {
      label: "Budżet (godziny)",
      description: "Liczba godzin zaplanowana na projekt.",
      placeholder: "120",
    },
    startDate: {
      label: "Początek",
      description: "Pierwszy dzień projektu.",
    },
    endDate: {
      label: "Koniec",
      description: "Planowany ostatni dzień.",
    },
    description: {
      label: "Opis",
      description: "Zakres prac i uwagi dla zespołu.",
      placeholder: "Co wchodzi w zakres, a co nie",
    },
    createDimension: {
      label: "Pokazuj przychody i koszty tego projektu w raportach",
      description:
        "Tworzy w księgowości odpowiedni wymiar projektu, aby przychody i koszty można było raportować dla każdego projektu osobno.",
    },
    status: {
      label: "Status",
      description: "Na jakim etapie jest projekt.",
    },
    statusFilter: {
      description: "Pokaż tylko projekty o tym statusie.",
    },
    closeStatus: {
      description:
        "Zakończony, gdy praca została oddana, anulowany, gdy ją przerwano.",
    },
    title: {
      label: "Zadanie",
      description: "Co trzeba zrobić.",
      placeholder: "Zaprojektować stronę główną",
    },
    taskId: {
      label: "Zadanie",
      description: "Zadanie.",
    },
    taskDescription: {
      label: "Szczegóły",
      description: "Wszystko, co osoba przypisana musi wiedzieć.",
      placeholder: "Kryteria odbioru, linki, notatki",
    },
    parentId: {
      label: "Zadanie nadrzędne",
      description:
        "Ustaw to zadanie jako podzadanie innego zadania w projekcie.",
    },
    assigneeEmployeeId: {
      label: "Wykonawca",
      description: "Kto wykonuje pracę.",
    },
    priority: {
      label: "Priorytet",
      description: "Jak pilne jest zadanie.",
    },
    deadline: {
      label: "Termin",
      description: "Dzień, do którego zadanie musi być gotowe.",
    },
    plannedHours: {
      label: "Planowane godziny",
      description: "Ile godzin powinno zająć to zadanie.",
      placeholder: "8",
    },
    taskStatus: {
      label: "Etap",
      description: "Kolumna zadania na tablicy kanban.",
    },
    assigneeLabel: {
      label: "Przypisane do (nazwa)",
      description:
        "Osoba bez karty pracownika albo agent, na przykład asystent AI.",
      placeholder: "np. Release bot",
    },
    tags: {
      label: "Tagi",
      description: "Łączą zadania z różnych projektów: ERP, SEO, wsparcie.",
      placeholder: "Dodaj tag",
    },
    links: {
      label: "Linki",
      description:
        'Jeden w wierszu: adres URL, commit albo numer zgłoszenia. Etykietę dodasz jako "Etykieta | link".',
      placeholder: "https://",
    },
    agent: {
      label: "Agent",
      description:
        "Nazwa agenta AI lub skryptu, który wprowadza zmianę. Zostaw puste, gdy działa człowiek: tylko zmiany ludzi trafiają do Nowe od ludzi.",
      placeholder: "np. Release bot",
    },
    comment: {
      label: "Komentarz",
      description: "Działa Markdown. Każdy przy zadaniu zobaczy go w historii.",
      placeholder: "Napisz komentarz",
    },
    inbox: {
      label: "Pokaż",
      description:
        "Otwarte zadania albo te, które człowiek utworzył, zmienił lub skomentował od ostatniej odpowiedzi agenta.",
    },
    tagFilter: {
      label: "Tag",
      description: "Tylko zadania z tym tagiem.",
      placeholder: "ERP",
    },
    activitySince: {
      label: "Zmienione od",
      description:
        "Tylko zadania utworzone, zmienione lub skomentowane po tym czasie.",
    },
    taskStatusFilter: {
      description: "Pokaż tylko zadania na tym etapie.",
    },
    moveStatus: {
      description:
        "Kolumna, do której trafia zadanie. Przy Gotowe zapisywany jest czas ukończenia.",
    },
    sortOrder: {
      label: "Pozycja",
      description:
        "Pozycja w kolumnie, 0 oznacza samą górę. Puste pole ustawia zadanie na końcu.",
    },
    entryId: {
      label: "Wpis czasu pracy",
      description: "Zarejestrowane godziny.",
    },
    entryProject: {
      description: "Projekt, nad którym przepracowano godziny.",
    },
    entryTask: {
      description: "Zadanie, nad którym przepracowano godziny, jeśli dotyczy.",
    },
    entryEmployee: {
      empty: "Ja",
      description:
        "Kto pracował. Puste pole oznacza Ciebie. Właściciele i administratorzy mogą rejestrować czas za każdego.",
    },
    entryDate: {
      label: "Data",
      updateDescription: "Zostaw pole puste, aby zachować zapisaną datę.",
      description: "Dzień, w którym wykonano pracę. Puste pole oznacza dziś.",
    },
    hours: {
      label: "Godziny",
      description:
        "Przepracowany czas, np. 1,5 dla 90 minut. Maksymalnie 24 na dzień.",
      placeholder: "1,5",
    },
    entryDescription: {
      label: "Wykonana praca",
      description:
        "Przy grupowaniu według zadań opis pracy pojawi się na fakturze dla wpisów bez przypisanego zadania.",
      placeholder: "Makiety strony głównej",
    },
    billable: {
      label: "Do fakturowania",
      description: "Obciąż klienta za te godziny.",
    },
    entryRate: {
      label: "Inna stawka",
      description:
        "Stawka godzinowa tylko dla tych godzin. Puste pole oznacza stawkę projektu.",
      placeholder: "110",
    },
    period: {
      label: "Okres",
      description: "Pokaż godziny z tego okresu.",
    },
    billingState: {
      label: "Rozliczenie",
      description: "Do zafakturowania, już zafakturowane lub bez fakturowania.",
    },
    invoiceMode: {
      label: "Co fakturujemy",
      description:
        "Zarejestrowane godziny przy projektach rozliczanych za godziny, etap przy projektach z ceną ryczałtową.",
    },
    fromDate: { label: "Godziny od" },
    upToDate: {
      label: "Godziny do dnia",
      description: "Obejmuje wpisy do tej daty włącznie.",
    },
    entryIds: {
      label: "Wybrane godziny",
      description: "Zafakturuj tylko te wpisy czasu pracy.",
    },
    grouping: {
      label: "Pozycje faktury",
      description: "Jedna pozycja na zadanie albo jedna na pracownika.",
    },
    taxRate: {
      label: "Stawka VAT",
      description:
        "Wpisz stawkę w procentach, np. 19 dla 19%. Puste pole oznacza domyślną stawkę firmy.",
      placeholder: "np. 19",
    },
    milestoneAmount: {
      label: "Kwota",
      description: "Kwota tego etapu, netto.",
    },
    milestoneDescription: {
      label: "Etap",
      description: "Za co klient płaci tą fakturą.",
      placeholder: "Akceptacja projektu graficznego",
    },
  },
  figures: {
    title: "Projekty w liczbach",
    description:
      "Zadania, godziny, kwoty do zafakturowania i wynik każdego projektu.",
    range: "Okres",
    overdueTasks: "Zaległe zadania",
    invoicedHoursAmount: "Zafakturowano z godzin",
    invoicedHoursHint:
      "Kwota netto pozycji faktur za zarejestrowane godziny, razem ze szkicami.",
    revenueHint: "Otwarte i opłacone faktury minus korekty, w walucie firmy.",
    marginHint: "Zafakturowano netto minus koszt pracowników, w walucie firmy.",
    byProject: "Wyniki projektów",
    hoursWithoutCost:
      "{{hours}} godz. nie ma ustalonego kosztu i nie wchodzi do sumy.",
    documentsWithoutRate:
      "Dokumenty bez kursu waluty, pominięte w sumie: {{count}}.",
  },
  response: {
    workingTimeNotes: "Sprawdź czas pracy",
    customFilters: "Filtry własnych pól",
    custom: "Własne pola",
    customFields: "Definicje własnych pól",
    id: "ID",
    total: "Razem",
    currentPage: "Strona",
    pageSizeApplied: "Na stronę",
    pageCount: "Strony",
    selectedCompanyId: "Firma",
    canWrite: "Może edytować",
    canInvoice: "Może fakturować",
    canChange: "Może zmieniać",
    project: "Projekt",
    task: "Zadanie",
    entry: "Wpis czasu pracy",
    invoice: "Faktura",
    dimensionId: "Miejsce powstawania kosztów",
    hoursLogged: "Zarejestrowane godziny",
    billableHours: "Godziny do fakturowania",
    toInvoiceHours: "Godziny do zafakturowania",
    toInvoiceAmount: "Do zafakturowania",
    invoicedHours: "Zafakturowane godziny",
    invoicedAmount: "Zafakturowano",
    tasksOpen: "Otwarte zadania",
    tasksTotal: "Zadania",
    loggedHours: "Zarejestrowano",
    completedAt: "Ukończono",
    profitability: "Rentowność",
    revenue: "Zafakturowano (netto)",
    cost: "Koszt pracowników",
    margin: "Marża",
    costUnknownHours: "Godziny bez kosztu",
    invoiceId: "Faktura",
    invoiceNumber: "Nr faktury",
    invoiceStatus: "Status faktury",
    invoiceTotal: "Razem",
    createdAt: "Utworzono",
    entryCount: "Wpisy czasu pracy",
    lineCount: "Pozycje faktury",
    netAmount: "Netto",
    taxAmount: "VAT",
    totalHours: "Godziny razem",
    periodStart: "Początek okresu",
    periodEnd: "Koniec okresu",
    billedPeriod: "Okres ujęty na fakturze",
    activityId: "Komentarz",
    statusCounts: "Zadania na etap",
    newFromPeople: "Nowe od zespołu",
    lastActivityAt: "Ostatnia zmiana",
    linkTarget: "Link",
    linkLabel: "Etykieta",
    createdBy: "Utworzył(a)",
    updatedAt: "Zmieniono",
    activityKind: "Rodzaj",
    fromStatus: "Z",
    toStatus: "Do",
    changedFields: "Zmienione pola",
    author: "Autor",
    deletedId: "Usunięto",
  },
  errors: {
    hoursOrTimes: "Wpisz godziny albo początek i koniec.",
    breakWithoutTimes: "Przerwa wymaga początku i końca.",
    startAndEnd: "Wpisz początek i koniec albo żadnego z nich.",
    noTimeWorked: "Po odjęciu przerwy nie zostaje czas pracy.",
    hoursDiffer:
      "Początek, koniec i przerwa dają {{hours}} godz., a nie {{given}}. Zmień czas albo pomiń godziny.",
    timesOverlap: "To nakłada się na pracę z {{date}} od {{start}} do {{end}}.",
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych pól lub są nieprawidłowe.",
    },
    network: {
      title: "Brak połączenia",
      description: "Nie udało się połączyć z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Najpierw się zaloguj",
      description: "Zaloguj się, aby pracować z projektami.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ten rekord nie istnieje lub należy do innej firmy.",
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
      description: "Najpierw zapisz lub odrzuć zmiany.",
    },
    conflict: {
      title: "Teraz to niemożliwe",
      description: "Rekord się zmienił lub koliduje z innym.",
    },
    nameRequired: "Nadaj nazwę swojemu projektowi.",
    titleRequired: "Wpisz tytuł.",
    invalidDates: "Data końcowa jest wcześniejsza niż data początkowa.",
    unknownPartner: "Wybierz kontakt z tej firmy.",
    unknownEmployee: "Wybierz pracownika tej firmy.",
    unknownProject: "Wybierz projekt tej firmy.",
    unknownTask: "Wybierz zadanie z tego projektu.",
    unknownParentTask:
      "Zadanie nadrzędne musi należeć do tego samego projektu.",
    taskCycle:
      "Zadanie nie może być podrzędne wobec siebie ani żadnego ze swoich podzadań.",
    duplicateCode: "Kod {{code}} jest już używany przez {{name}}.",
    hoursToInvoice:
      "Jeszcze {{hours}} godz. do fakturowania czeka na fakturę. Najpierw je zafakturuj lub oznacz jako bez fakturowania.",
    noLinkedEmployee:
      "Twoje konto nie jest powiązane z pracownikiem. Poproś administratora o powiązanie go w sekcji Pracownicy albo wybierz pracownika.",
    employeeInactive: "{{name}} jest w archiwum.",
    rateManagersOnly:
      "Stawkę godzinową przy wpisie mogą ustawić tylko właściciele, administratorzy i kierownik projektu. Zostaw pole puste, a obowiązywać będzie stawka projektu.",
    projectClosed:
      "Projekt {{name}} jest zamknięty. Otwórz go ponownie, aby rejestrować godziny.",
    dayFull:
      "Na {{date}} zarejestrowano już {{logged}} godz. Zmieści się jeszcze najwyżej {{left}}.",
    entryInvoiced:
      "Te godziny są na fakturze {{invoice}}. Aby je zmienić, anuluj tę fakturę.",
    noPartner: "Najpierw przypisz klienta do projektu.",
    notBillable: "Ten projekt nie jest fakturowany.",
    fixedPriceUseMilestone:
      "To projekt z ceną ryczałtową. Zafakturuj etap zamiast godzin.",
    milestoneNeedsFixedPrice:
      "Etapy dotyczą projektów z ceną ryczałtową. Zafakturuj zarejestrowane godziny.",
    milestoneRequired: "Wpisz etap i jego kwotę.",
    nothingToInvoice: "Nie ma już godzin do zafakturowania.",
    selectionNotBillable:
      "Część wybranych godzin jest już zafakturowana, nie podlega fakturowaniu lub pochodzi z innego projektu.",
    noRate: "Najpierw ustaw stawkę godzinową w projekcie lub przy godzinach.",
    alreadyInvoiced:
      "Ktoś w tym samym czasie zafakturował część tych godzin. Twój szkic faktury został anulowany. Odśwież stronę i spróbuj ponownie.",
  },
  projectCreate: {
    title: "Nowy projekt",
    titleShort: "Nowy projekt",
    description:
      "Nazwij projekt i wpisz termin zakończenia, jeśli już go znasz.",
    success: {
      title: "Projekt utworzony",
      description: "Możesz teraz dodać zadania do tego projektu.",
    },
  },
  projectList: {
    title: "Projekty",
    titleShort: "Projekty",
    description:
      "Wszystkie projekty z klientem, kierownikiem, godzinami na tle budżetu i kwotą pozostałą do zafakturowania.",
    success: {
      title: "Projekty wczytane",
      description: "Lista projektów jest aktualna.",
    },
  },
  projectGet: {
    title: "Projekt",
    titleShort: "Projekt",
    description:
      "Jeden projekt: otwarte zadania, godziny na tle budżetu, kwota do zafakturowania, a dla właścicieli, administratorów i księgowych także marża.",
    success: {
      title: "Projekt wczytany",
      description: "Projekt jest aktualny.",
    },
  },
  projectUpdate: {
    title: "Edytuj projekt",
    titleShort: "Edytuj projekt",
    description: "Zmień klienta, kierownika, rozliczenie, budżet lub terminy.",
    success: {
      title: "Projekt zapisany",
      description: "Zmiany zostały zapisane.",
    },
  },
  projectArchive: {
    title: "Zamknij projekt",
    titleShort: "Zamknij projekt",
    description:
      "Oznacz projekt jako zakończony lub anulowany. Godziny do zafakturowania trzeba najpierw rozliczyć.",
    success: {
      title: "Projekt zamknięty",
      description: "Nie można już rejestrować na nim godzin.",
    },
    widget: {
      consequence:
        "Na zamkniętym projekcie nikt nie zarejestruje godzin. Można go otworzyć ponownie, zmieniając jego status.",
    },
  },
  projectInvoice: {
    title: "Utwórz szkic faktury",
    titleShort: "Szkic faktury",
    description:
      "Przygotuj dla klienta szkic z godzin projektu albo etapu rozliczanego ryczałtem.",
    success: {
      title: "Szkic faktury utworzony",
      description:
        "Szkic jest zapisany. Otwórz go, aby sprawdzić kwoty i pozycje. Godziny pozostają w szkicu do wystawienia lub anulowania faktury.",
    },
    widget: {
      openDraft: "Otwórz szkic",
      eligibleHours: "Godziny do ujęcia w tym szkicu",
      sample:
        "Widać pierwsze {{entries}} wpisów. Suma obejmuje wszystkie wpisy do zafakturowania w tym okresie.",
      previewError: "Nie udało się wczytać godzin. Otwórz formularz ponownie.",
      invalidPeriod:
        "Data końcowa musi przypadać w dniu rozpoczęcia lub później.",
      hoursHint:
        "Do szkicu trafią tylko godziny, które nadal można zafakturować. Pusta data oznacza brak ograniczenia z tej strony.",
      milestoneHint:
        "Tworzy szkic faktury z jedną pozycją za etap. Zarejestrowane godziny pozostają bez zmian.",
    },
  },
  taskComment: {
    title: "Skomentuj zadanie",
    titleShort: "Komentarz",
    description:
      "Dodaje komentarz do historii zadania. Wybierz etap, żeby od razu przesunąć zadanie.",
    success: {
      title: "Komentarz dodany",
      description: "Komentarz jest w historii zadania.",
    },
  },
  taskCreate: {
    title: "Nowe zadanie",
    titleShort: "Nowe zadanie",
    description: "Dodaj zadanie do projektu.",
    success: {
      title: "Zadanie utworzone",
      description: "Otwórz zapisane zadanie lub dodaj następne z listy.",
    },
  },
  taskList: {
    title: "Zadania",
    titleShort: "Zadania",
    description:
      "Zadania według etapu na tablicy, według terminu w kalendarzu albo tylko Twoje.",
    success: {
      title: "Zadania wczytane",
      description: "Lista zadań jest aktualna.",
    },
  },
  taskGet: {
    title: "Zadanie",
    titleShort: "Zadanie",
    description:
      "Jedno zadanie z wykonawcą, terminem, godzinami i podzadaniami.",
    success: {
      title: "Zadanie wczytane",
      description: "Zadanie jest aktualne.",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "Podaj czas ostatniej aktualizacji zadania, aby odrzucić zmiany oparte na starszej wersji.",
    title: "Edytuj zadanie",
    titleShort: "Edytuj zadanie",
    description: "Zmień tytuł, wykonawcę, termin lub planowane godziny.",
    success: {
      title: "Zadanie zapisane",
      description: "Zmiany zostały zapisane.",
    },
  },
  taskMove: {
    title: "Przenieś zadanie",
    titleShort: "Przenieś",
    description:
      "Przenieś zadanie na inny etap na tablicy. Przy Gotowe zapisywany jest czas ukończenia.",
    success: {
      title: "Zadanie przeniesione",
      description: "Tablica jest zaktualizowana.",
    },
  },
  timesheetCreate: {
    title: "Zarejestruj czas",
    titleShort: "Zarejestruj czas",
    description: "Zapisz godziny przepracowane nad projektem.",
    success: {
      title: "Godziny zarejestrowane",
      description: "Wliczają się do budżetu i rozliczenia projektu.",
    },
  },
  timesheetList: {
    title: "Ewidencja czasu pracy",
    titleShort: "Ewidencja czasu",
    description:
      "Zarejestrowane godziny według projektu i pracownika: ten tydzień, Twoje własne lub to, co zostało do zafakturowania.",
    success: {
      title: "Godziny wczytane",
      description: "Ewidencja czasu pracy jest aktualna.",
    },
  },
  timesheetUpdate: {
    title: "Popraw godziny",
    titleShort: "Popraw godziny",
    description:
      "Popraw datę, godziny lub opis. Zafakturowanych godzin nie można zmieniać.",
    success: {
      title: "Godziny poprawione",
      description: "Zmiana została zapisana.",
    },
  },
  timesheetDelete: {
    title: "Usuń godziny",
    titleShort: "Usuń godziny",
    description:
      "Usuń godziny wpisane przez pomyłkę. Zafakturowanych godzin nie można zmieniać.",
    success: {
      title: "Godziny usunięte",
      description: "Nie wliczają się już do projektu.",
    },
    widget: {
      consequence: "Godziny zostaną usunięte na stałe.",
    },
  },
  workingTime: {
    breakShort:
      "Przerwa {{taken}} min. Przy pracy ponad {{over}} godz. należy się {{required}} min.",
    dayLong: "{{worked}} godz. pracy, więcej niż {{max}} godz. w ciągu dnia.",
    restShort:
      "{{rested}} godz. odpoczynku od poprzedniego dnia, mniej niż {{required}} godz.",
  },
  widget: {
    timesColumn: "Godziny pracy",
    times: "{{start}}–{{end}}, przerwa {{minutes}} min",
    overdueProjects: "Projekty po terminie",
    projectDeadline: "Termin z projektu",
    overdueWork: "Zadania po terminie",
    minutesLabel: "Minuty",
    minutesHelp: "Podaj liczbę przepracowanych minut, na przykład 45.",
    minutes: "{{minutes}} min",
    useHours: "Wpisz w godzinach",
    useMinutes: "Wpisz w minutach",
    finishTask: "Oznacz jako wykonane",
    taskFinished: "Zadanie „{{title}}” jest gotowe.",
    taskAdded: "Dodano „{{title}}”. Możesz wpisać kolejne zadanie.",
    timeEntered: "{{person}}: {{hours}} dla „{{project}}” zapisane.",
    moreTime: "Więcej: godziny pracy, przerwa, czynność, rozliczenie",
    back: "Wstecz",
    save: "Zapisz",
    edit: "Edytuj",
    delete: "Usuń",
    move: "Przenieś",
    retry: "Spróbuj ponownie",
    loading: "Wczytywanie",
    count: "{{shown}} z {{total}}",
    hours: "{{hours}} godz.",
    hoursOfBudget: "{{logged}} z {{budget}}",
    amountForHours: "{{amount}} za {{hours}}",
    openOfTotal: "{{open}} z {{total}}",
    hoursInEntries: "{{hours}} w {{entries}} wpisach",
    totalHoursIn: "{{hours}} w {{entries}} wpisach",
    billedOn: "Zafakturowano na {{invoice}}",
    costUnknown: "{{hours}} bez kosztu godzinowego pracownika",
    movedTo: "Zadanie jest teraz w kolumnie {{status}}.",
    moveTo: "Przenieś do: {{status}}",
    newProject: "Nowy projekt",
    newTask: "Nowe zadanie",
    logTime: "Zarejestruj czas",
    createInvoice: "Utwórz szkic faktury",
    preparePeriodDraft: "Szkic za ten okres",
    inInvoiceDraft: "W szkicu faktury",
    includedAmount: "W szkicach i fakturach",
    includedHours: "Godziny w szkicach lub fakturach",
    closeProject: "Zamknij projekt",
    cancelTask: "Anuluj zadanie",
    reopen: "Otwórz ponownie",
    openProject: "Otwórz projekt",
    openTask: "Otwórz zadanie",
    openTasks: "Otwórz zadania",
    openTimesheets: "Otwórz ewidencję czasu",
    openInvoice: "Otwórz fakturę",
    tasks: "Zadania",
    timesheets: "Ewidencja czasu",
    subtasks: "Podzadania",
    noTask: "Prace ogólne",
    noInvoices: "Brak faktur.",
    myProjects: "Moje projekty",
    myTasks: "Moje zadania",
    myTime: "Mój czas",
    weekGrid: "Widok tygodnia",
    employeeAndProject: "Pracownik i projekt",
    sectionProject: "Projekt",
    sectionBilling: "Rozliczenie",
    notInvoicedYet: "Brakuje tu {{amount}}, których jeszcze nie zafakturowano.",
    moreTaskActions: "Więcej działań",
    sectionMore: "Więcej danych",
    sectionPlanning: "Planowanie",
    sectionInvoices: "Faktury",
    sectionInvoice: "Faktura",
    sectionTask: "Zadanie",
    sectionTime: "Czas",
    postComment: "Wyślij komentarz",
    quickAdd: "Dodaj zadanie",
    quickAddPlaceholder: "Nazwa zadania",
    quickAddHint:
      "Słowa z # stają się tagami. Zadanie trafia do filtrowanego projektu i etapu, inaczej do Do zrobienia.",
    addSubtask: "Dodaj podzadanie",
    agentAuthor: "{{name}} (agent)",
    someone: "Ktoś",
    activityComment: "{{author}} skomentował(a)",
    activityStatus: "{{author}} przesunął(-ęła) z {{from}} do {{to}}",
    activityUpdated: "{{author}} zmienił(a): {{fields}}",
    activityCreated: "{{author}} utworzył(a) zadanie",
    activityLog: "Historia",
    noActivity: "Jeszcze nic się nie wydarzyło.",
    commentPlaceholder: "Napisz komentarz. Działa Markdown, Ctrl+Enter wysyła.",
    sectionHistory: "Historia",
    noValue: "Brak",
    emptyProjects: "Brak projektów",
    emptyProjectsHint:
      "Załóż projekt dla klienta, aby planować zadania i rejestrować godziny.",
    emptyTasks: "Brak zadań",
    emptyTasksHint:
      "Nadaj nazwę pierwszemu zadaniu. W dodatkowych danych możesz ustawić dla niego osobny termin.",
    emptyTimesheets: "Brak zarejestrowanych godzin",
    emptyTimesheetsHint: "Zarejestruj czas w projekcie albo zmień okres.",
  },
};
