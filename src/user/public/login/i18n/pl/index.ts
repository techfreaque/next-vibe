import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Użytkownicy",
  title: "Witaj ponownie",
  titleShort: "Zaloguj",
  description:
    "Uzyskaj dostęp do niecenzurowanych modeli AI i historii rozmów.",
  accountIntro: "Zaloguj się na swoje konto.",
  tag: "Uwierzytelnianie",
  options: {
    category: "Użytkownicy",

    title: "Opcje Logowania",
    description: "Opcje konfiguracji logowania",
    tag: "opcje-logowania",
    container: {
      title: "Konfiguracja Logowania",
      description: "Skonfiguruj ustawienia i opcje logowania",
    },
    fields: {
      email: {
        label: "Adres E-mail",
        description: "Wprowadź swój adres e-mail",
        placeholder: "twoj@email.com",
      },
      allowPasswordAuth: {
        label: "Zezwól na Uwierzytelnienie Hasłem",
        description: "Włącz uwierzytelnienie oparte na haśle",
      },
      allowSocialAuth: {
        label: "Zezwól na Uwierzytelnienie Społecznościowe",
        description: "Włącz uwierzytelnienie przez dostawców społecznościowych",
      },
      maxAttempts: {
        label: "Maksymalna Liczba Prób Logowania",
        description: "Maksymalna liczba dozwolonych prób logowania",
      },
      requireTwoFactor: {
        label: "Wymagaj Uwierzytelnienie Dwuskładnikowe",
        description: "Wymagaj 2FA do logowania użytkownika",
      },
      socialProviders: {
        label: "Dostawcy Społecznościowi",
        description: "Dostępni dostawcy uwierzytelnienia społecznościowego",
      },
      socialProvider: {
        title: "Dostawca Społecznościowy",
        description: "Konfiguracja dostawcy uwierzytelnienia społecznościowego",
        enabled: {
          label: "Włączony",
          description: "Czy ten dostawca jest włączony",
        },
        name: {
          label: "Nazwa Dostawcy",
          description: "Nazwa dostawcy społecznościowego",
        },
        providers: {
          label: "Opcje Dostawcy",
          description: "Dostępne opcje dostawcy społecznościowego",
        },
      },
    },
    response: {
      title: "Odpowiedź Opcji Logowania",
      description: "Dostępne opcje konfiguracji logowania",
      success: {
        badge: "Sukces",
      },
      message: {
        content: "Wiadomość statusu",
      },
      forUser: {
        content: "Adres e-mail",
      },
      loginMethods: {
        title: "Metody Logowania",
        description: "Dostępne metody uwierzytelnienia",
        password: {
          title: "Logowanie hasłem",
          description: "Standardowe uwierzytelnienie hasłem",
          enabled: {
            badge: "Włączone",
          },
        },
        social: {
          title: "Logowanie społecznościowe",
          description: "Opcje uwierzytelnienia społecznościowego",
          enabled: {
            badge: "Włączone",
          },
          providers: {
            item: {
              title: "Dostawca Społecznościowy",
              description: "Dostawca uwierzytelnienia społecznościowego",
            },
            name: {
              content: "Nazwa dostawcy",
            },
            id: {
              content: "ID dostawcy",
            },
            enabled: {
              badge: "Dostępny",
            },
            description: "Opis dostawcy",
          },
        },
      },
      security: {
        title: "Ustawienia bezpieczeństwa",
        description: "Podsumowanie wymagań bezpieczeństwa",
        maxAttempts: {
          content: "Maksymalna liczba prób logowania",
        },
        requireTwoFactor: {
          badge: "Wymagane 2FA",
        },
      },
      recommendations: {
        item: "Zalecana opcja logowania",
      },
    },
    errors: {
      validation: {
        title: "Błąd Walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      unauthorized: {
        title: "Nieautoryzowany",
        description: "Wymagane uwierzytelnienie",
      },
      server: {
        title: "Błąd Serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
      },
      unknown: {
        title: "Nieznany Błąd",
        description: "Wystąpił nieznany błąd",
      },
      network: {
        title: "Błąd Sieci",
        description: "Wystąpił błąd sieci",
      },
      forbidden: {
        title: "Zabronione",
        description: "Dostęp zabroniony",
      },
      notFound: {
        title: "Nie Znaleziono",
        description: "Zasób nie został znaleziony",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt danych",
      },
      unsavedChanges: {
        title: "Niezapisane Zmiany",
        description: "Zmiany nie zostały zapisane",
      },
    },
    success: {
      title: "Sukces",
      description: "Opcje logowania pobrane pomyślnie",
    },
    post: {
      title: "Opcje Logowania",
      description: "Pobierz dostępne opcje logowania",
      response: {
        title: "Odpowiedź Opcji Logowania",
        description: "Dostępne opcje konfiguracji logowania",
      },
      errors: {
        validation: {
          title: "Błąd Walidacji",
          description: "Nieprawidłowe parametry żądania",
        },
        unauthorized: {
          title: "Nieautoryzowany",
          description: "Wymagane uwierzytelnienie",
        },
        server: {
          title: "Błąd Serwera",
          description: "Wystąpił wewnętrzny błąd serwera",
        },
        unknown: {
          title: "Nieznany Błąd",
          description: "Wystąpił nieznany błąd",
        },
      },
      success: {
        description: "Opcje logowania pobrane pomyślnie",
      },
    },
    enums: {
      socialProviders: {
        google: "Google",
        github: "GitHub",
        facebook: "Facebook",
      },
    },
    messages: {
      successMessage: "Opcje logowania pobrane pomyślnie",
      passwordAuthDescription: "Zaloguj się za pomocą adresu e-mail i hasła",
      socialAuthDescription:
        "Logowanie przez media społecznościowe jeszcze nie działa. Użyj e-maila i hasła.",
      continueWithProvider: "Kontynuuj z {{provider}}",
      twoFactorRequired: "Zwiększone bezpieczeństwo: wymagane 2FA",
      standardSecurity: "Standardowe wymagania bezpieczeństwa",
      tryPasswordFirst: "Wypróbuj najpierw logowanie hasłem",
      useSocialLogin: "Użyj logowania społecznościowego",
      socialLoginFaster:
        "Logowanie społecznościowe jest szybsze dla nowych użytkowników",
    },
  },
  actions: {
    submit: "Zaloguj",
    submitting: "Logowanie...",
  },
  fields: {
    email: {
      label: "Twój e-mail",
      description: "E-mail, którego użyłeś do rejestracji.",
      placeholder: "Wpisz e-mail",
      validation: {
        required: "E-mail jest wymagany",
        invalid: "Wpisz prawidłowy adres e-mail",
      },
    },
    password: {
      label: "Twoje hasło",
      description: "Wpisz hasło, które ustaliłeś podczas rejestracji.",
      placeholder: "Wpisz hasło",
      help: "Wpisz hasło do swojego konta",
      validation: {
        required: "Hasło jest wymagane",
        minLength: "Hasło musi mieć co najmniej 8 znaków",
      },
    },
    twoFactorCode: {
      label: "Kod uwierzytelniający",
      description: "Użyj kodu z aplikacji lub kodu odzyskiwania.",
      placeholder: "6-cyfrowy kod",
    },
    rememberMe: {
      label: "Zapamiętaj mnie",
    },
  },
  emailCode: "Kod potwierdzający z e-maila",
  twoFactorStep: {
    title: "Drugi krok",
    helper: "Wpisz 6-cyfrowy kod z aplikacji uwierzytelniającej.",
    recoveryHelper:
      "Wpisz jeden ze swoich kodów odzyskiwania. Każdy działa raz.",
    codeLabel: "Kod uwierzytelniający",
    recoveryLabel: "Kod odzyskiwania",
    recoveryPlaceholder: "XXXXX-XXXXX",
    useRecovery: "Użyj kodu odzyskiwania",
    useApp: "Użyj aplikacji uwierzytelniającej",
    verify: "Zweryfikuj",
    verifying: "Weryfikuję...",
    back: "Wstecz",
  },
  groups: {
    credentials: {
      title: "Dane logowania",
      description: "Wprowadź informacje logowania",
    },
    options: {
      title: "Opcje logowania",
      description: "Dodatkowe preferencje logowania i ustawienia",
    },
    preferences: {
      title: "Preferencje logowania",
      description: "Dodatkowe opcje logowania",
    },
    advanced: {
      title: "Opcje zaawansowane",
      description: "Zaawansowane ustawienia logowania",
    },
  },
  footer: {
    forgotPassword: "Zapomniałeś hasła?",
    createAccount: "Nie masz konta? Zarejestruj się",
  },
  response: {
    title: "Odpowiedź logowania",
    description: "Dane odpowiedzi logowania",
    success: "Logowanie pomyślne",
    message: "Komunikat statusu",
    user: {
      title: "Szczegóły użytkownika",
      description: "Informacje o zalogowanym użytkowniku",
      id: "ID użytkownika",
      email: "Adres e-mail",
      firstName: "Imię",
      lastName: "Nazwisko",
      privateName: "Nazwa prywatna",
      publicName: "Nazwa publiczna",
      imageUrl: "Zdjęcie profilowe",
    },
    sessionInfo: {
      title: "Informacje o sesji",
      description: "Szczegóły sesji użytkownika",
      expiresAt: "Sesja wygasa",
      rememberMeActive: "Status zapamiętaj mnie",
      loginLocation: "Lokalizacja logowania",
    },
    nextSteps: {
      title: "Następne kroki",
      item: "Następne kroki",
    },
  },
  errors: {
    title: "Błąd logowania",
    account_suspended:
      "Konto zawieszone. Uważasz, że to pomyłka? Napisz do supportu.",
    account_locked:
      "Za dużo nieudanych prób. Spróbuj ponownie za {{minutes}} min albo zresetuj hasło. Nie masz konta? Zarejestruj się.",
    account_locked_wait:
      "Za dużo nieudanych prób. Spróbuj ponownie za {{minutes}} min. Nie masz konta? Zarejestruj się.",
    accountLocked: "Konto jest zablokowane",
    accountLockedDescription:
      "Twoje konto zostało zablokowane. Skontaktuj się z pomocą techniczną.",
    pendingEmail: "Potwierdź adres e-mail, aby się zalogować.",
    resendPending: "Wyślij wiadomość z potwierdzeniem ponownie",
    invalid_credentials:
      "Błędny e-mail lub hasło. Nie masz jeszcze konta? Najpierw się zarejestruj.",
    shippedPassword:
      "To hasło jest dostarczane z aplikacją i każdy je zna. Ustaw własne na stronie konfiguracji.",
    shippedPasswordReset:
      "To hasło jest dostarczane z aplikacją i każdy je zna. Ustaw własne przez link do odzyskiwania hasła.",
    two_factor_required: "Wymagana dwuskładnikowa autoryzacja",
    invalid_two_factor_code: "Nieprawidłowy kod uwierzytelniający",
    auth_error: "Logowanie dla {{email}} nie powiodło się: {{error}}",
    user_not_found: "Nie znaleziono użytkownika {{userId}}",
    session_creation_failed:
      "Nie udało się utworzyć sesji dla {{userId}}: {{error}}",
    token_save_failed: "Nie udało się zapisać tokenu uwierzytelniania",
    validation: {
      title: "Walidacja nie powiodła się",
      description: "Sprawdź swoje dane wejściowe",
    },
    unauthorized: {
      title: "Logowanie nie powiodło się",
      description: "Nieprawidłowe dane logowania",
    },
    unknown: {
      title: "Błąd logowania",
      description: "Wystąpił błąd podczas logowania",
    },
    network: {
      title: "Błąd sieci",
      description: "Połączenie nie powiodło się",
    },
    forbidden: {
      title: "Dostęp zabroniony",
      description: "Logowanie nie jest dozwolone",
    },
    notFound: {
      title: "Użytkownik nie znaleziony",
      description: "Konto użytkownika nie zostało znalezione",
    },
    unsaved: {
      title: "Niezapisane zmiany",
      description: "Zmiany nie zostały zapisane",
    },
    conflict: {
      title: "Konflikt logowania",
      description: "Wykryto konflikt logowania",
    },
    server: {
      title: "Błąd serwera",
      description: "Wystąpił wewnętrzny błąd serwera",
    },
  },
  success: {
    title: "Zalogowano pomyślnie",
    description: "Jesteś teraz zalogowany",
    message: "Witaj ponownie! Zalogowałeś się pomyślnie.",
  },
  token: {
    save: {
      failed: "Nie udało się zapisać tokenu uwierzytelniania",
      success: "Token uwierzytelniania został pomyślnie zapisany",
    },
  },
  process: {
    failed: "Proces logowania nie powiódł się",
  },
  enums: {
    socialProviders: {
      google: "Google",
      github: "GitHub",
      facebook: "Facebook",
    },
  },
  dev: {
    quickLogin: "Szybkie logowanie (Dev)",
  },
};
