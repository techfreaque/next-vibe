import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Zaplanowane",
      overdue: "Po terminie",
      held: "Wstrzymane",
      inBatch: "W przelewach zbiorczych",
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
    notApproved: "jeszcze niezaakceptowany",
    change: "Zmień",
    hold: "Wstrzymaj",
    unhold: "Odblokuj",
    addIban: "Dodaj konto bankowe",
  },
  schedule: {
    title: "Zmień płatność",
    titleShort: "Płatność",
    description:
      "Przesuń dzień zapłaty, zapłać tylko część albo wstrzymaj rachunek. Puste pole zostaje bez zmian.",
    success: "Zapisano",
    submit: "Zapisz",
  },
  release: {
    title: "Utwórz paczkę przelewów",
    titleShort: "Paczka przelewów",
    description:
      "Wszystkie zaakceptowane rachunki zaplanowane do wybranego dnia trafiają do jednej paczki. Druga osoba ją akceptuje, zanim wyeksportujesz plik do banku.",
    success: "Paczka przelewów utworzona",
    submit: "Utwórz paczkę",
    created:
      "{{count}} rachunków, {{amount}}, data realizacji {{date}}. Czeka teraz na akceptację.",
    openBatch: "Otwórz paczkę",
    skippedTitle: "Pominięto {{count}} rachunków",
    reasons: {
      held: "wstrzymany",
      notApproved: "jeszcze niezaakceptowany",
      noIban: "brak numeru IBAN tego dostawcy",
    },
  },
  fields: {
    companyId: "Firma",
    until: "Planuj do",
    untilHint:
      "Pokazuje rachunki do zapłaty do tego dnia. Puste oznacza cztery tygodnie naprzód.",
    totals: "Sumy",
    days: "Płatności na dzień",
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
    payDate: "Zapłać wszystko zaplanowane do",
    payDateHint:
      "Wszystkie zaakceptowane rachunki zaplanowane na ten dzień lub wcześniej.",
    currency: "Waluta",
    currencyHint: "Jedna paczka na walutę. Puste oznacza walutę firmy.",
    batchNumber: "Paczka przelewów",
    billCount: "Rachunki",
    executionDate: "Data realizacji",
    skipped: "Pominięte",
    due: "Do zapłaty",
    overdue: "W tym po terminie",
    discounts: "Skonto do wykorzystania",
    amount: "Kwota",
    supplier: "Dostawca",
    billNumber: "Numer rachunku",
    dueDate: "Termin",
    open: "Do zapłaty",
    dateSource: "Skąd ten dzień",
    status: "Status",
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
    nothingToPay:
      "Do {{date}} nie zaplanowano żadnych zaakceptowanych rachunków w {{currency}}.",
  },
};
