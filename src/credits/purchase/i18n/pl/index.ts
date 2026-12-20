import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },
  post: {
    title: "Kup kredyty",
    titleShort: "Kup kredyty",
    description: "Utwórz sesję płatności Stripe dla zakupu pakietu kredytów",
    container: {
      title: "Kup kredyty",
      description: "Kup pakiety kredytów do korzystania z funkcji AI",
    },
    quantity: {
      label: "Ilość",
      description: "Liczba pakietów kredytów do zakupu (1-10)",
      placeholder: "Wprowadź ilość (1-10)",
    },
    productId: {
      label: "Pakiet kredytów",
      description: "Wybierz rozmiar pakietu",
      placeholder: "Wybierz pakiet",
    },
    prefillPaymentEmail: {
      label: "Wpisz mój e-mail na stronie płatności",
      description:
        "Tylko krypto i płatność kartą przez NOWPayments. Przekazujemy Twój potwierdzony e-mail firmie ChangeNOW, która prowadzi tę stronę płatności, więc nie musisz go przepisywać. Po wyłączeniu pole zostaje puste.",
    },
    provider: {
      label: "Wybierz metodę płatności",
      description: "Wybierz sposób płatności za pakiet kredytów.",
      placeholder: "Wybierz dostawcę płatności",
      stripe: "Karta, PayPal i portfele",
      stripeDescription: "Karta, PayPal, Apple Pay, Google Pay przez Stripe",
      nowpayments: "Kryptowaluta",
      nowpaymentsDescription: "Zapłać Bitcoinem, Ethereum i innymi",
      cryptoMinimumDisabled:
        "Minimum {{min}} pakietów wymagane dla płatności krypto",
    },
    checkoutUrl: {
      content: "URL płatności",
    },
    sessionId: {
      content: "ID sesji",
    },
    totalAmount: {
      content: "Kwota całkowita (centy)",
    },
    totalCredits: {
      content: "Całkowita liczba kredytów",
    },
    pack: {
      addPack: "Dodaj jeden pakiet",
      removePack: "Odejmij jeden pakiet",
      qtyCredits: "{{count}} kredytów",
      title: "Pakiet kredytów",
      description: "Doładowanie do planu. Kredyty nigdy nie wygasają.",
      perPack: "/ pakiet",
      features: {
        credits: "{{count}} kredytów w zestawie",
        expiry: "Kredyty nigdy nie wygasają",
        bestFor: "Dokupujesz gdy miesięczne kredyty się kończą",
      },
      totalSummary:
        "{{totalCredits}} kredytów łącznie · {{totalPrice}} łącznie",
      planRequired: {
        title: "Pakiety doładowują plan",
        body: "Najpierw włącz plan, potem dokupuj pakiety, kiedy zabraknie. Plany od {{price}} miesięcznie.",
        cta: "Zobacz plany",
      },
      logIn: "Zaloguj się",
      signUp: "Załóż konto",
      signInToBuy:
        "Pakiety doładowują plan. Załóż darmowe konto i najpierw włącz plan.",
    },
    submit: {
      text: "Kup pakiet kredytów",
      loading: "Przetwarzanie...",
    },
    redirecting: "Przekierowanie do płatności...",
    openCheckout: "Otwórz płatność",
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Kup kredyty",
      loadingText: "Przetwarzanie...",
    },
    success: {
      title: "Płatność utworzona",
      description: "Sesja płatności Stripe została pomyślnie utworzona",
    },
    errors: {
      planRequired: {
        title: "Wymagany plan",
        description:
          "Pakiety kredytów doładowują aktywny plan. Najpierw wybierz plan, potem dokupuj pakiety kiedy chcesz.",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowa ilość zakupu",
      },
      network: {
        title: "Błąd sieci",
        description: "Błąd połączenia sieciowego",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Musisz być zalogowany, aby kupić kredyty",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do zakupu kredytów",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Zasób nie został znaleziony",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się utworzyć sesji płatności",
        detail: "Nie udało się rozpocząć płatności: {{error}}",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt zasobów",
      },
    },
  },
  errors: {
    userNotFound: {
      title: "Nie znaleziono użytkownika",
      description: "Nie można znaleźć konta użytkownika",
    },
    checkoutFailed: {
      title: "Płatność nie powiodła się",
      description: "Nie udało się utworzyć sesji płatności dla zakupu kredytów",
    },
  },
};
