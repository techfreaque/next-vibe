import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "środki trwałe",
    lowValue: "środki niskocenne",
    transfers: "przeniesienia środków",
    counts: "inwentaryzacja środków",
  },
  enums: {
    countStatus: {
      open: "W trakcie spisu",
      approved: "Zatwierdzona",
    },
    countResult: {
      pending: "Jeszcze nie spisane",
      found: "Na miejscu",
      moved: "W innym miejscu",
      damaged: "Uszkodzone",
      missing: "Brak",
      unregistered: "Spoza ewidencji",
    },
    transferSource: {
      transfer: "Przeniesienie",
      count: "Inwentaryzacja",
      edit: "Zmiana karty środka",
    },
    lowValueState: {
      candidate: "Jeszcze niezaksięgowane",
      expensed: "W kosztach",
      capitalized: "Przyjęte do ewidencji ŚT",
    },
  },
  fields: {
    companyId: "Firma",
    assetId: "Środek",
    inventoryNumber: "Nr inwentarzowy",
    name: "Środek",
    acquisitionCost: "Wartość początkowa",
    currency: "Waluta",
    acquiredOn: "Data nabycia",
    location: "Miejsce",
    responsiblePerson: "Osoba odpowiedzialna",
    department: "Dział",
    custodian: "Użytkownik",
    state: "Stan",
    expensedOn: "Zaksięgowano",
    journalEntry: "Dowód księgowy",
    threshold: "Limit środków niskocennych",
    thresholdHelp:
      "Środki do tej kwoty od razu trafiają w koszty i są dalej ewidencjonowane pozabilansowo.",
    thresholdSource: "Limit ustala",
    legalBasis: "Podstawa prawna",
    eventDate: "Data księgowania",
    expenseAccountId: "Konto kosztów",
    clearingAccountId: "Konto, na którym jest zakup",
    clearingAccountHelp:
      "Zwykle konto rozliczenia zakupu środków, na które zaksięgowano fakturę dostawcy.",
    notes: "Uwagi",
    transferDate: "Data przeniesienia",
    toLocation: "Nowe miejsce",
    toResponsible: "Nowa osoba odpowiedzialna",
    toResponsibleHelp:
      "Zostaw puste, a użyjemy imienia i nazwiska nowego użytkownika.",
    toDepartmentId: "Nowy dział",
    toEmployeeId: "Nowy użytkownik",
    reason: "Powód",
    source: "Źródło",
    from: "Skąd",
    to: "Dokąd",
    countDate: "Data spisu",
    countNumber: "Inwentaryzacja",
    scopeLocation: "Tylko to miejsce",
    scopeDepartmentId: "Tylko ten dział",
    status: "Status",
    lineId: "Pozycja",
    result: "Wynik",
    observedLocation: "Gdzie znaleziono",
    note: "Uwaga",
    description: "Opis przedmiotu",
    expected: "Wg ewidencji",
    found: "Znalezione",
    moved: "Przeniesione",
    damaged: "Uszkodzone",
    missing: "Brak",
    unregistered: "Spoza ewidencji",
    pending: "Niespisane",
    missingCost: "Wartość brakujących środków",
    total: "Razem",
    items: "Środki",
    transfers: "Przeniesienia",
    counts: "Inwentaryzacje",
    lines: "Pozycje",
    approvalNote: "Uwaga do zatwierdzenia",
    approvedBy: "Zatwierdzono",
  },
  lowValue: {
    list: {
      title: "Środki niskocenne",
      titleShort: "Niskocenne",
      description:
        "Środki do Twojego limitu: od razu w koszty, a w ewidencji dalej na potrzeby spisu i odpowiedzialności.",
      success: "Środki niskocenne wczytane",
      show: "Pokaż",
      empty: "Brak środków niskocennych",
      emptyMessage:
        "Żaden środek w tej walucie nie mieści się w limicie. Dodaj nowy środek albo podnieś limit.",
      sourceCompany: "Twoja polityka rachunkowości",
      sourceProfile: "Domyślny dla kraju (projekt, sprawdź z księgową)",
      sourceNone: "Nie ustawiono",
      noThreshold:
        "Ta firma nie ma jeszcze limitu środków niskocennych. Ustaw go, żeby przypisać środki.",
      otherCurrency:
        "Środki w innej walucie, bez porównania z limitem: {{count}}",
      expense: "W koszty",
      setPolicy: "Ustaw limit",
    },
    policy: {
      title: "Limit środków niskocennych",
      titleShort: "Ustaw limit",
      description:
        "Twoja polityka rachunkowości: środki do tej kwoty przy zakupie idą w koszty i zostają w ewidencji pozabilansowej.",
      success: "Limit zapisany",
      submit: "Zapisz limit",
    },
    expense: {
      title: "Środek niskocenny w koszty",
      titleShort: "W koszty",
      description:
        "Księguje całą wartość jednym zapisem na konto kosztów. Środek zostaje w ewidencji na potrzeby spisu i odpowiedzialności, ale nie jest amortyzowany.",
      success: "Zaksięgowano w koszty",
      submit: "Zaksięguj koszt",
      replay: "Już zaksięgowano wcześniej",
    },
  },
  transfers: {
    list: {
      title: "Przeniesienia środków",
      titleShort: "Przeniesienia",
      description:
        "Kto miał który środek, gdzie i od kiedy: każde przeniesienie między miejscami, osobami i działami.",
      success: "Przeniesienia wczytane",
      show: "Pokaż",
      empty: "Brak przeniesień",
      emptyMessage: "Przenieś środek, a zacznie się jego historia.",
      newTransfer: "Przenieś środek",
    },
    create: {
      title: "Przenieś środek",
      titleShort: "Przenieś",
      description:
        "Przekazuje środek do innego miejsca, innej osoby lub działu. Stare i nowe przypisanie zostają w historii.",
      success: "Środek przeniesiony",
      submit: "Przenieś",
    },
  },
  counts: {
    list: {
      title: "Inwentaryzacja środków trwałych",
      titleShort: "Inwentaryzacje",
      description:
        "Spis z natury środków trwałych: co znaleziono, co się przeniosło, czego brakuje.",
      success: "Inwentaryzacje wczytane",
      show: "Pokaż",
      empty: "Brak inwentaryzacji",
      emptyMessage:
        "Rozpocznij spis i porównaj ewidencję ze stanem na miejscu.",
      newCount: "Rozpocznij spis",
      open: "Otwórz",
    },
    create: {
      title: "Rozpocznij inwentaryzację",
      titleShort: "Rozpocznij spis",
      description:
        "Wypisuje wszystkie środki z ewidencji na dzień spisu (albo jedno miejsce lub dział), żeby odhaczyć je na miejscu.",
      success: "Spis rozpoczęty",
      submit: "Rozpocznij spis",
    },
    detail: {
      title: "Inwentaryzacja",
      titleShort: "Spis",
      description:
        "Odhacz każdy środek i zatwierdź spis, gdy wszystkie pozycje są gotowe.",
      success: "Spis wczytany",
      record: "Zapisz",
      addFind: "Dodaj przedmiot spoza ewidencji",
      approve: "Zatwierdź spis",
      retire: "Wycofaj",
      allCounted:
        "Wszystkie pozycje są spisane. Zatwierdź spis, żeby wprowadzić przeniesienia.",
      pendingLeft: "Pozycje do spisania: {{count}}",
      missingHint:
        "Brakujące środki zostają w ewidencji, dopóki nie wycofasz ich z podaniem powodu.",
      approvedOn: "Zatwierdzono {{date}}",
    },
    record: {
      title: "Zapisz wynik spisu",
      titleShort: "Zapisz",
      description:
        "Co zastałeś przy tym środku? Dla przedmiotu spoza ewidencji zostaw pozycję pustą i go opisz.",
      success: "Wynik zapisany",
      submit: "Zapisz wynik",
    },
    approve: {
      title: "Zatwierdź inwentaryzację",
      titleShort: "Zatwierdź",
      description:
        "Zamyka spis. Środki znalezione gdzie indziej trafiają do zapisanego miejsca, brakujące są wypisane do wycofania.",
      success: "Spis zatwierdzony",
      submit: "Zatwierdź",
      moved: "Przeniesione do nowego miejsca: {{count}}",
      skipped:
        "Pominięte, bo środek przeniesiono po rozpoczęciu spisu: {{count}}",
    },
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Niektórych pól brakuje albo są nieprawidłowe.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, żeby pracować z ewidencją środków trwałych.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Do tego potrzebujesz w tej firmie roli księgowego, administratora lub właściciela.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Tego środka lub spisu nie ma w tej firmie.",
    },
    server: {
      title: "Coś poszło nie tak",
      description: "Nie udało się zaktualizować ewidencji. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Stało się coś nieoczekiwanego. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz zmiany, które nie są jeszcze zapisane.",
    },
    conflict: {
      title: "Teraz się nie da",
      description:
        "Rekord się zmienił albo ma inny status. Odśwież i spróbuj ponownie.",
    },
    noThreshold: "Najpierw ustaw limit środków niskocennych dla tej firmy.",
    aboveThreshold:
      "Ten środek kosztuje więcej niż limit środków niskocennych.",
    currencyMismatch: "Środek jest w innej walucie niż limit.",
    notAcquired:
      "W koszty jako niskocenny można dać tylko środek, którego jeszcze nie oddano do używania.",
    alreadyPosted: "Ten środek ma już przyjęcie do ewidencji lub inny zapis.",
    periodClosed: "Data księgowania wypada w zamkniętym okresie.",
    accountsInvalid: "Wybierz dwa różne, aktywne konta księgowe tej firmy.",
    journalPostFailed: "Nie udało się zaksięgować zapisu.",
    retired: "Wycofanego środka nie można przenieść.",
    nothingChanged: "Zmień przynajmniej miejsce, osobę albo dział.",
    dateBeforeAcquired: "Data jest wcześniejsza niż nabycie środka.",
    dateBeforeLastTransfer:
      "Data jest wcześniejsza niż ostatnie przeniesienie środka.",
    dateInFuture: "Data nie może być z przyszłości.",
    departmentInvalid: "Wybierz aktywny dział tej firmy.",
    employeeInvalid: "Wybierz aktywnego pracownika tej firmy.",
    countClosed: "Ten spis jest już zatwierdzony.",
    pendingLines: "Przed zatwierdzeniem spisz wszystkie pozycje.",
    lineInvalid: "Wybierz pozycję tego spisu.",
    descriptionRequired: "Opisz znaleziony przedmiot.",
    observedLocationRequired: "Podaj, gdzie znaleziono środek.",
    unregisteredNoLine:
      "Przedmiot spoza ewidencji nie ma pozycji: zostaw pozycję pustą.",
    noAssetsInScope: "Żaden środek w ewidencji nie pasuje do tego spisu.",
  },
};
