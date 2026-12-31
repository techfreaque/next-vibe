import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lostCount: "Przegrane transakcje",
    wonCount: "Wygrane transakcje",
  },
  category: "CRM",
  inquiry: {
    home: "Potencjalni klienci",
    newInquiry: "Zapisz nowe zapytanie",
    saveInquiry: "Zapisz zapytanie",
    inquirySaved: "Zapytanie zapisane",
    inquiryNext: "Otwórz zapytanie, aby zaplanować kolejną rozmowę.",
    scheduleCall: "Zaplanuj rozmowę",
    tomorrow: "Jutro",
    recordCall: "Zanotuj rozmowę",
    callNote: "Co ustaliliście?",
    callNoteExample: "Na przykład: chce poznać cenę 20 krzeseł.",
    nextCall: "Następny telefon",
    nextCallHint: "Zostaw puste, jeśli nie trzeba dzwonić ponownie.",
    callSaved: "Rozmowa zapisana",
    callDate: "Następny telefon {{date}}.",
    noNextCall: "Nie zaplanowano kolejnego telefonu.",
    todayCalls: "Do kogo dziś zadzwonić",
    allInquiries: "Wszystkie zapytania",
    allActivities: "Wszystkie zadania",
    filters: "Filtry raportu",
    possibleSalesHint: "Suma szacowanych kwot wszystkich otwartych zapytań.",
    likelySalesHint:
      "Każda kwota liczy się proporcjonalnie do szansy na przyjęcie oferty.",
    openInquiries: "Otwarte zapytania",
  },
  tags: {
    crm: "CRM",
    pipeline: "Lejek sprzedaży",
    opportunity: "Szansa sprzedaży",
    activity: "Aktywność",
    stage: "Etap",
    report: "Raport",
  },
  enums: {
    opportunityStatus: {
      open: "Otwarta",
      won: "Wygrana",
      lost: "Przegrana",
    },
    activityKind: {
      call: "Telefon",
      email: "E-mail",
      meeting: "Spotkanie",
      todo: "Zadanie",
    },
    activityDue: {
      overdue: "Zaległe",
      today: "Na dziś",
      week: "Na ten tydzień",
    },
  },
  stages: {
    new: "Nowa",
    qualified: "Zweryfikowana",
    proposal: "Oferta wysłana",
    negotiation: "Negocjacje",
    won: "Wygrana",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych wartości albo są poza zakresem.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, żeby pracować z lejkiem sprzedaży.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono szansy sprzedaży",
      description:
        "Ta szansa sprzedaży nie istnieje albo należy do innej firmy.",
    },
    conflict: {
      title: "Teraz się nie da",
      description:
        "Ktoś w międzyczasie zmienił ten rekord. Odśwież go i spróbuj ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się zapisać zmiany. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    network: {
      title: "Brak połączenia",
      description: "Sprawdź połączenie z internetem i spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    noCompany: "Najpierw załóż firmę albo dołącz do istniejącej.",
    stageNotFound: "Ten etap nie istnieje albo należy do innej firmy.",
    activityNotFound: "Ta aktywność nie istnieje albo należy do innej firmy.",
    stageInUse:
      "Na tym etapie są jeszcze otwarte szanse sprzedaży. Najpierw przenieś je na inny etap.",
    lastStage: "W lejku musi zostać przynajmniej jeden aktywny etap.",
    reorderMismatch: "Podaj każdy aktywny etap dokładnie raz.",
    stageNameRequired: "Nadaj etapowi nazwę.",
    invalidReference: "Etap, opiekun albo kontakt nie należy do tej firmy.",
    lostReasonRequired: "Napisz, dlaczego szansa sprzedaży przepadła.",
    notOpen:
      "Zamkniętej szansy sprzedaży nie można przenieść. Najpierw otwórz ją ponownie.",
    alreadyOpen: "Ta szansa sprzedaży jest już otwarta.",
    alreadyWon: "Ta szansa sprzedaży jest już wygrana.",
    alreadyLost: "Ta szansa sprzedaży jest już oznaczona jako przegrana.",
    quoteExists: "Ta szansa sprzedaży ma już ofertę.",
    quoteNeedsCustomer:
      "Oferta potrzebuje klienta. Najpierw wpisz nazwę firmy, osobę kontaktową albo e-mail.",
    alreadyDone: "Ta aktywność jest już wykonana.",
    invalidPeriod: "Data początkowa nie może być późniejsza niż data końcowa.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, której lejkiem sprzedaży się zajmujesz.",
      placeholder: "Wybierz firmę",
    },
    search: {
      label: "Szukaj",
      description: "Szansa sprzedaży, klient lub kwota",
      placeholder: "Szansa sprzedaży, klient lub kwota",
    },
    activitySearch: {
      description:
        "Wyszukaj działanie po temacie, nazwie szansy sprzedaży lub notatce.",
      placeholder: "Działanie, szansa sprzedaży lub notatka",
    },
    stageId: {
      first: "Pierwszy etap",
      label: "Etap",
      description: "Etap w lejku sprzedaży.",
      placeholder: "Wybierz etap",
    },
    status: {
      label: "Status",
      description: "Otwarta, wygrana albo przegrana.",
      placeholder: "Dowolny status",
    },
    mine: {
      label: "Tylko moje",
      description: "Tylko to, co jest przypisane do Ciebie.",
    },
    ownerUserId: {
      self: "Ja",
      unassigned: "Nikt",
      label: "Handlowiec",
      description:
        "Kto prowadzi tę szansę sprzedaży. Musi być członkiem firmy.",
      placeholder: "Wybierz handlowca",
    },
    page: {
      label: "Strona",
      description: "Numer strony.",
    },
    pageSize: {
      label: "Na stronę",
      description: "Liczba wierszy na stronę.",
    },
    opportunityId: {
      label: "Szansa sprzedaży",
      description: "Szansa sprzedaży.",
      placeholder: "Wybierz szansę sprzedaży",
    },
    title: {
      label: "Szansa sprzedaży",
      description: 'Co chcesz sprzedać, np. "20 krzeseł biurowych".',
      placeholder: "20 krzeseł biurowych dla Przykład sp. z o.o.",
    },
    partnerId: {
      label: "Klient",
      description:
        "Istniejący kontakt. Zostaw puste dla nowego potencjalnego klienta.",
      placeholder: "Wybierz kontakt",
    },
    contactName: {
      label: "Osoba kontaktowa",
      description: "Z kim rozmawiasz.",
      placeholder: "Anna Kowalska",
    },
    companyName: {
      label: "Firma klienta",
      description: "Nazwa firmy potencjalnego klienta.",
      placeholder: "Przykład sp. z o.o.",
    },
    email: {
      label: "E-mail",
      description: "E-mail osoby kontaktowej.",
      placeholder: "anna@example.com",
    },
    phone: {
      label: "Telefon",
      description: "Numer telefonu osoby kontaktowej.",
      placeholder: "+48 22 123 45 67",
    },
    expectedRevenue: {
      description: "Kwota netto, którą planujesz zafakturować.",
      placeholder: "4800",
    },
    currency: {
      label: "Waluta",
      description: "Waluta spodziewanego przychodu.",
      placeholder: "Waluta firmy",
    },
    probability: {
      label: "Prawdopodobieństwo (%)",
      description:
        "Szansa na wygraną od 0 do 100. Puste pole bierze wartość z etapu.",
      placeholder: "25",
    },
    expectedCloseDate: {
      label: "Planowane zamknięcie",
      description: "Kiedy spodziewasz się decyzji.",
      placeholder: "Wybierz datę",
    },
    source: {
      label: "Źródło",
      description: "Skąd przyszedł lead, np. targi albo strona internetowa.",
      placeholder: "Strona internetowa",
    },
    tags: {
      label: "Tagi",
      description: "Krótkie etykiety do sortowania i wyszukiwania.",
      placeholder: "Dodaj tag",
    },
    description: {
      label: "Notatki",
      description: "Wewnętrzne notatki o transakcji.",
      placeholder: "Dostawa musi być przed marcem.",
    },
    lostReason: {
      label: "Powód przegranej",
      description: "Dlaczego klient odmówił.",
      placeholder: "Za wysoka cena",
    },
    name: {
      label: "Nazwa etapu",
      description: "Wyświetla się jako kolumna w lejku.",
      placeholder: "Demo umówione",
    },
    stageProbability: {
      label: "Prawdopodobieństwo (%)",
      description:
        "Prawdopodobieństwo, które dostają szanse sprzedaży po wejściu na ten etap.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Etap wygranej",
      description:
        "Szansa sprzedaży przeniesiona tutaj zostaje oznaczona jako wygrana.",
    },
    isFolded: {
      label: "Zwinięty",
      description: "Pokazuj kolumnę zwiniętą na tablicy kanban.",
    },
    stageIds: {
      label: "Kolejność etapów",
      description:
        "Identyfikatory wszystkich aktywnych etapów w nowej kolejności.",
    },
    activityId: {
      label: "Aktywność",
      description: "Aktywność.",
      placeholder: "Wybierz aktywność",
    },
    kind: {
      label: "Rodzaj",
      description: "Telefon, e-mail, spotkanie albo zadanie.",
      placeholder: "Wybierz rodzaj",
    },
    summary: {
      label: "Temat",
      description: "Co trzeba zrobić.",
      placeholder: "Zadzwonić w sprawie oferty",
    },
    note: {
      label: "Notatka",
      description: "Szczegóły dla osoby, która to zrobi.",
      placeholder: "Zapytać o termin dostawy.",
    },
    dueDate: {
      label: "Termin",
      description: "Do kiedy trzeba to zrobić.",
      placeholder: "Wybierz datę",
    },
    assignedUserId: {
      self: "Przypisz do mnie",
      unassigned: "Bez przypisania",
      label: "Przypisane do",
      description: "Członek firmy, który to zrobi. Puste oznacza Ciebie.",
      placeholder: "Wybierz osobę",
    },
    due: {
      label: "Termin",
      description: "Zaległe, na dziś albo na ten tydzień.",
      placeholder: "Dowolny termin",
    },
    includeDone: {
      label: "Pokaż wykonane",
      description: "Pokazuj też zakończone aktywności.",
    },
    from: {
      label: "Od",
      description:
        "Pierwszy dzień okresu dla wygranych i przegranych transakcji.",
      placeholder: "Wybierz datę",
    },
    to: {
      label: "Do",
      description:
        "Ostatni dzień okresu dla wygranych i przegranych transakcji.",
      placeholder: "Wybierz datę",
    },
  },
  response: {
    platform: "Klienci ze strony",
    id: "ID",
    canWrite: "Może edytować",
    total: "Razem",
    title: "Szansa sprzedaży",
    customer: "Klient",
    stageName: "Etap",
    status: "Status",
    expectedRevenue: "Szacowana wartość zamówienia",
    weightedRevenue: "Prognoza (wartość × szansa sprzedaży)",
    currency: "Waluta",
    probability: "Prawdopodobieństwo (%)",
    expectedCloseDate: "Planowane zamknięcie",
    ownerName: "Handlowiec",
    nextActivityDate: "Następna aktywność",
    nextActivityOverdue: "Zaległe",
    estimateId: "Oferta",
    revenueTotals: "Łączna szacowana wartość zamówień",
    weightedTotals: "Prognoza według szans sprzedaży",
    stageCounts: "Szanse sprzedaży na etap",
    stageTotals: "Szacowana wartość szans na etap",
    stages: "Etapy",
    stage: "Etap",
    name: "Nazwa",
    sequence: "Kolejność",
    isWonStage: "Etap wygranej",
    isFolded: "Zwinięty",
    openCount: "Otwarte szanse sprzedaży",
    opportunity: "Szansa sprzedaży",
    activity: "Aktywność",
    activities: "Aktywności",
    kind: "Rodzaj",
    summary: "Temat",
    note: "Notatka",
    dueDate: "Termin",
    assignedName: "Przypisane do",
    doneAt: "Wykonano",
    opportunityTitle: "Szansa sprzedaży",
    contactName: "Osoba kontaktowa",
    companyName: "Firma klienta",
    email: "E-mail",
    phone: "Telefon",
    source: "Źródło",
    tags: "Tagi",
    description: "Notatki",
    lostReason: "Powód przegranej",
    wonAt: "Wygrana dnia",
    lostAt: "Przegrana dnia",
    createdAt: "Utworzono",
    estimateNumber: "Numer oferty",
    estimateStatus: "Status oferty",
    estimateTotal: "Wartość oferty",
    partnerCreated: "Kontakt utworzony",
    count: "Liczba",
    wonCount: "Wygrane",
    lostCount: "Przegrane",
    winRate: "Skuteczność (%)",
    avgDaysToWin: "Średnio dni do wygranej",
    wonRevenue: "Przychód z wygranych",
    byStage: "Otwarty lejek według etapów",
    byOwner: "Transakcje według handlowców",
    periodFrom: "Od",
    periodTo: "Do",
  },
  stageList: {
    title: "Etapy lejka sprzedaży",
    titleShort: "Etapy",
    description:
      "Kolumny Twojego lejka z kolejnością i prawdopodobieństwem wygranej.",
    success: {
      title: "Etapy wczytane",
      description: "Etapy Twojego lejka są aktualne.",
    },
    widget: {
      empty: "Nie ma jeszcze etapów.",
      add: "Dodaj etap",
      reorder: "Zmień kolejność",
      edit: "Edytuj",
      archive: "Archiwizuj",
      wonBadge: "Etap wygranej",
      foldedBadge: "Zwinięty",
      openCount: "Otwarte: {{count}}",
      moveUp: "Przesuń wyżej",
      moveDown: "Przesuń niżej",
    },
  },
  stageCreate: {
    title: "Dodaj etap",
    titleShort: "Dodaj etap",
    description: "Dodaj kolumnę do swojego lejka.",
    success: {
      title: "Etap dodany",
      description: "Etap jest już widoczny w lejku.",
    },
  },
  stageUpdate: {
    title: "Edytuj etap",
    titleShort: "Edytuj etap",
    description: "Zmień nazwę etapu albo jego prawdopodobieństwo.",
    success: {
      title: "Etap zapisany",
      description: "Zmiany zostały zapisane.",
    },
  },
  stageReorder: {
    title: "Zmień kolejność etapów",
    titleShort: "Kolejność",
    description: "Ustal kolejność kolumn w lejku.",
    success: {
      title: "Kolejność zapisana",
      description: "Lejek pokazuje etapy w nowej kolejności.",
    },
  },
  stageArchive: {
    title: "Archiwizuj etap",
    titleShort: "Archiwizuj",
    description:
      "Usuwa etap z lejka. Da się to zrobić tylko wtedy, gdy nie ma na nim żadnej otwartej szansy sprzedaży.",
    success: {
      title: "Etap zarchiwizowany",
      description: "Etap nie jest już widoczny w lejku.",
    },
    widget: {
      consequence:
        "Kolumna zniknie z lejka. Wygrane i przegrane szanse sprzedaży zachowają swoją historię.",
    },
  },
  opportunityCreate: {
    title: "Nowa szansa sprzedaży",
    titleShort: "Nowa",
    description: "Dodaj transakcję do swojego lejka.",
    success: {
      title: "Szansa sprzedaży dodana",
      description: "Jest już widoczna w Twoim lejku.",
    },
  },
  opportunityList: {
    title: "Lejek sprzedaży",
    titleShort: "Lejek",
    description:
      "Otwarte transakcje według etapów, ze spodziewanym i ważonym przychodem oraz następną aktywnością.",
    success: {
      title: "Lejek wczytany",
      description: "Twój lejek sprzedaży jest aktualny.",
    },
    widget: {
      presetMine: "Mój lejek",
      presetWon: "Wygrane",
      presetLost: "Przegrane",
      empty: "Nie ma jeszcze szans sprzedaży.",
      emptyHint: "Dodaj pierwszą transakcję i ruszaj ze sprzedażą.",
      noCompany:
        "Załóż firmę albo dołącz do istniejącej, żeby korzystać z CRM.",
      noActivity: "Brak zaplanowanej aktywności",
      kanban: "Kanban",
      list: "Lista",
    },
  },
  opportunityGet: {
    title: "Szansa sprzedaży",
    titleShort: "Szansa",
    description:
      "Jedna transakcja z etapem, klientem, przychodem, aktywnościami i ofertą.",
    success: {
      title: "Szansa sprzedaży wczytana",
      description: "Szansa sprzedaży jest aktualna.",
    },
    widget: {
      nextQuote: "Wyślij klientowi ofertę. Kontakt i tytuł są już wpisane.",
      nextSend: "Klient nie ma jeszcze oferty.",
      nextAnswer: "Klient ma ofertę. Zgodził się?",
      select: "Otwórz",
      edit: "Edytuj",
      markWon: "Oznacz jako wygraną",
      markLost: "Oznacz jako przegraną",
      reopen: "Otwórz ponownie",
      createQuote: "Nowa oferta",
      openQuote: "Otwórz ofertę",
      scheduleActivity: "Zaplanuj aktywność",
      markDone: "Zrobione",
      deal: "Transakcja",
      customer: "Klient",
      quote: "Oferta",
      activities: "Aktywności",
      noActivities: "Nic nie zaplanowano. Zaplanuj kolejny krok.",
      noValue: "Nie podano",
      overdue: "Zaległe",
      moveFailed: "Nie udało się zmienić etapu.",
    },
  },
  opportunityUpdate: {
    title: "Edytuj szansę sprzedaży",
    titleShort: "Edytuj",
    description: "Zmień transakcję, klienta albo przychód.",
    success: {
      title: "Szansa sprzedaży zapisana",
      description: "Zmiany zostały zapisane.",
    },
  },
  opportunityMove: {
    title: "Przenieś na etap",
    titleShort: "Przenieś",
    description:
      "Przenosi szansę sprzedaży na inny etap. Obowiązuje prawdopodobieństwo etapu, chyba że ustawisz własne.",
    success: {
      title: "Etap zmieniony",
      description: "Szansa sprzedaży jest już na nowym etapie.",
    },
  },
  opportunityWon: {
    title: "Oznacz jako wygraną",
    titleShort: "Wygrana",
    description: "Zamknij transakcję jako wygraną.",
    success: {
      title: "Transakcja wygrana",
      description: "Szansa sprzedaży jest oznaczona jako wygrana.",
    },
    widget: {
      consequence:
        "Szansa sprzedaży trafi na etap wygranej z prawdopodobieństwem 100 %.",
    },
  },
  opportunityLost: {
    title: "Oznacz jako przegraną",
    titleShort: "Przegrana",
    description: "Zamknij transakcję jako przegraną i zapisz powód.",
    success: {
      title: "Oznaczono jako przegraną",
      description: "Szansa sprzedaży jest zamknięta jako przegrana.",
    },
    widget: {
      consequence:
        "Szansa sprzedaży wypadnie z otwartego lejka. Możesz ją później otworzyć ponownie.",
    },
  },
  opportunityReopen: {
    title: "Otwórz ponownie",
    titleShort: "Otwórz ponownie",
    description:
      "Przywraca wygraną albo przegraną szansę sprzedaży do otwartego lejka.",
    success: {
      title: "Otwarta ponownie",
      description: "Szansa sprzedaży znów jest otwarta.",
    },
    widget: {
      consequence:
        "Szansa sprzedaży znów będzie otwarta na swoim etapie. Wygrana wraca na ostatni etap przed wygraną.",
    },
  },
  opportunityQuote: {
    title: "Nowa oferta",
    titleShort: "Oferta",
    description:
      "Tworzy szkic oferty dla tej szansy sprzedaży. Jeśli nie ma powiązanego kontaktu, powstanie on z danych klienta.",
    success: {
      title: "Oferta utworzona",
      description: "Szkic oferty jest powiązany z szansą sprzedaży.",
    },
    widget: {
      consequence:
        "Tworzy szkic oferty dla klienta. Pozycje dodasz i ofertę wyślesz bezpośrednio z oferty.",
    },
  },
  activityCreate: {
    title: "Zaplanuj aktywność",
    titleShort: "Zaplanuj",
    description: "Zaplanuj kolejny krok przy szansie sprzedaży.",
    success: {
      title: "Aktywność zaplanowana",
      description:
        "Widać ją przy szansie sprzedaży i na Twojej liście aktywności.",
    },
  },
  activityList: {
    title: "Aktywności",
    titleShort: "Aktywności",
    description: "Telefony, e-maile, spotkania i zadania z całego lejka.",
    success: {
      title: "Aktywności wczytane",
      description: "Twoje aktywności są aktualne.",
    },
    widget: {
      presetOverdue: "Moje zaległe",
      presetToday: "Dziś",
      presetWeek: "Ten tydzień",
      empty: "Brak pasujących aktywności.",
      markDone: "Zrobione",
    },
  },
  activityDone: {
    title: "Oznacz aktywność jako wykonaną",
    titleShort: "Zrobione",
    description: "Zapisz, że aktywność się odbyła.",
    success: {
      title: "Aktywność wykonana",
      description: "Trafia do historii szansy sprzedaży.",
    },
  },
  activityUpdate: {
    title: "Edytuj aktywność",
    titleShort: "Edytuj",
    description: "Zmień rodzaj, temat, termin albo osobę przypisaną.",
    success: {
      title: "Aktywność zapisana",
      description: "Zmiany zostały zapisane.",
    },
  },
  pipelineReport: {
    figures: "Wskaźniki lejka sprzedaży",
    period: "Okres raportu",
    allSalespeople: "Wszyscy sprzedawcy",
    title: "Analiza lejka sprzedaży",
    titleShort: "Analiza",
    description:
      "Otwarty lejek według etapów, wygrane i przegrane transakcje w okresie, skuteczność i liczba dni do wygranej, dla każdego handlowca.",
    success: {
      title: "Analiza wczytana",
      description: "Liczby wyliczono z Twoich szans sprzedaży.",
    },
    widget: {
      platformTitle: "Klienci ze strony",
      platformHint:
        "Liczone z prawdziwych płatności: każde konto, które w okresie rozpoczęło płatność, zapłaciło pierwszy raz lub zrezygnowało.",
      platformStarted: "Rozpoczęte płatności",
      platformNewCustomers: "Nowi płacący klienci",
      platformOpen: "Czeka na płatność",
      platformAbandoned: "Porzucone płatności",
      platformRevenue: "Sprzedaż przez stronę",
      openPipeline: "Otwarty lejek",
      closed: "Zamknięte w okresie",
      noOwner: "Nieprzypisane",
      empty: "Nie ma jeszcze szans sprzedaży.",
      days: "Dni: {{days}}",
    },
  },
  widget: {
    sectionMore: "Więcej danych",
    back: "Wstecz",
    cancel: "Anuluj",
    save: "Zapisz",
    create: "Utwórz",
    confirm: "Potwierdź",
    openOpportunity: "Otwórz szansę sprzedaży",
    openPipeline: "Otwórz lejek",
    noValue: "Nie podano",
  },
};
