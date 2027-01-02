import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  guardianConsent:
    "Jeśli nie masz ukończonych 18 lat, na zakup lub subskrypcję potrzebujesz zgody rodzica lub opiekuna prawnego.",
  // Main checkout titles and descriptions
  title: "Utwórz płatność subskrypcji",
  titleShort: "Kasa",
  description: "Utwórz sesję płatności Stripe dla subskrypcji",
  category: "Subskrypcja",

  // Tags
  tags: {
    subscription: "subskrypcja",
    checkout: "płatność",
    stripe: "stripe",
  },

  // Form configuration
  form: {
    title: "Konfiguracja płatności",
    description: "Skonfiguruj parametry sesji płatności",
    fields: {
      planId: {
        label: "Plan subskrypcji",
        description: "Wybierz plan subskrypcji",
        placeholder: "Wybierz plan",
      },
      billingInterval: {
        label: "Okres rozliczeniowy",
        description: "Wybierz częstotliwość rozliczeń",
        placeholder: "Wybierz okres rozliczeniowy",
      },
      payOnce: {
        label: "Zapłać raz za 30 dni",
        description:
          "UPI, tylko w Indiach. Jedna płatność obejmuje 30 dni planu miesięcznego i nigdy się nie odnawia.",
      },
      prefillPaymentEmail: {
        label: "Wpisz mój e-mail na stronie płatności",
        description:
          "Tylko krypto i płatność kartą przez NOWPayments. Przekazujemy Twój potwierdzony e-mail firmie ChangeNOW, która prowadzi tę stronę płatności, więc nie musisz go przepisywać. Po wyłączeniu pole zostaje puste.",
      },
      provider: {
        label: "Dostawca płatności",
        description: "Wybierz sposób płatności",
        placeholder: "Wybierz dostawcę płatności",
      },
      metadata: {
        label: "Metadane",
        description: "Dodatkowe metadane dla sesji płatności",
        placeholder: "Wprowadź metadane jako JSON",
      },
    },
  },

  // Response fields
  response: {
    success: "Sesja płatności utworzona pomyślnie",
    sessionId: "ID sesji Stripe",
    checkoutUrl: "URL płatności",
    message: "Wiadomość o statusie",
  },

  // Error types
  errors: {
    validation: {
      title: "Błąd walidacji",
      description: "Nieprawidłowe parametry żądania",
    },
    network: {
      title: "Błąd sieci",
      description: "Błąd połączenia sieciowego",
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
      title: "Nie znaleziono",
      description: "Zasób nie został znaleziony",
    },
    serverError: {
      title: "Błąd serwera",
      description: "Wystąpił wewnętrzny błąd serwera",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieznany błąd",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany",
    },
    conflict: {
      title: "Konflikt",
      description: "Wystąpił konflikt danych",
    },
  },

  // Success types
  success: {
    title: "Sukces",
    description: "Sesja płatności utworzona pomyślnie",
  },

  // POST endpoint specific translations
  post: {
    title: "Utwórz sesję płatności",
    description: "Utwórz nową sesję płatności subskrypcji",
    form: {
      title: "Konfiguracja sesji płatności",
      description: "Skonfiguruj parametry sesji płatności",
    },
    response: {
      title: "Odpowiedź płatności",
      description: "Dane odpowiedzi sesji płatności",
    },
    errors: {
      planUnknown:
        "Nie udało się odczytać Twojego planu, więc nie otworzyliśmy płatności. Nic nie zostało pobrane. Spróbuj ponownie za chwilę.",
      alreadySubscribed: {
        detail: "Masz już aktywną subskrypcję (użytkownik {{userId}})",
        title: "Już subskrybowany",
        description: "Masz już aktywną subskrypcję",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry płatności",
        reason: {
          yearlyNotAvailable:
            "Rozliczenie roczne jest dostępne tylko dla planu {{plan}}. Wybierz miesięczne.",
        },
      },
      network: {
        title: "Błąd sieci",
        description: "Błąd połączenia sieciowego",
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
        detail: "Nie znaleziono konta dla użytkownika {{userId}}",
        title: "Nie znaleziono",
        description: "Sesja płatności nie została znaleziona",
      },
      server: {
        detail: "Nie udało się rozpocząć płatności: {{error}}",
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt danych",
      },
    },
    success: {
      title: "Sukces",
      description: "Sesja płatności utworzona pomyślnie",
    },
  },

  // General error message
  error: "Wystąpił błąd podczas płatności",
  errorDetail: "Płatność nie powiodła się: {{error}}",

  // Subscription plan labels
  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  // Billing interval labels
  billing: {
    monthly: "Miesięcznie",
    yearly: "Rocznie",
  },
  partialCrypto: {
    shortfall: "Brakuje {{shortfall}} {{currency}}.",
    proportional: "Przyznano {{credits}} z {{fullCredits}} kredytów.",
    scheduled:
      "{{credits}} z {{fullCredits}} kredytów zostanie przyznanych na początku opłaconego okresu.",
    active:
      "Twój plan został aktywowany na zwykły okres rozliczeniowy. Kolejne odnowienie będzie w pełnej cenie.",
    remainderHelp: "Skontaktuj się z pomocą, aby dopłacić",
    credited: "Dodano {{credits}} kredytów do salda.",
    title: "Niepełna płatność kryptowalutą",
    checkTitle: "Sprawdź płatność kryptowalutą",
    reference: "Numer referencyjny NOWPayments {{paymentId}}.",
    amounts: "Otrzymano {{received}} z {{expected}} {{currency}}.",
    body: "Za te płatności nie przyznano jeszcze kredytów. Przed wysłaniem kolejnej kwoty skontaktuj się z pomocą techniczną.",
    checkBody:
      "Aktualizacja może chwilę potrwać. Odśwież stronę, aby sprawdzić status, lub skontaktuj się z pomocą techniczną przed wysłaniem kolejnej kwoty.",
    support: "Skontaktuj się z pomocą",
    sendExact:
      "Przy płatności kryptowalutą upewnij się, że do NOWPayments dotrze cała kwota podana przy płatności. Jeśli portfel lub giełda potrąca opłatę za wypłatę, dolicz ją do wysyłanej kwoty.",
  },
  availability: {
    purchaseDeclined:
      "Za ten zakup nie można zapłacić kartą. Jeśli potrzebujesz pomocy, skontaktuj się z nami przez swoje konto.",
    purchaseDeclinedCrypto:
      "Za ten zakup nie można zapłacić kartą. Jeśli przy płatności pojawi się opcja kryptowaluty, możesz z niej skorzystać. W razie potrzeby skontaktuj się z nami przez swoje konto.",
    purchaseDeclinedForNow:
      "Płatność kartą jest teraz niemożliwa. Nic nie zostało pobrane. Spróbuj zapłacić kartą ponownie za {{minutes}} minut.",
    upiLabel: "UPI",
    upiDescription:
      "Płacisz raz za {{days}} dni. Nic nie odnawia się samo. Płacisz w rupiach po kursie Whop.",
    upiUnavailable:
      "UPI działa tylko w Indiach i tylko dla planów miesięcznych. Wybierz inny sposób płatności.",
    cardRenewsDescription:
      "Visa, Mastercard i inne. Odnawia się co miesiąc, dopóki nie anulujesz.",
    whopCardLabel: "Karta",
    whopCardDescription:
      "Visa, Mastercard i inne. Bezpieczna płatność przez Whop.",
    cardPaused:
      "Płatności kartą są chwilowo wstrzymane. Krypto działa od ręki.",
    cardPausedError:
      "Płatności kartą są chwilowo wstrzymane. Wybierz krypto, żeby dokończyć zakup.",
    cardBlocked:
      "Płatności kartą na tym koncie są wyłączone dla ochrony przed oszustwami z użyciem skradzionych kart. Nadal możesz zapłacić krypto.",
    cardBlockedNoCrypto:
      "Płatności kartą na tym koncie są wyłączone dla ochrony przed oszustwami z użyciem skradzionych kart.",
    cardBlockedAppeal: "Odwołaj się od tej decyzji",
    prefillEmail: "Wpisz mój e-mail na stronie płatności (trafi do ChangeNOW)",
    continueToPayment: "Przejdź do płatności",
    nowpaymentsCardLabel: "Karta lub krypto (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay albo Bitcoin, Ethereum i inne",
    cryptoAmountBelowMinimum:
      "Ta kwota jest poniżej minimum dla krypto. Dodaj pakiet albo wybierz większy plan.",
    providerFailedError:
      "Płatność kartą chwilowo nie odpowiada. Spróbuj za minutę albo zapłać krypto.",
    cryptoFailedError:
      "Płatność krypto chwilowo nie odpowiada. Spróbuj za minutę.",
  },
  processing: {
    bankAlreadyPending:
      "Płatność za ten zakup jest już w trakcie realizacji przez polecenie zapłaty. Poczekaj na jej zakończenie, zanim spróbujesz ponownie.",
    failed: "Płatność nie przeszła. Możesz wybrać inną metodę.",
    title: "Przetwarzamy płatność",
    bank: "Polecenie zapłaty trwa zwykle od 2 do 5 dni roboczych. Niektóre banki potrzebują więcej czasu.",
    delayed:
      "Operator nadal przetwarza płatność. Może to potrwać kilka dni roboczych.",
    plan: "Twój plan włączy się automatycznie po zaksięgowaniu wpłaty.",
    credits:
      "Po zaksięgowaniu wpłaty automatycznie dodamy środki do Twojego konta.",
    switchCard: "Zapłać teraz kartą",
    switchHelp:
      "Jeśli obie płatności dojdą do skutku, zwrócimy Ci jedną z nich.",
    switchError:
      "Nie udało się otworzyć płatności kartą. Spróbuj ponownie lub poczekaj na zaksięgowanie wpłaty.",
  },
  retry: {
    pendingItem: "{{item}}: jeszcze nieopłacone",
    failedItem: "{{item}}: płatność nie przeszła",
    failedTitle: "Płatność nie przeszła",
    pendingTitle: "Checkout nie został dokończony",
    nothingCharged: "Nic nie zostało pobrane.",
    confirmingTitle: "Potwierdzamy Twoją płatność",
    confirmingBody: "To potrwa kilka sekund.",
    confirmingSlow:
      "Potwierdzenie jeszcze trwa. Napiszemy do Ciebie, gdy tylko się zakończy.",
    idCheck: "Poproś o weryfikację tożsamości",
    pendingBody: "Wróć tam, gdzie skończyłeś, albo zapłać inaczej.",
    reason: {
      funds: "Bank twierdzi, że na karcie brakuje środków.",
      bankDeclined: "Twój bank odrzucił płatność.",
      notAllowed:
        "Twoja karta blokuje ten rodzaj zakupu. Płatności internetowe lub zagraniczne często są wyłączone w aplikacji banku.",
      security:
        "Bank zatrzymał płatność ze względów bezpieczeństwa. Zatwierdź ją w aplikacji banku albo użyj innej karty.",
      cardDetails:
        "Dane karty nie przeszły. Sprawdź numer, datę ważności i CVC.",
      other: "Płatność została odrzucona.",
      verificationFailed:
        "Weryfikacja płatności w Twoim banku nie została ukończona.",
      verificationExpired:
        "Czas na weryfikację płatności w Twoim banku upłynął.",
      reviewVoided: "Nasza kontrola bezpieczeństwa zatrzymała tę płatność.",
    },
    resumeCheckout: "Wróć do płatności",
    resumeCheckoutHint:
      "Twój wybór zostanie zachowany. Dostępne metody zobaczysz na stronie płatności.",
    retryCard: "Spróbuj ponownie kartą",
    retryCardHint: "Inna karta działa na tej samej stronie.",
    payCrypto: "Zapłać krypto",
    payCryptoHint:
      "Bitcoin, USDT, Ethereum i ponad 100 innych coinów. Bez banku po drodze.",
    packMethods:
      "Karta wciąż nie przechodzi? Na tej samej stronie płatności zapłacisz też przez Apple Pay, Google Pay, a w niektórych krajach poleceniem zapłaty SEPA.",
    planMethods:
      "Plany odnawiają się co okres, więc potrzebują karty albo krypto.",
    seePlans: "Zobacz plany",
    seePacks: "Kup kredyty",
    dismiss: "Nie teraz",
    opening: "Otwieranie checkoutu",
  },
};
