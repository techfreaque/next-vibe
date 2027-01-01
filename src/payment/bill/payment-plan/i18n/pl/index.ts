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
    noIban: "Ten dostawca nie ma jeszcze konta bankowego",
    noIbanHint:
      "Rachunek nie trafi do żadnej paczki, dopóki go nie dodasz. Potem konto obowiązuje dla wszystkich rachunków tego dostawcy.",
  },
  release: {
    noPayingAccountHint: "Wpisz IBAN raz. Każda paczka go użyje.",
    noPayingAccount: "Twoja firma nie ma rachunku do przelewów",
    paidEarly: "Zaplanowano na {{date}}, w tej paczce wyjdzie wcześniej",
    ownAccount: "Przy {{supplier}} zapisano Twoje własne konto bankowe",
    sharedAccount: "To samo konto bankowe ma też {{names}}. Czy to się zgadza?",
    checkAccount: "Sprawdź konto",
    plannedFor: "Zaplanowano na {{date}}",
    reasons: {
      alreadyPaid: "według potwierdzenia już zapłacony",
      held: "wstrzymany",
      notApproved: "jeszcze niezaakceptowany",
      noIban: "brak konta bankowego",
    },
    solve: {
      notApproved: "Otwórz fakturę",
    },
    nothing: "Do tego dnia nie można zapłacić żadnego rachunku",
    nothingHint:
      "Rachunek musi być zaakceptowany i zaplanowany do tego dnia, a dostawca musi mieć konto bankowe.",
    leftOut: "Pominięte: {{count}}",
  },
  sums: {
    open: "Wszystkie otwarte faktury od dostawców",
    due: "Z tego do zapłaty do {{date}}",
    inBatch: "Z tego już w paczce przelewów",
    held: "Z tego wstrzymane",
    awaitingBank: "Z tego zapłacone według dowodu, brakuje operacji bankowej",
    later: "Z tego zaplanowane na później",
    discounts: "Skonto, które oszczędzasz",
    overdue: "Po terminie (już wliczone powyżej)",
    openShort: "Otwarte faktury: {{amount}}",
  },
  fields: {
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
    blocked: "Nie można jeszcze zapłacić",
    blockedHint:
      "Rachunki wstrzymane, niezaakceptowane albo bez konta bankowego.",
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
      "Ten rachunek jest już w paczce {{batchNumber}}. Anuluj paczkę, żeby go zmienić.",
    dateInPast: "Dzień zapłaty jest w przeszłości.",
    amountAboveOpen:
      "Kwota jest wyższa niż to, co zostało do zapłaty ({{open}}).",
  },
};
