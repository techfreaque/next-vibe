import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Zaplanowane",
      held: "Wstrzymane",
      inBatch: "W przelewach zbiorczych",
      awaitingBank: "Zapłacono, czeka na wyciąg",
    },
    dateSource: {
      dueDate: "Termin płatności",
      discount: "Termin skonta",
      manual: "Ustawione ręcznie",
      billDate: "Data rachunku",
    },
  },
  tags: {
    bills: "rachunki dostawców",
    paymentPlan: "plan płatności",
  },
  plan: {
    payDue: "Zapłać rachunki na dziś",
    noDueDate: "Brak terminu płatności",
    batchAmountHint:
      "Kwota pochodzi z bieżącego planu. Otwórz paczkę płatności, by zobaczyć zapisaną kwotę.",
    title: "Plan płatności",
    titleShort: "Plan płatności",
    description:
      "Kiedy i ile płacisz za każdy otwarty rachunek dostawcy. Rachunki ze skontem idą w ostatnim dniu skonta, reszta w terminie płatności.",
    success: "Plan płatności wczytany",
    release: "Utwórz paczkę przelewów",
    batches: "Paczki przelewów",
    empty: "Nic do zapłaty",
    emptyMessage:
      "Nie ma otwartych przyjętych ani zaakceptowanych rachunków dostawców.",
    addIban: "Dodaj konto bankowe",
  },
  schedule: {
    title: "Zmień płatność",
    titleShort: "Zmień",
    description:
      "Przesuń dzień zapłaty, zapłać tylko część albo wstrzymaj rachunek. Puste pole zostaje bez zmian.",
    success: "Zapisano",
    submit: "Zapisz",
  },
  release: {
    noPayingAccountHint: "Wpisz IBAN raz. Każda paczka go użyje.",
    noPayingAccount: "Twoja firma nie ma rachunku do przelewów",
    paidEarly: "Zaplanowano na {{date}}, w tej paczce wyjdzie wcześniej",
    plannedFor: "Zaplanowano na {{date}}",
    nothing: "Do tego dnia nie można zapłacić żadnego rachunku",
    nothingHint:
      "Rachunek musi być zaakceptowany i zaplanowany do tego dnia, a dostawca musi mieć konto bankowe.",
  },
  sums: {
    open: "Jesteś winien dostawcom",
    due: "Z tego do {{date}} gotowe i jeszcze bez zlecenia",
    inBatch: "Z tego już w paczce przelewów",
    held: "Z tego wstrzymane",
    awaitingBank: "Z tego zapłacone według dowodu, brakuje operacji bankowej",
    later: "Z tego zaplanowane na później",
    discounts: "Skonto, które oszczędzasz",
    overdue: "Po terminie, już ujęte wyżej",
    openShort: "Jesteś winien dostawcom {{amount}}",
    blocked: "Z tego najpierw do wyjaśnienia",
    asOf: "Stan na {{date}}",
  },
  fields: {
    acceptWarning: "Ostrzeżenie, które jest w porządku",
    acceptWarningHint:
      "Zapisuje, że sprawdziłeś to ostrzeżenie do faktury i tak ma być.",
    payingAccount: "Z rachunku",
    untilDay: "Do {{date}}",
    companyId: "Firma",
    until: "Planuj do",
    untilHint:
      "Pokazuje rachunki do zapłaty do tego dnia. Puste oznacza cztery tygodnie naprzód.",
    totals: "Sumy",
    days: "Widoczne faktury według dnia płatności",
    bills: "Rachunki",
    billId: "Rachunek",
    plannedDate: "Zapłać dnia",
    plannedDateHint: "Dzień, w którym przelew ma wyjść.",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Kwota do zapłaty",
    plannedAmountHint:
      "Do płatności częściowej. Puste płaci całą otwartą kwotę.",
    onHold: "Wstrzymaj",
    onHoldHint:
      "Wstrzymany rachunek nie trafia do żadnej paczki, dopóki go nie odblokujesz.",
    holdReason: "Powód wstrzymania",
    note: "Notatka",
    reset: "Wróć do automatu",
    resetHint:
      "Usuwa Twoje zmiany; plan znów bierze termin płatności albo termin skonta.",
    currency: "Waluta",
    batchNumber: "Paczka przelewów",
    billCount: "Rachunki",
    executionDate: "Data realizacji",
    isOverdue: "Po terminie",
    isOverdueHint:
      "Każdy otwarty rachunek po terminie, także w przelewach zbiorczych lub wstrzymany.",
    amount: "Kwota",
    supplier: "Dostawca",
    billNumber: "Numer rachunku",
    dueDate: "Termin",
    open: "Do zapłaty",
    dateSource: "Skąd ten dzień",
    status: "Status",
    blocked: "Najpierw wyjaśnij",
    blockedHint:
      "Faktury, których nie można zapłacić bez wyjaśnienia: niezatwierdzone albo z błędnym kontem lub kwotą. Bez faktur wstrzymanych i tych w zleceniu płatności.",
    changedRunHint:
      "Paczka, którą zmieniasz: jej faktury liczą się jako wolne.",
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
      description: "Zaloguj się, żeby kontynuować.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Do zmiany planu płatności potrzebujesz w tej firmie roli księgowego, administratora lub właściciela.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ten rachunek lub firma nie istnieje.",
    },
    server: {
      title: "Coś poszło nie tak",
      description: "Zmiana nie została zapisana. Spróbuj ponownie.",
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
    untilInPast: "Koniec planu jest w przeszłości.",
    billNotFound: "Ten rachunek nie istnieje.",
    billNotOpen:
      "Ten rachunek jest zapłacony, anulowany albo to jeszcze szkic, więc nie ma go w planie.",
    billInBatch:
      "Ta faktura jest już w paczce {{batchNumber}}. Wyjmij ją stamtąd, aby ją zmienić.",
    dateInPast: "Dzień zapłaty jest w przeszłości.",
    amountAboveOpen:
      "Kwota jest wyższa niż to, co zostało do zapłaty ({{open}}).",
  },
  account: {
    title: "Konto dostawcy",
    titleShort: "Konto",
    description:
      "Na to konto trafiają Twoje płatności dla dostawcy. Obowiązuje dla wszystkich jego faktur.",
    iban: "IBAN dostawcy",
    ibanHint: "Znajdziesz go na fakturze dostawcy.",
    bic: "BIC (opcjonalnie)",
    bicHint: "Niepotrzebny dla kont w Europie.",
    confirmShared: "Tak, obaj dostawcy używają tego konta",
    confirmSharedHint:
      "Na przykład dwie firmy z jednej grupy. Nie zapytamy o nie ponownie.",
    sharedRefused:
      "{{names}} ma to samo konto. Popraw IBAN albo potwierdź niżej, że jest wspólne.",
    otherWrong:
      "Błąd jest po stronie {{names}}? Popraw konto w tamtym kontakcie.",
    save: "Zapisz konto",
    success: "Konto zapisane",
    badIban: "Ten IBAN jest nieprawidłowy. Sprawdź, czy nie ma literówki.",
    badBic:
      "Ten BIC jest nieprawidłowy. W razie wątpliwości zostaw puste pole.",
  },
};
