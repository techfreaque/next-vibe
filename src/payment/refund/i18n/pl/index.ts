import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  opsMail: {
    refunded: "Potwierdzono zwrot na kwotę {{amount}}.",
    disputed:
      "Zarejestrowano spór dotyczący płatności kartą na kwotę {{amount}}.",
    action: "Co zrobić",
    disputeNext: "Sprawdź spór i termin odpowiedzi.",
    noticeNext: "Sprawdź, czy klient otrzymał powiadomienie.",
    done: "Zwrot został zapisany. Dalsze działania nie są potrzebne.",
    trigger: "Przyczyna",
    provider: "Dostawca",
    amount: "Kwota",
    fees: "Zatrzymane pierwotne opłaty za obsługę",
    disputeFees: "Opłaty za alert wystawcy karty i spór",
    providerReason: "Powód podany przez dostawcę",
    risk: "Ryzyko",
    signals: "Sygnały",
    hold: "Powód decyzji o wstrzymaniu",
    customerMail: "E-mail do klienta",
    reference: "Numer referencyjny",
    payment: "Płatność",
    case: "Sprawa",
    dossier: "Akta sprawy",
    unavailable: "brak danych",
    none: "brak zapisanych",
    issuerDispute: "spór zgłoszony przez wystawcę karty",
    manual: "zwrot ochronny zlecony przez administratora",
    blockedCard:
      "automatyczny zwrot po dopasowaniu do konta z zablokowaną kartą",
    riskRule: "automatyczny zwrot na podstawie reguły ryzyka",
    issuerAlert: "automatyczny zwrot po alercie wystawcy karty",
    automatic: "automatyczny zwrot od dostawcy",
    admin: "zwrot zlecony przez administratora",
    duplicate: "automatyczny zwrot podwójnej płatności po zmianie karty",
    standard: "zwrot od dostawcy",
    flagged:
      "Automatyczny zwrot: wystawca karty lub klient w centrum rozstrzygania sporów zgłosił {{payment}}",
    thisPayment: "tę płatność",
    otherPayment: "płatność {{id}} tego samego klienta",
    sent: "wysłany",
    pending: "oczekuje",
    unconfirmed: "niepotwierdzony",
    providerUnknown: "doręczenie przez dostawcę nieznane",
    notSent: "niewysłany",
  },
  title: "Sprawdź zwrot",
  titleShort: "Zwrot",
  description:
    "Znajdź płatność i sprawdź kwotę częściowego lub pełnego zwrotu pozostałych środków przed jego zleceniem.",
  category: "Zwroty płatności",

  tags: {
    refund: "zwrot",
    transaction: "transakcja",
  },

  success: {
    created: "Zwrot przetworzony pomyślnie",
  },

  reason: {
    requestedByCustomer: "Na żądanie klienta",
  },

  form: {
    title: "Formularz zwrotu",
    description: "Wprowadź szczegóły zwrotu",
    fields: {
      transactionId: {
        label: "ID transakcji",
        description: "ID transakcji do zwrotu",
        placeholder: "Wprowadź ID transakcji",
      },
      amount: {
        label: "Kwota zwrotu",
        description: "Opcjonalny zwrot częściowy w walucie transakcji",
        placeholder: "Wprowadź kwotę",
      },
      reason: {
        label: "Powód zwrotu",
        description: "Powód zwrotu",
        placeholder: "Wprowadź powód",
      },
      confirmationId: {
        label: "Identyfikator potwierdzenia",
        description:
          "Gdy nie ma odpowiedzi, powtórz żądanie z tym samym identyfikatorem: zwrot pójdzie tylko raz.",
      },
      metadata: {
        label: "Metadane",
        description: "Dodatkowe metadane zwrotu",
        placeholder: "Wprowadź metadane jako JSON",
      },
    },
  },

  widget: {
    credits:
      "Dostępne kredyty z tej płatności zostaną odjęte proporcjonalnie do kwoty zwrotu. Wykorzystane kredyty zapisujemy do sprawdzenia.",
    fee: "Operator zatrzymuje pierwotną opłatę za obsługę płatności.",
    feeAmount: "Operator zatrzymuje pierwotną opłatę w wysokości {{amount}}.",
    endSubscription: "Zakończ tę subskrypcję teraz",
    subscriptionEnds: "Subskrypcja zakończy się od razu.",
    subscriptionStays: "Subskrypcja będzie działać jak dotąd.",
    fullOnly:
      "Whop może zwrócić pozostałą kwotę w walucie klienta. Zwrot częściowy wymaga zgodności waluty płatności i rozliczenia.",
    cryptoManual:
      "Zwróć płatność NOWPayments ręcznie. Zaksięguj wypłatę do korekty w narzędziu Zwrot faktury (invoice-refund).",
    whopUnavailable:
      "Whop nie potwierdził zwrotu. Sprawdź płatność przed ponowną próbą.",
    refundChanged:
      "Zwrot uległ zmianie lub nadal czeka na potwierdzenie. Sprawdź płatność i ponownie zweryfikuj zwrot.",
    whopUnclearStatus: "Wynik zwrotu nieznany",
    whopUnclear:
      "Whop nie potwierdził jeszcze, czy zwrot został wykonany. Sprawdź płatność w Whop, zanim podejmiesz dalsze działania. Ponowienie tego żądania sprawdzi tylko jego status.",
    whopPending:
      "Whop jeszcze nie potwierdził zwrotu. Sprawdź jego status przed wykonaniem kolejnego.",
    transactionDetails: "Zapisana transakcja",
    customerEmail: "E-mail klienta",
    customerId: "Identyfikator klienta",
    originalAmount: "Pierwotna kwota",
    chooseTransaction: "Znajdź płatność",
    enterTransaction:
      "Otwórz płatność na liście transakcji, aby sprawdzić obciążenie i kwotę zwrotu.",
    transactionDate: "Data obciążenia",
    lookupLoading: "Wczytywanie zapisanej transakcji",
    transactionMissing: "Nie znaleziono transakcji",
    lookupFailed: "Nie udało się wczytać transakcji",
    retryLookup: "Ponów wyszukiwanie",
    amountExceedsCharge: "Wpisz kwotę nie większą niż pozostała do zwrotu.",
    confirmAmount: "Kwota do zwrotu {{amount}} ({{currency}}).",
    title: "Sprawdź zwrot",
    amountHelp:
      "Wpisz kwotę zwrotu częściowego. Aby zwrócić resztę, wybierz „Sprawdź zwrot pozostałej kwoty”.",
    review: "Sprawdź zwrot częściowy",
    reviewRemaining: "Sprawdź zwrot pozostałej kwoty",
    reasonRequired: "Podaj powód zwrotu.",
    validPartialAmount:
      "Wpisz kwotę większą od zera, z maksymalnie dwoma miejscami po przecinku.",
    confirmTitle: "Potwierdź zwrot",
    confirmDescription:
      "Zwróć płatność klienta {{email}} na pierwotną metodę płatności.",
    confirm: "Zleć zwrot",
    cancel: "Anuluj",
  },

  post: {
    title: "Przetwórz zwrot",
    description: "Przetwórz zwrot płatności",
    response: {
      success: "Zwrot przetworzony pomyślnie",
      message: "Wiadomość o statusie",
      refund: {
        title: "Szczegóły zwrotu",
        description: "Informacje o przetworzonym zwrocie",
        id: "ID zwrotu",
        userId: "ID użytkownika",
        transactionId: "ID transakcji",
        stripeRefundId: "ID zwrotu Stripe",
        amount: "Kwota zwrotu",
        currency: "Waluta",
        status: "Status zwrotu",
        reason: "Powód zwrotu",
        createdAt: "Utworzono dnia",
        updatedAt: "Zaktualizowano dnia",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry zwrotu",
        ineligible: "Tej transakcji nie można zwrócić.",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      forbidden: {
        title: "Zabronione",
        description: "Dostęp zabroniony",
      },
      notFound: {
        detail: "Nie znaleziono transakcji o identyfikatorze {{transactionId}}",
        title: "Nie znaleziono",
        description: "Transakcja nie została znaleziona",
      },
      server: {
        detail: "Nie udało się przetworzyć zwrotu: {{error}}",
        noPaymentIntent:
          "Ta transakcja nie ma powiązanej płatności Stripe, więc nie można jej zwrócić",
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
      },
      network: {
        title: "Błąd sieci",
        description: "Błąd połączenia sieciowego",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      conflict: {
        title: "Konflikt",
        description: "Wykryto konflikt zwrotu",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany",
      },
    },
    success: {
      title: "Sukces",
      description: "Zwrot przetworzony pomyślnie",
    },
  },
};
