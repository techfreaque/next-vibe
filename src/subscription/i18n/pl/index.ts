import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  churnMail: {
    canceled: "anulowana",
    scheduled: "wygaśnie na koniec okresu rozliczeniowego",
    protectiveIntro:
      "Ochrona przed oszustwami kartowymi zakończyła subskrypcję. Pomiń ją w statystykach rezygnacji i nie wysyłaj próśb o opinię ani wiadomości zachęcających do powrotu.",
    disputedIntro:
      "Wystawca karty zgłosił lub zakwestionował płatność. Kwotę zwrócono, a plan zakończono. Pomiń prośby o opinię i wiadomości zachęcające do powrotu. Ten alert zastępuje wcześniejszy alert bez podanego powodu.",
    plan: "Plan",
    provider: "Dostawca",
    status: "Status",
    accessEnds: "Koniec dostępu",
    subscribed: "Data rozpoczęcia subskrypcji",
    gross: "Zapłacono brutto",
    refunded: "Zwrócono",
    net: "Przychód netto",
    trigger: "Przyczyna zmiany",
    reason: "Powód",
    feedback: "Opinia",
    comment: "Komentarz",
    source: "Kanał zgłoszenia",
    case: "Identyfikator sprawy",
    refund: "Zwrot po sporze z wystawcą karty",
    user: "Identyfikator użytkownika",
    subscription: "Identyfikator subskrypcji",
    unknown: "nie podano powodu",
    days: "Liczba dni: {{count}}",
    active: "do zakończenia dostępu",
    protective: "zwrot ochronny z powodu oszustwa kartowego",
    actorAdmin: "przez administratora",
    actorCard: "automatycznie z powodu zablokowanej karty",
    actorRule:
      "automatycznie zgodnie z regułą ryzyka dotyczącą pakietu kredytów w nowym, nieużywanym planie",
  },
  // Import checkout translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Utwórz płatność subskrypcji",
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
        alreadySubscribed: {
          title: "Już subskrybowany",
          description: "Masz już aktywną subskrypcję",
        },
        validation: {
          title: "Błąd walidacji",
          description: "Nieprawidłowe parametry płatności",
          reason: {
            enterpriseCustomPricing:
              "Plan ENTERPRISE wymaga indywidualnej wyceny",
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
          title: "Nie znaleziono",
          description: "Sesja płatności nie została znaleziona",
        },
        server: {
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

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Miesięcznie",
      yearly: "Rocznie",
    },
  },

  // Main subscription domain
  category: "Rozliczenia",

  // Tags
  tags: {
    subscription: "subskrypcja",
    billing: "rozliczenia",
    get: "pobierz",
    create: "utwórz",
    update: "aktualizuj",
    cancel: "anuluj",
  },

  // Subscription plans
  plans: {
    starter: {
      title: "Plan Starter",
    },
    professional: {
      title: "Plan Professional",
    },
    premium: {
      title: "Plan Premium",
    },
    enterprise: {
      title: "Plan Enterprise",
    },
  },

  // Billing intervals
  billing: {
    monthly: "Miesięcznie",
    yearly: "Rocznie",
  },

  // GET endpoint
  get: {
    title: "Pobierz subskrypcję",
    titleShort: "Moja subskrypcja",
    description: "Pobierz szczegóły bieżącej subskrypcji",
    form: {
      title: "Szczegóły subskrypcji",
      description: "Zobacz informacje o Twojej bieżącej subskrypcji",
    },
  },

  // POST endpoint
  post: {
    title: "Utwórz subskrypcję",
    titleShort: "Utwórz sesję",
    description: "Utwórz nową subskrypcję",
    form: {
      title: "Tworzenie subskrypcji",
      description: "Utwórz nową subskrypcję z wybranym planem",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe dane",
        description: "Sprawdź dane subskrypcji i spróbuj ponownie",
      },
      network: {
        title: "Błąd połączenia",
        description: "Sprawdź połączenie internetowe",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby utworzyć subskrypcję",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tworzenia subskrypcji",
      },
      notFound: {
        title: "Nie znaleziono planu",
        description: "Wybrany plan subskrypcji nie został znaleziony",
      },
      server: {
        title: "Coś poszło nie tak",
        description: "Nie udało się utworzyć subskrypcji. Spróbuj ponownie",
      },
      unknown: {
        title: "Nieoczekiwany błąd",
        description: "Coś nieoczekiwanego się wydarzyło. Spróbuj ponownie",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz zmiany, które nie zostały zapisane",
      },
      conflict: {
        title: "Subskrypcja istnieje",
        description: "Masz już aktywną subskrypcję",
      },
    },
    success: {
      title: "Subskrypcja utworzona",
      description: "Twoja subskrypcja została pomyślnie aktywowana",
    },
  },

  // PUT endpoint
  put: {
    title: "Aktualizuj subskrypcję",
    titleShort: "Zmień sub.",
    description: "Aktualizuj istniejącą subskrypcję",
    form: {
      title: "Aktualizacja subskrypcji",
      description: "Zaktualizuj swój plan subskrypcji lub okres rozliczeniowy",
    },
    errors: {
      validation: {
        title: "Nieprawidłowa aktualizacja",
        description: "Sprawdź zmiany i spróbuj ponownie",
      },
      network: {
        title: "Błąd połączenia",
        description: "Nie udało się zapisać zmian. Spróbuj ponownie",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby zaktualizować subskrypcję",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do aktualizacji tej subskrypcji",
      },
      notFound: {
        title: "Nie znaleziono subskrypcji",
        description: "Nie mogliśmy znaleźć Twojej subskrypcji",
      },
      server: {
        title: "Aktualizacja nie powiodła się",
        description: "Nie udało się zapisać zmian. Spróbuj ponownie",
      },
      unknown: {
        title: "Nieoczekiwany błąd",
        description: "Coś nieoczekiwanego się wydarzyło. Spróbuj ponownie",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz zmiany, które nie zostały zapisane",
      },
      conflict: {
        title: "Konflikt aktualizacji",
        description:
          "Twoja subskrypcja się zmieniła. Odśwież stronę i spróbuj ponownie",
      },
    },
    submit: {
      label: "Zaktualizuj subskrypcję",
      loading: "Aktualizowanie...",
    },
    success: {
      title: "Subskrypcja zaktualizowana",
      description: "Twoja subskrypcja została pomyślnie zaktualizowana",
    },
  },

  // DELETE endpoint
  delete: {
    title: "Anuluj subskrypcję",
    titleShort: "Anuluj sub.",
    warning:
      "Anulowanie subskrypcji zakończy dostęp na koniec okresu rozliczeniowego.",
    description: "Anuluj swoją subskrypcję",
    form: {
      title: "Anulowanie subskrypcji",
      description: "Anuluj swoją subskrypcję z opcjonalnymi ustawieniami",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe żądanie",
        description: "Sprawdź dane anulowania i spróbuj ponownie",
      },
      network: {
        title: "Błąd połączenia",
        description: "Nie udało się przetworzyć anulowania. Spróbuj ponownie",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, aby anulować subskrypcję",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do anulowania tej subskrypcji",
      },
      notFound: {
        title: "Nie znaleziono subskrypcji",
        description: "Nie mogliśmy znaleźć Twojej subskrypcji",
      },
      server: {
        title: "Anulowanie nie powiodło się",
        description: "Nie udało się anulować subskrypcji. Spróbuj ponownie",
      },
      unknown: {
        title: "Nieoczekiwany błąd",
        description: "Coś nieoczekiwanego się wydarzyło. Spróbuj ponownie",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz zmiany, które nie zostały zapisane",
      },
      conflict: {
        title: "Konflikt anulowania",
        description:
          "Status subskrypcji się zmienił. Odśwież stronę i spróbuj ponownie",
      },
    },
    submit: {
      label: "Anuluj subskrypcję",
      loading: "Anulowanie...",
    },
    success: {
      title: "Subskrypcja anulowana",
      description: "Twoja subskrypcja została pomyślnie anulowana",
    },
  },

  // Form fields
  form: {
    fields: {
      planId: {
        label: "Plan subskrypcji",
        description: "Wybierz swój plan subskrypcji",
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
        description: "Wybierz dostawcę płatności",
      },
      catalogProductId: {
        label: "Produkt z katalogu",
        description: "Powiąż tę subskrypcję z produktem z katalogu",
      },
      cancelAtPeriodEnd: {
        label: "Anuluj na koniec okresu",
        description: "Anuluj subskrypcję na koniec bieżącego okresu",
      },
      reason: {
        label: "Dlaczego rezygnujesz?",
        description: "Opcjonalnie. Wybierz najbliższy powód.",
        placeholder: "Wybierz powód",
      },
      comment: {
        label: "Co powinniśmy poprawić?",
        description: "Opcjonalnie. Trafia prosto do zespołu.",
        placeholder: "Co by cię zatrzymało?",
      },
    },
  },

  // Response fields
  response: {
    checkoutUrl: "URL płatności",
    sessionId: "ID sesji",
    hasSubscription: "Aktywna subskrypcja",
    id: "ID subskrypcji",
    userId: "ID użytkownika",
    status: "Status subskrypcji",
    planId: "ID planu",
    billingInterval: "Okres rozliczeniowy",
    currentPeriodStart: "Początek bieżącego okresu",
    currentPeriodEnd: "Koniec bieżącego okresu",
    renewalCharge: "Następna płatność",
    accountCurrency: "Waluta konta",
    cancelAtPeriodEnd: "Anuluj na koniec okresu",
    cancelAt: "Anulacja o",
    canceledAt: "Anulowano o",
    endedAt: "Zakończono o",
    gracePeriodEndsAt: "Koniec okresu karencji",
    retryPaymentUrl: "Link do ponownej płatności",
    cardCountry: "Kraj karty",
    recentCardAuthFailure: "Niedawno nieudane potwierdzenie karty",
    oneTime: "Opłacony jednorazowo",
    canPayAgain: "Można opłacić ponownie",
    canKeep: "Można cofnąć rezygnację",
    upiAvailable: "UPI dostępne",
    checkoutProviders: "Dostępne metody płatności",
    nowPaymentsAcceptsCards: "Checkout krypto przyjmuje karty",
    cardPaymentsBlocked: "Płatności kartą zablokowane",
    cryptoMinUsd: "Minimalna kwota krypto (USD)",
    unpaidCheckout: "Niedokończony checkout",
    trialStart: "Początek okresu próbnego",
    trialEnd: "Koniec okresu próbnego",
    success: "Operacja pomyślna",
    message: "Wiadomość o statusie",
    subscriptionId: "ID subskrypcji",
    stripeCustomerId: "ID klienta Stripe",
    updatedFields: "Zaktualizowane pola",
    endsAt: "Kończy się o",
    createdAt: "Utworzono o",
    updatedAt: "Zaktualizowano o",
    provider: "Dostawca płatności",
    providerSubscriptionId: "ID subskrypcji dostawcy",
  },

  // Error types
  errors: {
    tierChange: {
      pastDue:
        "Ostatnie odnowienie nie zostało jeszcze opłacone. Najpierw odnów plan, potem go zmień.",
      notActive: "Twój plan nie jest aktywny. Zacznij nowy plan.",
      oneTime:
        "Ten plan został opłacony jednorazowo. Wybierz nowy, gdy się skończy.",
      cryptoNotSupported:
        "Planów opłaconych kryptowalutą nie da się zmienić w trakcie okresu. Wybierz nowy plan, gdy ten się skończy.",
      paymentRequired:
        "Bank chce potwierdzenia ulepszenia. Otwórz fakturę, żeby je dokończyć: {{url}}",
      failed: "Zmiana planu nie powiodła się: {{error}}",
      upgraded:
        "Ulepszono do {{plan}}. Dodaliśmy {{credits}} kredytów na ten okres.",
      changed: "Zmieniono na {{plan}}.",
      downgraded:
        "Przejście na {{plan}} od następnego odnowienia. Do tego czasu zachowujesz obecne kredyty.",
      unchanged: "Masz już ten plan.",
      yearlyAtRenewal:
        "Plan roczny zmienisz przy odnowieniu, więc nie tracisz żadnego opłaconego miesiąca. Wybierz nowy plan pod koniec roku albo napisz do wsparcia, jeśli chcesz wcześniej.",
      cardUnavailable:
        "Płatność kartą jest teraz niedostępna. Spróbuj później albo napisz do wsparcia, a zmienimy Twój plan.",
      checkoutOpened: "Otwieramy płatność za nowy plan...",
    },
    validation: {
      title: "Błąd walidacji",
      description: "Nieprawidłowe parametry subskrypcji",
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
      description: "Subskrypcja nie została znaleziona",
    },
    not_found: "Subskrypcja nie została znaleziona",
    not_found_description: "Żądana subskrypcja nie została znaleziona",
    server: {
      title: "Błąd serwera",
      description: "Wystąpił wewnętrzny błąd serwera",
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
    use_checkout_flow: "Proszę użyć procesu płatności, aby kupić subskrypcję",
    use_checkout_flow_description:
      "Bezpośrednie tworzenie subskrypcji nie jest dozwolone. Proszę użyć procesu płatności.",
    sync_failed: "Nie udało się zsynchronizować subskrypcji z bazą danych",
    database_error: "Wystąpił błąd bazy danych: {{error}}",
    create_crashed: "Utworzenie subskrypcji nie powiodło się",
    cancel_failed: "Nie udało się anulować subskrypcji: {{error}}",
    user_not_found: "Nie znaleziono użytkownika",
    stripe_customer_creation_failed: "Nie udało się utworzyć klienta Stripe",
    not_implemented_on_native:
      "{{method}} nie jest zaimplementowana na platformie natywnej. Użyj wersji webowej dla tej operacji.",
    no_provider_id: "Nie znaleziono identyfikatora dostawcy płatności",
  },

  sync: {
    failed: "Nie udało się zsynchronizować subskrypcji: {{error}}",
    stripe_error: "Błąd synchronizacji Stripe: {{error}}",
    success: "Subskrypcja zsynchronizowana pomyślnie",
  },

  // Cancel operation
  cancel: {
    success: "Subskrypcja została pomyślnie anulowana",
  },

  // Success types
  success: {
    title: "Sukces",
    description: "Operacja zakończona pomyślnie",
  },

  // Status translations
  status: {
    incomplete: "Niekompletny",
    incomplete_expired: "Niekompletny wygasły",
    trialing: "Okres próbny",
    active: "Aktywny",
    pastDue: "Zaległy",
    canceled: "Anulowany",
    unpaid: "Nieopłacony",
    paused: "Wstrzymany",
  },

  // Email translations
  payOnce: {
    picked: "{{plan}}: {{credits}} kredytów na {{days}} dni",
    credits: "{{credits}} kredytów na {{days}} dni",
    note: "Przez UPI płacisz raz za {{days}} dni i plan nie odnawia się sam. Przy płatności kartą odnawia się co miesiąc.",
    status: "Opłacony jednorazowo, działa do {{date}}. Nie odnowi się sam.",
    payAgain: "Opłać kolejne {{days}} dni",
    payAgainHint:
      "Nowe {{days}} dni zaczną się {{date}}, więc nic nie tracisz.",
    nothingToCancel:
      "Ten plan został opłacony jednorazowo i sam się skończy. Nie trzeba niczego anulować.",
  },
  email: {
    success: {
      headline: "Jesteś w środku. Bez cenzury, bez wykładów.",
      subject: "Twoja subskrypcja {{appName}} jest aktywna",
      previewText:
        "{{privateName}}, jesteś live. {{subscriptionCredits}} kredytów/miesiąc, {{modelCount}} modeli do czatu, zero ograniczeń.",
      activeBadge: "Aktywna",
      greeting: "Hej {{privateName}},",
      intro:
        "Twoja subskrypcja {{appName}} jest aktywna. Od teraz masz do dyspozycji wszystkie {{modelCount}} modeli do czatu.",
      models: {
        title: "{{modelCount}} modeli do czatu w trzech kategoriach",
        sample: "Wybrane z dostępnych modeli:",
        mainstream: "Główny nurt",
        mainstreamHint: "Modele AI znanych dostawców.",
        open: "Open Source",
        openHint: "Modele AI z publicznie dostępnymi wagami.",
        uncensored: "Niecenzurowane",
        uncensoredHint: "Modele AI z mniejszymi ograniczeniami treści.",
      },
      included: {
        title: "Twoja subskrypcja obejmuje:",
        credits:
          "{{subscriptionCredits}} kredytów miesięcznie (automatyczne odnowienie)",
        creditsOnce:
          "Kredyty do wykorzystania od razu: {{subscriptionCredits}}",
        ends: "Opłacony jednorazowo, działa do {{date}}. Nie odnowi się sam",
        nolimits: "Bez dziennych limitów. Używasz kredytów, kiedy chcesz",
        uncensored:
          "Dostęp do niecenzurowanych modeli AI do kontrowersyjnych pytań, krytycznych dyskusji i tematów tabu",
        cancel: "Możesz anulować w każdej chwili w ustawieniach konta",
      },
      cta: "Zacznij rozmawiać",
      packs: {
        title: "Dodatkowe kredyty, dostępne w każdej chwili",
        description:
          "Jeśli potrzebujesz dodatkowych kredytów, możesz w każdej chwili kupić {{packCredits}} kredytów za {{packPrice}}. Dodają się do miesięcznego salda i nie wygasają.",
      },
      manageOnce: "Swój plan sprawdzisz w każdej chwili w",
      manage: "Zarządzaj lub anuluj subskrypcję w dowolnym momencie w",
      manageLink: "ustawieniach konta",
      signoff: "Miłych rozmów,\nZespół {{appName}}",
    },
  },

  // Email template metadata (for preview registry)
  emailTemplates: {
    success: {
      name: "E-mail potwierdzający subskrypcję",
      description: "E-mail potwierdzający wysyłany po aktywacji subskrypcji",
      category: "subskrypcja",
      preview: {
        privateName: {
          label: "Nazwa użytkownika",
          description: "Wyświetlana nazwa użytkownika",
        },
        userId: {
          label: "ID użytkownika",
          description: "Unikalny identyfikator użytkownika",
        },
        leadId: {
          label: "ID leada",
          description: "Powiązany identyfikator leada",
        },
        planName: {
          label: "Nazwa planu",
          description: "Nazwa planu subskrypcji",
        },
      },
    },
  },

  // Widget-specific keys (cancel confirmation dialog, etc.)
  widget: {
    renewal: {
      label: "Automatyczne odnawianie",
      turnOff: "Wyłącz automatyczne odnawianie",
      title: "Wyłączyć automatyczne odnawianie?",
      description:
        "Zachowasz dostęp do końca bieżącego okresu rozliczeniowego. Subskrypcja nie zostanie odnowiona.",
      keep: "Zostaw automatyczne odnawianie włączone",
    },
    back: "Wróć",
    confirm: {
      title: "Anulować subskrypcję?",
      description:
        "Dostęp zostanie zakończony na koniec okresu rozliczeniowego. Tej operacji nie można cofnąć.",
      cancel: "Zachowaj subskrypcję",
      proceed: "Tak, anuluj",
    },
  },

  // Widget display keys
  title: "Twoja subskrypcja",
  description: "Zarządzaj swoją subskrypcją i rozliczeniami",
  notAvailable: "N/D",
  canceledOn: "Anulowano",
  endedOn: "Zakończono",
  billingInterval: "Okres rozliczeniowy",
  currentPeriodStart: "Początek bieżącego okresu",
  endsOn: "Kończy się",
  nextBillingDate: "Następna data rozliczenia",
  cancellation: {
    title: "Zaplanowane anulowanie subskrypcji",
    description:
      "Twoja subskrypcja zostanie anulowana {{date}}. Do tego czasu zachowasz dostęp.",
    keep: {
      button: "Zostaję przy {{plan}}",
      note: "Jeśli ją zostawisz, dziś nic nie płacisz. Odnowi się {{date}}.",
      notePrice:
        "Jeśli ją zostawisz, dziś nic nie płacisz, a {{date}} zapłacisz {{price}}.",
      failed:
        "Nie udało się. Plan {{plan}} nadal kończy się w podanym dniu. Spróbuj ponownie.",
    },
  },
  canceled: {
    title: "Subskrypcja zakończona",
    description:
      "Twoja subskrypcja dobiegła końca. Odnów ją, aby odzyskać dostęp do wszystkich funkcji.",
  },
  pastDue: {
    renewalPaused: "Nie udało się odnowić abonamentu kartą",
    title: "Ostatnia płatność nie przeszła",
    description:
      "Twój abonament jest aktywny do {{date}}. Do tego czasu możesz dokupić pakiet kredytów.",
    reason:
      "Często bank wstrzymuje płatność do Twojej akceptacji (3D Secure lub kod OTP).",
    indiaMandate:
      "Twoja karta jest z Indii: indyjskie banki pozwalają na płatności cykliczne kartą tylko z zatwierdzonym e-mandatem, a kwoty powyżej 15 000 ₹ za każdym razem wymagają kodu OTP. Przed każdym odnowieniem wypatruj SMS-a lub powiadomienia z aplikacji banku.",
    retry: "Zatwierdź lub ponów płatność",
    buyPack: "Doładuj pakietem kredytów",
    payCrypto: "Zapłać kryptowalutą",
  },
  checkoutTip: {
    title: "Karta prosi o kod?",
    body: "Potwierdź kod OTP lub weryfikację 3D Secure w aplikacji banku albo SMS-em i nie zamykaj karty płatności, dopóki się nie potwierdzi.",
    india:
      "Karty z Indii: płatności międzynarodowe online są często domyślnie wyłączone. Włącz je w aplikacji banku (ustawienia karty) i spróbuj ponownie.",
    other: "Dalej nie działa? Użyj innej karty albo zapłać kryptowalutą.",
  },
  planUnknown: {
    title: "Nie możemy teraz wczytać Twojego planu",
    body: "W Twoim planie nic się nie zmieniło. Kupisz, gdy tylko się wczyta.",
    retry: "Spróbuj ponownie",
  },
  noSubscription: {
    title: "Brak aktywnego planu",
    description:
      "Plan dodaje co miesiąc kredyty na wszystkie modele. Kredyty, które już masz, zostają do końca ważności.",
    cta: "Zobacz plany",
  },
  manage: {
    nowpayments: {
      info: "Skontaktuj się z pomocą techniczną, aby zarządzać subskrypcją NowPayments.",
      button: "Zarządzaj subskrypcją",
    },
    stripe: {
      button: "Zarządzaj subskrypcją",
    },
    whop: {
      button: "Metoda płatności i faktury",
    },
    portal: {
      error: "Nie udało się otworzyć portalu klienta. Spróbuj ponownie.",
    },
  },

  // Enum translations
  enums: {
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    status: {
      incomplete: "Niekompletny",
      incompleteExpired: "Niekompletny wygasły",
      trialing: "Okres próbny",
      active: "Aktywny",
      pastDue: "Przeterminowany",
      canceled: "Anulowany",
      unpaid: "Nieopłacony",
      paused: "Wstrzymany",
      canceling: "Anulowanie",
    },
    billing: {
      monthly: "Miesięczny",
      yearly: "Roczny",
    },
    cancellation: {
      tooExpensive: "Za drogo",
      missingFeatures: "Brakuje funkcji",
      switchingService: "Przechodzę do innej usługi",
      unused: "Za rzadko używam",
      customerService: "Obsługa klienta",
      tooComplex: "Zbyt skomplikowane",
      lowQuality: "Za słaba jakość",
      technicalIssues: "Problemy techniczne",
      badExperience: "Złe doświadczenie",
      other: "Inne",
    },
    cancellationTrigger: {
      customerRequest: "Prośba klienta",
      paymentFailed: "Nieudana płatność",
      paymentDisputed: "Płatność zakwestionowana",
      retentionPolicy: "Automatyczne anulowanie",
      issuerAlertRefund: "Zwrot po alercie sporu z banku wydawcy karty",
      protectiveRefund: "Zwrot zapobiegawczy (ochrona przed oszustwami)",
    },
    cancellationSource: {
      provider: "Operator płatności",
      inApp: "W aplikacji",
      admin: "Admin",
      system: "System",
    },
    paymentProvider: {
      nowpayments: "NowPayments",
      stripe: "Stripe",
      whop: "Whop",
    },
  },

  // Buy / pricing page translations
  quickCheckout: {
    pack: {
      title: "{{credits}} kredytów",
      note: "Jednorazowe doładowanie. Nigdy nie wygasają.",
      aria: "Kup {{credits}} kredytów za {{price}}, jednorazowo",
    },
    plan: {
      title: "{{credits}} kredytów / mies.",
      note: "{{plan}}. Anulujesz, kiedy chcesz.",
      perMonth: "/mies.",
      aria: "Włącz {{plan}}: {{credits}} kredytów co miesiąc za {{price}}",
    },
    upgrade: {
      title: "Przejdź na {{plan}}",
      note: "{{credits}} kredytów / mies.",
      aria: "Przejdź na {{plan}}: {{credits}} kredytów co miesiąc za {{price}}",
      confirm:
        "Teraz płacisz różnicę za resztę tego okresu. Dodatkowe kredyty wpadają od razu.",
      confirmButton: "Przejdź teraz",
      confirmCheckout:
        "Otworzy się płatność kartą za nowy plan. Startuje dziś z pełną pulą kredytów, a obecne kredyty zostają.",
      cancel: "Anuluj",
      working: "Zmieniam...",
    },
    opening: "Otwieram płatność...",
    secure: "Karta lub krypto.",
    secureCard: "Płacisz kartą, gotowe w kilka sekund.",
    allPlans: "Wszystkie plany i krypto",
    moreOptions: "Krypto i inne opcje",
    error: "Nie udało się otworzyć płatności. Spróbuj ponownie.",
  },
  tiers: {
    timing: {
      cancelBeforeInterval:
        "Zanim zmienisz częstotliwość płatności, anuluj zaplanowaną zmianę na stronie bieżącego planu.",
      nextAfterCheckout:
        "Jeśli zapłacisz dziś, kolejne odnowienie za {{price}} powinno nastąpić {{date}}. Ostateczne warunki zobaczysz przy płatności.",
      replacesSchedule:
        "Przejście do płatności anuluje wcześniej zaplanowaną zmianę.",
      checking: "Sprawdzamy cenę odnowienia…",
      laterUpgrade: "Przejdź na wyższy plan {{date}}",
      heading: "Kiedy chcesz zmienić plan?",
      downgradeHeading:
        "Nowy plan zacznie obowiązywać po zakończeniu bieżącego okresu rozliczeniowego.",
      now: "Zmień plan teraz",
      nowBody:
        "Zapłacisz dziś {{price}}. Nowy okres rozliczeniowy zacznie się dziś z pulą {{credits}} kredytów. Niewykorzystane dni obecnego planu przepadną. Dotychczasowe kredyty zachowają daty ważności.",
      later: "Zmień plan {{date}}",
      laterBody:
        "Dziś nic nie płacisz. Zapłacisz {{price}} w dniu {{date}} i otrzymasz {{credits}} kredytów. Do tego czasu zachowasz obecny plan i kredyty.",
      planned: "Zmiana na {{plan}} w dniu {{date}} · {{price}}",
      nowInstead: "Zmień plan od razu",
      cancel: "Anuluj zmianę",
      canceled: "Zaplanowana zmiana została anulowana.",
      unavailable: "Zmiana przy odnowieniu jest obecnie niedostępna.",
      notPossible:
        "Ten plan nie zmieni się sam. Zrezygnuj z niego: będzie działał do ostatniego opłaconego dnia. Potem wybierzesz tu nowy. Do tego czasu nic nie płacisz.",
      cancelFailed:
        "Nie udało się. Zmiana jest nadal zaplanowana. Spróbuj ponownie za chwilę.",
      keepCurrent: "Zachowaj obecny plan",
    },
    examples: {
      heading: "Co dają {{credits}} kredytów miesięcznie",
      subheading:
        "Liczba wiadomości miesięcznie z kilkoma popularnymi modelami.",
      perMessage: "ok. {{credits}} kredytów za wiadomość",
      messages: "ok. {{amount}} wiadomości",
      note: "Zmierzone na prawdziwych rozmowach naszych subskrybentów. Długie rozmowy kosztują więcej, krótkie pytania mniej.",
    },
    faq: {
      heading: "Pytania przed zakupem",
      credit: {
        question: "Ile jest wart kredyt?",
        answer:
          "Jeden kredyt to {{unitPrice}}. Lekkie modele kosztują mniej niż kredyt za wiadomość, czołowe więcej. Przykłady powyżej liczą prawdziwe ceny modeli.",
      },
      unused: {
        question: "Co z niewykorzystanymi kredytami?",
        answer:
          "Kredyty z planu działają w Twoim miesiącu rozliczeniowym i odnawiają się przy przedłużeniu. Pakiety kredytów nigdy nie wygasają.",
      },
      cancel: {
        question: "Czy mogę zrezygnować?",
        answer:
          "Tak, w każdej chwili, właśnie tutaj. Plan i kredyty zostają do końca opłaconego okresu.",
      },
      free: {
        question: "Co zostaje za darmo?",
        answer:
          "Goście mogą wykorzystać do {{freeCreditsGuest}} darmowych kredytów miesięcznie. Do {{freeCreditsSignedIn}} darmowych kredytów miesięcznie dla zweryfikowanego konta, a z premią za newsletter do {{freeCreditsMax}}.",
      },
      api: {
        question: "Czy plan odblokowuje API?",
        answer:
          "Tak. Każdy plan i każdy pakiet kredytów odblokowuje klucze API dla klientów zgodnych z OpenAI i Anthropic. Darmowe kredyty nie.",
      },
      pay: {
        question: "Jak mogę zapłacić?",
        answer: "Kartą przez Whop albo kryptowalutą przez NOWPayments.",
      },
      more: "Więcej odpowiedzi w centrum pomocy",
    },
    heading: "Wybierz plan",
    subheading:
      "Świeże kredyty co miesiąc i dostęp do {{modelCount}} modeli AI. Anulujesz, kiedy chcesz.",
    changeHeading: "Zmień plan",
    changeSubheading: "Masz plan {{plan}}: {{credits}} kredytów miesięcznie.",
    recommended: "Polecany",
    current: "Twój plan",
    perMonth: "/ mies.",
    perYear: "/ rok",
    creditsPerMonth: "kredytów / mies.",
    picked: "{{plan}}: {{credits}} kredytów co miesiąc",
    pickedNote:
      "Dostęp do {{modelCount}} modeli AI. Kredyty odnawiane co miesiąc. Anulujesz, kiedy chcesz.",
    cta: {
      start: "Włącz {{plan}}",
      upgrade: "Przejdź na {{plan}}",
      downgrade: "Przejdź na {{plan}} przy odnowieniu",
      intervalYearly: "Przejdź na {{plan}} rocznie",
      intervalMonthly: "Przejdź na {{plan}} miesięcznie",
      current: "Twój obecny plan",
    },
    signInHint: "Załóż darmowe konto, żeby włączyć plan.",
    cryptoHint:
      "Płacisz krypto? Plus, Pro i Ultra co miesiąc lub rocznie, Starter rocznie.",
    confirm: {
      upgradeTitle: "Przejść na {{plan}}?",
      upgradeBody:
        "Teraz płacisz różnicę za resztę tego okresu, a dodatkowe kredyty wpadają od razu. Od następnego odnowienia: {{price}} miesięcznie za {{credits}} kredytów.",
      upgradeButton: "Zapłać i przejdź",
      downgradeAt: "Zmień plan {{date}}",
      downgradeAtBody:
        "Do {{date}} zachowasz obecny plan i kredyty. Dziś nie pobierzemy opłaty. Od tego dnia zapłacisz {{price}} {{period}} i otrzymasz co miesiąc {{credits}} kredytów zamiast {{previousCredits}}. Zachowasz dostęp do tych samych funkcji.",
      downgradeTitle: "Przejść na {{plan}}?",
      downgradeBody:
        "Zmiana wchodzi przy następnym odnowieniu, {{date}}. Do tego czasu zostajesz przy obecnym planie i kredytach. Potem: {{price}} miesięcznie za {{credits}} kredytów.",
      downgradeButton: "Zmień przy odnowieniu",
      intervalTitle: "Zmienić rozliczenie?",
      intervalBody:
        "Okres rozliczeniowy zaczyna się dziś od nowa, a Stripe rozlicza proporcjonalną różnicę. Nowy plan: {{plan}}, {{price}}{{period}}, {{credits}} kredytów miesięcznie.",
      intervalButton: "Zmień rozliczenie",
      checkoutNowBody:
        "Zapłacisz kartą {{price}} {{period}}. Plan {{plan}} zacznie obowiązywać dziś i będzie przyznawać {{credits}} kredytów miesięcznie. Dotychczasowe kredyty zachowają terminy ważności, a poprzedni plan się nie odnowi.",
      checkoutLaterBody:
        "Zapłacisz dziś kartą {{price}} {{period}}. Plan {{plan}} zacznie obowiązywać {{date}}, gdy skończy się opłacony okres. Do tego czasu zachowasz dotychczasowy plan i kredyty.",
      checkoutButton: "Przejdź do płatności",
      cancel: "Nie teraz",
      working: "Zmieniam...",
    },
    packsLocked: {
      title: "Pakiety kredytów: {{price}} za {{credits}} kredytów",
      body: "Pakiety doładowują aktywny plan. Najpierw włącz plan, potem dokupuj pakiety, kiedy zabraknie. Nigdy nie wygasają.",
    },
    topUp: {
      heading: "Doładuj",
      subheading:
        "Kredyty kończą się przed odnowieniem? Pakiety dochodzą do planu i nigdy nie wygasają.",
    },
  },
  buy: {
    provider: {
      stripe: "Karta, PayPal i portfele",
      stripeDescription: "Karta, PayPal, Apple Pay, Google Pay przez Stripe",
      nowpayments: "Krypto (NowPayments)",
      nowpaymentsDescription: "Zapłać Bitcoinem, Ethereum i innymi",
      cryptoAmountTooLow:
        "Ta kwota jest poniżej minimum dla krypto. Wybierz płatność roczną albo większy plan.",
    },
    login: "Zaloguj się",
    signup: "Zarejestruj się za darmo",
  },

  // Page metadata
  meta: {
    subscription: {
      title: "Subskrypcja",
      description: "Zarządzaj swoją subskrypcją i rozliczeniami",
    },
    buyCredits: {
      title: "Kup kredyty",
      description: "Kup dodatkowe kredyty na swoje konto",
    },
    history: {
      title: "Historia rozliczeń",
      description: "Zobacz historię rozliczeń i transakcji",
    },
    overview: {
      title: "Przegląd subskrypcji",
      description: "Zobacz status i szczegóły swojej subskrypcji",
    },
  },
};
