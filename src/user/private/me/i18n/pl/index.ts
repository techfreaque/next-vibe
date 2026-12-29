import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  // Main user profile routes - typed from English
  get: {
    title: "Pobierz profil użytkownika",
    titleShort: "Mój profil",
    description: "Pobierz aktualne informacje o profilu użytkownika",
    response: {
      title: "Odpowiedź profilu użytkownika",
      description: "Aktualne dane profilu użytkownika",
      id: "ID użytkownika",
      leadId: "ID leadu",
      isPublic: "Profil publiczny",
      email: "Adres e-mail",
      privateName: "Nazwa prywatna",
      publicName: "Nazwa publiczna",
      locale: "Lokalizacja",
      isActive: "Status aktywny",
      emailVerified: "E-mail zweryfikowany",
      emailConfirmationDeferred: "Potwierdzenie e-maila na razie niepotrzebne",
      pendingEmail: "Oczekujący e-mail",
      requireTwoFactor: "Wymagana autoryzacja dwuskładnikowa",
      marketingConsent: "Zgoda marketingowa",
      userRoles: "Role użytkownika",
      roles: "Role",
      createdAt: "Utworzono",
      updatedAt: "Zaktualizowano",
      stripeCustomerId: "ID klienta Stripe",
      bio: "Bio",
      websiteUrl: "Strona internetowa",
      twitterUrl: "X / Twitter",
      youtubeUrl: "YouTube",
      instagramUrl: "Instagram",
      tiktokUrl: "TikTok",
      githubUrl: "GitHub",
      facebookUrl: "Facebook",
      discordUrl: "Discord",
      tribeUrl: "Tribe",
      rumbleUrl: "Rumble",
      odyseeUrl: "Odysee",
      nostrUrl: "Nostr",
      gabUrl: "Gab",
      creatorSlug: "URL profilu",
      creatorAccentColor: "Kolor akcentu",
      creatorHeaderImageUrl: "Obraz nagłówka",
      avatarUrl: "Zdjęcie profilowe",
      user: {
        title: "Informacje o użytkowniku",
        description: "Szczegóły profilu użytkownika",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      guest:
        "Nikt nie jest zalogowany: to gość, a goście nie mają profilu. Pojawi się po zalogowaniu lub rejestracji.",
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
        description: "Profil użytkownika nie został znaleziony",
        detail: "Nie znaleźliśmy Twojego profilu (użytkownik {{userId}})",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt danych",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Istnieją niezapisane zmiany",
      },
      internal: {
        title: "Błąd wewnętrzny",
        description: "Wystąpił wewnętrzny błąd serwera",
        detail:
          "Nie udało się wczytać Twojego profilu: {{error}} (użytkownik {{userId}})",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
    },
    success: {
      title: "Sukces",
      description: "Profil pobrano pomyślnie",
    },
  },
  update: {
    title: "Aktualizuj profil użytkownika",
    titleShort: "Aktualizuj profil",
    description: "Aktualizuj aktualne informacje o profilu użytkownika",
    groups: {
      basicInfo: {
        title: "Podstawowe informacje",
        description: "Zaktualizuj swoje podstawowe informacje profilowe",
      },
      profileDetails: {
        title: "Szczegóły profilu",
        description: "Zarządzaj szczegółami profilu i ustawieniami",
      },
      privacySettings: {
        title: "Ustawienia prywatności",
        description: "Kontroluj, kto może zobaczyć informacje o Twoim profilu",
      },
      profileInfo: {
        title: "Profil twórcy",
        description:
          "Bio, linki społecznościowe i branding dla stron Twoich skilli",
      },
    },
    fields: {
      email: {
        label: "Adres e-mail",
        description:
          "Twój adres do logowania. Nowy zaczyna działać dopiero po kliknięciu linku, który na niego wyślemy.",
        placeholder: "Wprowadź swój adres e-mail",
        help: "Twój adres e-mail będzie używany do powiadomień o koncie i komunikacji",
        validation: {
          invalid: "Wprowadź prawidłowy adres e-mail",
        },
      },
      currentPassword: {
        label: "Obecne hasło",
        description: "Dzięki temu wiemy, że to Ty zmieniasz adres e-mail.",
        placeholder: "Twoje obecne hasło",
      },
      privateName: {
        label: "Nazwa prywatna",
        description: "Twoja nazwa wewnętrzna/prywatna",
        placeholder: "Wprowadź swoją nazwę prywatną",
        help: "Twoja prywatna nazwa jest używana wewnętrznie i do prywatnej komunikacji",
        validation: {
          minLength: "Nazwa prywatna musi mieć co najmniej 2 znaki",
          maxLength: "Nazwa prywatna nie może przekraczać 50 znaków",
        },
      },
      publicName: {
        label: "Nazwa publiczna",
        description: "Twoja publiczna nazwa wyświetlana",
        placeholder: "Wprowadź swoją nazwę publiczną",
        help: "Twoja publiczna nazwa będzie widoczna dla innych użytkowników",
        validation: {
          minLength: "Nazwa publiczna musi mieć co najmniej 2 znaki",
          maxLength: "Nazwa publiczna nie może przekraczać 50 znaków",
        },
      },
      imageUrl: {
        label: "Zdjęcie profilowe",
        description: "URL do twojego zdjęcia profilowego",
        placeholder: "Wprowadź URL zdjęcia",
        help: "Podaj URL do zdjęcia, które będzie wyświetlane jako twoje zdjęcie profilowe",
        validation: {
          invalid: "Podaj prawidłowy URL zdjęcia",
        },
      },
      company: {
        label: "Firma",
        description: "Nazwa twojej firmy",
        placeholder: "Wprowadź nazwę firmy",
        help: "Nazwa firmy będzie wyświetlana w profilu",
        validation: {
          maxLength: "Nazwa firmy nie może przekraczać 100 znaków",
        },
      },
      visibility: {
        label: "Widoczność profilu",
        description: "Kto może widzieć twój profil",
        placeholder: "Wybierz ustawienie widoczności",
        help: "Wybierz, kto może przeglądać twój profil: publiczny (wszyscy), prywatny (tylko ty) lub tylko kontakty",
      },
      marketingConsent: {
        label: "Subskrybuj newsletter",
        description:
          "Sporadyczne aktualizacje o nowych modelach i funkcjach. Bez spamu, tylko to co ważne.",
        placeholder: "Włącz e-maile marketingowe",
        help: "Wybierz, czy chcesz otrzymywać e-maile marketingowe i komunikaty promocyjne",
      },
      bio: {
        label: "Bio",
        description: "Krótki opis o sobie",
        placeholder: "Opowiedz nam o sobie...",
        help: "Udostępnij krótki opis o sobie, który będzie widoczny w profilu",
        validation: {
          maxLength: "Bio nie może przekraczać 500 znaków",
        },
      },
      websiteUrl: {
        label: "Strona internetowa",
        description: "Twoja strona osobista lub firmowa",
        placeholder: "https://twojastrona.pl",
      },
      twitterUrl: {
        label: "X / Twitter",
        description: "URL Twojego profilu X (Twitter)",
        placeholder: "https://x.com/twojhandle",
      },
      youtubeUrl: {
        label: "YouTube",
        description: "URL Twojego kanału YouTube",
        placeholder: "https://youtube.com/@twójkanał",
      },
      instagramUrl: {
        label: "Instagram",
        description: "URL Twojego profilu Instagram",
        placeholder: "https://instagram.com/twojhandle",
      },
      tiktokUrl: {
        label: "TikTok",
        description: "URL Twojego profilu TikTok",
        placeholder: "https://tiktok.com/@twojhandle",
      },
      githubUrl: {
        label: "GitHub",
        description: "URL Twojego profilu GitHub",
        placeholder: "https://github.com/twójlogin",
      },
      facebookUrl: {
        label: "Facebook",
        description: "URL Twojej strony lub profilu na Facebooku",
        placeholder: "https://facebook.com/twojastrona",
      },
      discordUrl: {
        label: "Discord",
        description: "Link do Twojego serwera lub profilu Discord",
        placeholder: "https://discord.gg/twójserwer",
      },
      tribeUrl: {
        label: "Tribe",
        description: "URL Twojej społeczności Tribe",
        placeholder: "https://twojaspolecznosc.tribe.so",
      },
      rumbleUrl: {
        label: "Rumble",
        description: "URL Twojego kanalu Rumble",
        placeholder: "https://rumble.com/c/twojkanal",
      },
      odyseeUrl: {
        label: "Odysee",
        description: "URL Twojego kanalu Odysee",
        placeholder: "https://odysee.com/@twojkanal",
      },
      nostrUrl: {
        label: "Nostr",
        description: "Twoj profil Nostr lub adres npub",
        placeholder: "https://primal.net/p/npub1...",
      },
      gabUrl: {
        label: "Gab",
        description: "URL Twojego profilu Gab",
        placeholder: "https://gab.com/twojhandle",
      },
      creatorSlug: {
        label: "URL profilu",
        description: "Twój unikalny adres profilu widoczny w publicznym linku",
        placeholder: "jane-doe",
        validation: {
          invalid: "Tylko małe litery, cyfry i myślniki są dozwolone",
        },
      },
      creatorAccentColor: {
        label: "Kolor akcentu",
        description: "Kolor hex dla brandingu strony skilla (opcjonalnie)",
        placeholder: "#7c3aed",
      },
      creatorHeaderImageUrl: {
        label: "Obraz nagłówka",
        description: "URL obrazu bannera dla hero Twojej strony skilla",
        placeholder: "https://twojastrona.pl/banner.jpg",
      },
    },
    response: {
      title: "Zaktualizowany profil",
      description: "Twoje zaktualizowane informacje o profilu",
      success: "Aktualizacja pomyślna",
      message: "Twój profil został pomyślnie zaktualizowany",
      id: "ID użytkownika",
      leadId: "ID leadu",
      isPublic: "Profil publiczny",
      email: "Adres e-mail",
      privateName: "Nazwa prywatna",
      publicName: "Nazwa publiczna",
      locale: "Lokalizacja",
      isActive: "Status aktywny",
      emailVerified: "E-mail zweryfikowany",
      pendingEmail: "Oczekujący e-mail",
      emailChangePending:
        "Prawie gotowe. Kliknij link wysłany na {{email}}, żeby zmienić adres. Do tego czasu logujesz się przez {{current}}.",
      requireTwoFactor: "Wymagana autoryzacja dwuskładnikowa",
      marketingConsent: "Zgoda marketingowa",
      userRoles: "Role użytkownika",
      createdAt: "Utworzono",
      updatedAt: "Zaktualizowano",
      stripeCustomerId: "ID klienta Stripe",
      bio: "Bio",
      websiteUrl: "Strona internetowa",
      twitterUrl: "X / Twitter",
      youtubeUrl: "YouTube",
      instagramUrl: "Instagram",
      tiktokUrl: "TikTok",
      githubUrl: "GitHub",
      facebookUrl: "Facebook",
      discordUrl: "Discord",
      tribeUrl: "Tribe",
      rumbleUrl: "Rumble",
      odyseeUrl: "Odysee",
      nostrUrl: "Nostr",
      gabUrl: "Gab",
      creatorSlug: "URL profilu",
      creatorAccentColor: "Kolor akcentu",
      creatorHeaderImageUrl: "Obraz nagłówka",
      user: "Zaktualizowane informacje o użytkowniku",
      changesSummary: {
        title: "Podsumowanie zmian",
        description: "Podsumowanie zmian w profilu",
        totalChanges: "Całkowite zmiany",
        changedFields: "Zmienione pola",
        verificationRequired: "Wymagana weryfikacja",
        lastUpdated: "Ostatnio zaktualizowano",
      },
      nextSteps: "Następne kroki",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
        currentPasswordRequired:
          "Podaj obecne hasło, aby zmienić adres e-mail.",
        currentPasswordIncorrect:
          "To hasło jest nieprawidłowe. Adres e-mail się nie zmienił.",
        disposableEmail:
          "Tymczasowe skrzynki odpadają. Podaj stały adres e-mail.",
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
        description: "Profil użytkownika nie został znaleziony",
        detail:
          "Nie znaleźliśmy profilu do aktualizacji (użytkownik {{userId}})",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt danych",
        creatorSlugTaken: "Ta nazwa twórcy jest już zajęta - wybierz inną",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Istnieją niezapisane zmiany",
      },
      internal: {
        title: "Błąd wewnętrzny",
        description: "Wystąpił wewnętrzny błąd serwera",
        detail:
          "Nie udało się zapisać Twojego profilu: {{error}} (użytkownik {{userId}})",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
    },
    success: {
      title: "Sukces",
      description: "Profil zaktualizowano pomyślnie",
      nextSteps: "Zalecane następne kroki po aktualizacji profilu",
    },
  },
  delete: {
    title: "Usuń konto użytkownika",
    titleShort: "Usuń konto",
    description: "Trwale usuń swoje konto użytkownika",
    response: {
      title: "Status usunięcia",
      description: "Potwierdzenie usunięcia konta",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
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
        description: "Konto użytkownika nie zostało znalezione",
        detail: "Nie znaleźliśmy konta do usunięcia (użytkownik {{userId}})",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt danych",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Istnieją niezapisane zmiany",
      },
      billingCancelFailed:
        "Nie udało się anulować subskrypcji, więc konto NIE zostało usunięte - inaczej nadal byłyby pobierane opłaty. Spróbuj ponownie albo najpierw anuluj płatność w zakładce Subskrypcja.",
      internal: {
        title: "Błąd wewnętrzny",
        description: "Wystąpił wewnętrzny błąd serwera",
        detail:
          "Nie udało się usunąć Twojego konta: {{error}} (użytkownik {{userId}})",
        retry:
          "Nie udało się usunąć konta. Spróbuj ponownie - jeśli dalej nie działa, napisz do supportu.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
    },
    success: {
      title: "Sukces",
      description: "Konto usunięto pomyślnie",
    },
  },
  put: {
    response: {
      changedFields: {
        item: "Zmienione pole",
      },
    },
  },
  category: "Profil użytkownika",
  tag: "Profil użytkownika",
  tags: {
    profile: "profil",
    user: "użytkownik",
    account: "konto",
  },

  widget: {
    newsletter: {
      title: "Newsletter",
      subtitle:
        "Aktualności na skrzynkę i dodatkowe {{bonusCredits}} darmowych kredytów miesięcznie",
      subtitleNeutral: "Nowe modele i nowości prosto na skrzynkę",
    },
    loadState: {
      loading: "Ładowanie...",
      profileFailed: "Nie udało się wczytać profilu.",
      creditsFailed: "Saldo się nie wczytało. Dotknij, aby ponowić.",
      retry: "Ponów",
    },
    save: "Zapisz profil",
    saving: "Zapisywanie...",
    editProfile: "Edytuj profil",
    changePhoto: "Zmień zdjęcie",
    cancelEdit: "Anuluj",
    memberSince: "Członek od",
    stats: {
      plan: "Plan",
      credits: "Kredyty",
      member: "Z nami od",
    },
    profileCard: {
      title: "Profil twórcy",
      description: "Twoja publiczna tożsamość na platformie",
    },
    socialCard: {
      title: "Social linki",
      description: "Połącz swoje platformy",
    },
    emailCard: {
      title: "Twoja lista e-mail",
      description:
        "Zbieraj subskrybentów ze swoich skilli i profilu. Twoja lista, bez pośredników.",
      manage: "Zarządzaj",
    },
    previewCard: {
      title: "Twój publiczny profil",
      description: "Tak widzą cię inni",
    },
    noPreview: "Uzupełnij profil, aby zobaczyć podgląd",
    noSocials: "Nie dodano jeszcze żadnych linków społecznościowych",
    viewPublicProfile: "Zobacz publiczny profil",
    profileUrl: "Twój link",
    emailDeliveryFailed: {
      title: "Nie udało się dostarczyć wiadomości",
      description:
        "Skrzynka {{email}} odrzuciła naszą wiadomość. Zmień adres e-mail, aby otrzymywać od nas wiadomości.",
    },
    verifyNudge: {
      title: "Potwierdź e-mail",
      description:
        "Wysłaliśmy link na {{email}}. Czat działa i bez tego. Potwierdzenie pozwala odzyskać konto.",
      action: "Wyślij link ponownie",
    },
    pendingEmail: {
      title: "Zmiana e-maila czeka na Ciebie",
      description:
        "Kliknij link wysłany na {{email}}. Do tego czasu logujesz się przez {{current}}. Zapisz ponownie, żeby wysłać link jeszcze raz, albo zapisz obecny adres, żeby anulować.",
    },
    slugWarning:
      "Zmiana tego adresu URL spowoduje, że wszystkie istniejące linki do Twojego profilu przestaną działać.",
    bioPreview: "Podgląd",
    bioEdit: "Edytuj",
    skills: {
      title: "Moje Skille",
      chat: "Czatuj teraz",
      add: "Dodaj do kolekcji",
      public: "Społeczność",
      showLess: "Pokaż mniej",
      hubSubtitle: "{{count}} opublikowanych",
    },
    appearance: {
      title: "Wygląd",
      sectionHint: "Wygląd i język aplikacji.",
      theme: "Motyw",
      themeHint: "Jasny, ciemny lub jak w urządzeniu. Działa wszędzie.",
      light: "Jasny",
      dark: "Ciemny",
      system: "Systemowy",
      language: "Język",
      languageHint: "Język interfejsu i treści.",
    },
    chatPrefs: {
      title: "Czat",
      sectionHint: "Dostrój pracę asystenta.",
      searchProvider: "Wyszukiwarka",
      searchProviderHint: "Która wyszukiwarka odpowiada na Twoje zapytania.",
      automation: "Automatyzacja w tle",
      automationHint: "AI pracuje, gdy Cię nie ma.",
      on: "Wł.",
      off: "Wył.",
    },
    nav: {
      logoutHint: "Wyloguj na tym urządzeniu",
      logout: "Wyloguj się",
      back: "Wstecz",
    },
    sections: {
      account: "Konto",
      accountHint: "Plan, płatności, bezpieczeństwo i Twoje dane.",
      billingHint: "Plan, kredyty i zapisane adresy.",
      security: "Bezpieczeństwo",
      securityHint: "Trzymaj konto pod kluczem.",
      data: "Dane i prywatność",
      dataHint: "Twoje dane, Twoja decyzja.",
      cloudSync: "Synchronizacja z chmurą",
      cloudSyncHint: "Synchronizuj czaty z własną instalacją",
      creatorHint: "Rozwijaj zasięg i zarobki.",
      basics: "Podstawowe dane",
      basicsHint: "Imię, e-mail do logowania i powiadomienia.",
      subscription: "Subskrypcja",
      subscriptionHint: "Subskrybuj, by dostawać kredyty co miesiąc.",
      manageSubscription: "Zarządzaj",
      noSubscription: "Plan darmowy",
      upgrade: "Uaktualnij",
      addresses: "Adresy rozliczeniowe",
      addressCount: "{{count}} zapisanych",
      addAddress: "Dodaj adres",
      manageAddresses: "Zarządzaj",
      noAddresses: "Brak zapisanych",
      billing: "Rozliczeniowy",
      delivery: "Dostawczy",
      edit: "Edytuj",
      credits: "Kredyty",
      creditsAvailable: "dostępnych",
      password: "Hasło",
      passwordHint: "Zmień hasło",
      sessions: "Aktywne sesje",
      emailVerification: "Potwierdzenie e-maila",
      emailVerifiedHint: "Adres jest potwierdzony",
      emailUnverifiedHint: "Potwierdź adres. Dotknij, aby wysłać link ponownie",
      verified: "Potwierdzony",
      unverified: "Niepotwierdzony",
      twoFactor: "Uwierzytelnianie dwuskładnikowe",
      twoFactorHint: "Wymagaj kodu z aplikacji przy logowaniu",
      on: "Wł.",
      off: "Wył.",
      sessionsHint: "Zobacz urządzenia i wyloguj je",
      apiKeys: "Klucze API",
      apiKeysHint:
        "{{modelCount}} modeli do czatu w twoim kodzie, Codex albo Claude Code",
      exportData: "Eksportuj moje dane",
      exportDataHint: "Pobierz kopię wszystkiego, co o Tobie przechowujemy",
      importChats: "Importuj czaty z ChatGPT i Claude",
      importChatsHint: "Zabierz swoją historię. Rozmawiaj dalej bez cenzury.",
      creator: "Twórca",
      referral: "Program poleceń",
      referralHint: "Zarabiaj na każdej płatności, którą przyprowadzisz",
    },
    deleteAccount: {
      dangerZone: "Strefa zagrożenia",
      dangerDescription: "Bez odwrotu: profil, czaty, skille, pliki, kredyty.",
      button: "Usuń konto",
      confirmTitle: "Trwale usuń swoje konto",
      confirmDescription:
        "Twoje konto i wszystkie powiązane dane zostaną nieodwracalnie usunięte. Bez możliwości przywrócenia.",
      confirmLabel: 'Wpisz "DELETE" aby potwierdzić',
      confirmPlaceholder: "DELETE",
      confirmButton: "Usuń moje konto na zawsze",
      cancelButton: "Anuluj",
      whatGetsDeleted: "Co zostanie usunięte:",
      items: {
        profile: "Twój profil i wszystkie ustawienia",
        chats: "Cała historia czatów i wątki",
        skills: "Wszystkie własne skille i konfiguracje",
        files: "Wszystkie pliki cortex i wspomnienia",
        subscriptions: "Aktywne subskrypcje",
        credits: "Pozostałe kredyty",
      },
      deleting: "Usuwanie...",
      success: "Konto usunięte. Przekierowanie...",
    },
  },

  // Sub-routes
  avatar: {
    category: "Profil użytkownika",

    tag: "awatar",
    errors: {
      user_not_found: "Użytkownik nie znaleziony",
      failed_to_upload_avatar: "Nie udało się przesłać awatara",
      failed_to_delete_avatar: "Nie udało się usunąć awatara",
      invalid_file_type: "Nieprawidłowy typ pliku",
      file_too_large: "Plik zbyt duży",
    },
    debug: {
      uploadingUserAvatar: "Przesyłanie awatara użytkownika",
      errorUploadingUserAvatar: "Błąd podczas przesyłania awatara użytkownika",
      deletingUserAvatar: "Usuwanie awatara użytkownika",
      errorDeletingUserAvatar: "Błąd podczas usuwania awatara użytkownika",
    },
    success: {
      uploaded: "Awatar przesłany pomyślnie",
      deleted: "Awatar usunięty pomyślnie",
      nextSteps: {
        visible: "Twój awatar jest teraz widoczny w Twoim profilu",
        update:
          "Możesz go zaktualizować w dowolnym momencie w ustawieniach profilu",
        default: "Twój profil teraz pokazuje domyślny awatar",
        uploadNew:
          "Możesz przesłać nowy awatar w dowolnym momencie w ustawieniach profilu",
      },
    },
    upload: {
      title: "Prześlij Awatar",
      description: "Prześlij zdjęcie profilowe",
      groups: {
        fileUpload: {
          title: "Przesyłanie Pliku",
          description: "Wybierz i prześlij zdjęcie awatara",
        },
      },
      fields: {
        file: {
          label: "Zdjęcie Awatara",
          description: "Wybierz plik obrazu dla swojego awatara",
          placeholder: "Wybierz plik obrazu...",
          help: "Prześlij plik obrazu (JPG, PNG, GIF) do 5MB",
          validation: {
            maxSize: "Rozmiar pliku musi być mniejszy niż 5MB",
            imageOnly: "Dozwolone są tylko pliki obrazów",
            unsupportedFormat:
              "Nieobsługiwany format obrazu. Użyj JPEG, PNG, WebP lub GIF.",
          },
        },
      },
      response: {
        title: "Odpowiedź Przesyłania",
        label: "Wynik Przesyłania",
        description: "Odpowiedź przesyłania awatara",
        success: "Przesyłanie Pomyślne",
        message: "Twój awatar został pomyślnie przesłany",
        avatarUrl: "URL Awatara",
        uploadTime: "Czas Przesyłania",
        nextSteps: {
          item: "Następny Krok",
        },
      },
      errors: {
        validation: {
          title: "Błąd Walidacji",
          description: "Przesłany plik jest nieprawidłowy lub uszkodzony",
        },
        unauthorized: {
          title: "Brak Autoryzacji",
          description: "Musisz być zalogowany, aby przesłać awatar",
        },
        server: {
          title: "Błąd Serwera",
          description: "Nie udało się przetworzyć przesyłania awatara",
        },
        internal: {
          title: "Błąd Wewnętrzny",
          description: "Wystąpił wewnętrzny błąd serwera",
        },
        unknown: {
          title: "Nieznany Błąd",
          description: "Wystąpił nieoczekiwany błąd podczas przesyłania",
        },
        network: {
          title: "Błąd Sieci",
          description: "Wystąpił błąd sieci podczas przesyłania",
        },
        forbidden: {
          title: "Zabronione",
          description: "Nie masz uprawnień do przesyłania awatara",
        },
        notFound: {
          title: "Nie Znaleziono",
          description: "Żądany zasób nie został znaleziony",
        },
        unsaved: {
          title: "Niezapisane Zmiany",
          description: "Istnieją niezapisane zmiany",
        },
        conflict: {
          title: "Konflikt",
          description: "Wystąpił konflikt podczas przesyłania",
        },
      },
      success: {
        title: "Awatar Przesłany",
        description: "Twoje zdjęcie profilowe zostało pomyślnie przesłane",
      },
    },
    delete: {
      title: "Usuń Awatar",
      description: "Usuń obecne zdjęcie profilowe",
      response: {
        title: "Odpowiedź Usuwania",
        label: "Wynik Usuwania",
        description: "Odpowiedź usuwania awatara",
        success: "Usuwanie Pomyślne",
        message: "Twój awatar został pomyślnie usunięty",
        nextSteps: {
          item: "Następny Krok",
        },
      },
      errors: {
        validation: {
          title: "Błąd Walidacji",
          description: "Żądanie usunięcia awatara jest nieprawidłowe",
        },
        unauthorized: {
          title: "Brak Autoryzacji",
          description: "Musisz być zalogowany, aby usunąć swój awatar",
        },
        server: {
          title: "Błąd Serwera",
          description: "Nie udało się usunąć awatara",
        },
        internal: {
          title: "Błąd Wewnętrzny",
          description: "Wystąpił wewnętrzny błąd serwera",
        },
        unknown: {
          title: "Nieznany Błąd",
          description: "Wystąpił nieoczekiwany błąd podczas usuwania",
        },
        network: {
          title: "Błąd Sieci",
          description: "Wystąpił błąd sieci podczas usuwania",
        },
        forbidden: {
          title: "Zabronione",
          description: "Nie masz uprawnień do usuwania tego awatara",
        },
        notFound: {
          title: "Nie Znaleziono",
          description: "Awatar do usunięcia nie został znaleziony",
        },
        unsaved: {
          title: "Niezapisane Zmiany",
          description: "Istnieją niezapisane zmiany",
        },
        conflict: {
          title: "Konflikt",
          description: "Wystąpił konflikt podczas usuwania",
        },
      },
      success: {
        title: "Awatar Usunięty",
        description: "Twoje zdjęcie profilowe zostało pomyślnie usunięte",
      },
    },
  },
  password: {
    category: "Profil użytkownika",

    title: "Zmień Hasło",
    description: "Bezpiecznie zaktualizuj hasło do swojego konta",
    tag: "zmiana-hasła",
    debug: {
      updatingPassword: "Aktualizowanie hasła",
      errorUpdatingPassword: "Błąd podczas aktualizacji hasła",
      settingPassword: "Ustawianie hasła",
      errorSettingPassword: "Błąd podczas ustawiania hasła",
    },
    groups: {
      currentCredentials: {
        title: "Obecne Hasło",
        description: "Zweryfikuj swoje obecne hasło, aby kontynuować",
      },
      newCredentials: {
        title: "Nowe Hasło",
        description: "Wybierz silne nowe hasło dla swojego konta",
      },
    },
    currentPassword: {
      label: "Obecne Hasło",
      description: "Wprowadź swoje obecne hasło",
      placeholder: "Wprowadź obecne hasło",
      help: "Wprowadź swoje obecne hasło, aby zweryfikować swoją tożsamość przed zmianą",
    },
    newPassword: {
      label: "Nowe Hasło",
      description: "Wprowadź nowe hasło (minimum 8 znaków)",
      placeholder: "Wprowadź nowe hasło",
      help: "Wybierz silne hasło z co najmniej 8 znakami, w tym literami, cyframi i symbolami",
    },
    confirmPassword: {
      label: "Potwierdź Hasło",
      description: "Potwierdź swoje nowe hasło",
      placeholder: "Potwierdź nowe hasło",
      help: "Ponownie wprowadź nowe hasło, aby upewnić się, że zostało wpisane poprawnie",
    },
    twoFactorCode: {
      label: "Kod Dwuskładnikowy",
      description:
        "Wprowadź kod uwierzytelniania dwuskładnikowego, jeśli jest włączony",
      placeholder: "Wprowadź kod 2FA",
    },
    response: {
      title: "Odpowiedź Zmiany Hasła",
      description: "Odpowiedź na operację zmiany hasła",
      success: "Hasło zostało pomyślnie zaktualizowane",
      message: "Wiadomość o statusie",
      securityTip: "Wskazówka bezpieczeństwa",
      nextSteps: {
        item: "Następne kroki",
      },
    },
    validation: {
      currentPassword: {
        minLength: "Obecne hasło musi mieć co najmniej 8 znaków",
      },
      newPassword: {
        minLength: "Nowe hasło musi mieć co najmniej 8 znaków",
      },
      confirmPassword: {
        minLength: "Potwierdzenie hasła musi mieć co najmniej 8 znaków",
      },
      passwords: {
        mismatch: "Hasła nie są zgodne",
      },
    },
    errors: {
      passwords_do_not_match: "Hasła nie pasują do siebie",
      user_not_found: "Użytkownik nie znaleziony",
      incorrect_password: "Nieprawidłowe hasło",
      update_failed: "Nie udało się zaktualizować hasła",
      token_creation_failed: "Nie udało się utworzyć tokenu hasła",
      two_factor_code_required:
        "Wymagany kod uwierzytelniania dwuskładnikowego",
      invalid_two_factor_code:
        "Nieprawidłowy kod uwierzytelniania dwuskładnikowego",
      invalid_request: {
        title: "Nieprawidłowe Żądanie",
        description: "Żądanie zmiany hasła jest nieprawidłowe",
      },
      validation: {
        title: "Błąd Walidacji",
        description: "Sprawdź swoje dane i spróbuj ponownie",
      },
      unauthorized: {
        title: "Brak Autoryzacji",
        description: "Musisz być zalogowany, aby zmienić hasło",
      },
      server: {
        title: "Błąd Serwera",
        description: "Nie udało się zaktualizować hasła z powodu błędu serwera",
      },
      unknown: {
        title: "Nieznany Błąd",
        description: "Wystąpił nieoczekiwany błąd podczas aktualizacji hasła",
      },
      network: {
        title: "Błąd Sieci",
        description: "Połączenie sieciowe nie powiodło się",
      },
      forbidden: {
        title: "Dostęp Zabroniony",
        description: "Nie masz uprawnień do wykonania tej czynności",
      },
      notFound: {
        title: "Użytkownik Nie Znaleziony",
        description: "Nie można znaleźć konta użytkownika",
      },
      unsavedChanges: {
        title: "Niezapisane Zmiany",
        description: "Masz niezapisane zmiany, które zostaną utracone",
      },
      conflict: {
        title: "Konflikt Danych",
        description: "Wystąpił konflikt podczas aktualizacji hasła",
      },
    },
    success: {
      updated: "Hasło zaktualizowane pomyślnie",
      securityTip:
        "Aby zwiększyć bezpieczeństwo, włącz uwierzytelnianie dwuskładnikowe",
      nextSteps: {
        logoutOther:
          "Wszystkie inne sesje zostały wylogowane ze względów bezpieczeństwa",
        enable2fa:
          "Rozważ włączenie uwierzytelniania dwuskładnikowego dla lepszego bezpieczeństwa",
      },
      title: "Hasło Zaktualizowane",
      description: "Twoje hasło zostało pomyślnie zaktualizowane",
    },
    update: {
      success: {
        title: "Hasło Zaktualizowane",
        description: "Twoje hasło zostało pomyślnie zaktualizowane",
      },
      errors: {
        unknown: {
          title: "Nieznany Błąd",
          description: "Wystąpił nieoczekiwany błąd podczas aktualizacji hasła",
        },
      },
    },
  },
  addresses: {
    category: "Adresy",
    tag: "addresses",

    list: {
      title: "Moje adresy",
      description: "Lista zapisanych adresów",
      response: {
        addresses: "Adresy",
      },
      widget: {
        addAddress: "Dodaj adres",
        edit: "Edytuj",
        delete: "Usuń",
        billing: "Rozliczeniowy",
        delivery: "Dostawczy",
        empty: "Brak zapisanych adresów",
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Nieprawidłowe żądanie",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Wymagane logowanie",
        },
        forbidden: { title: "Zabronione", description: "Brak dostępu" },
        notFound: { title: "Nie znaleziono", description: "Brak adresów" },
        conflict: { title: "Konflikt", description: "Konflikt danych" },
        network: { title: "Błąd sieci", description: "Wystąpił błąd sieci" },
        unsavedChanges: {
          title: "Niezapisane zmiany",
          description: "Są niezapisane zmiany",
        },
        internal: {
          title: "Błąd serwera",
          description: "Wewnętrzny błąd serwera",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieznany błąd",
        },
      },
      success: { title: "Sukces", description: "Adresy pobrane" },
    },

    create: {
      title: "Dodaj adres",
      description: "Zapisz nowy adres na koncie",
      fields: {
        label: {
          label: "Nazwa",
          description: "Nazwij ten adres (np. Dom, Biuro)",
          placeholder: "Dom",
        },
        fullName: {
          label: "Imię i nazwisko",
          description: "Osoba kontaktowa dla adresu",
          placeholder: "Jan Kowalski",
        },
        company: {
          label: "Firma",
          description: "Nazwa firmy (opcjonalnie)",
          placeholder: "Przykład Sp. z o.o.",
        },
        phone: {
          label: "Telefon",
          description: "Numer kontaktowy",
          placeholder: "+48 22 000 00 00",
        },
        vatNumber: {
          label: "NIP",
          description: "Numer identyfikacji podatkowej VAT",
          placeholder: "PL1234567890",
        },
        taxId: {
          label: "REGON",
          description: "Krajowy identyfikator podatkowy",
          placeholder: "123456789",
        },
        addressLine1: {
          label: "Adres (linia 1)",
          description: "Ulica i numer",
          placeholder: "ul. Przykładowa 1",
        },
        addressLine2: {
          label: "Adres (linia 2)",
          description: "Mieszkanie, piętro (opcjonalnie)",
          placeholder: "m. 5",
        },
        city: {
          label: "Miasto",
          description: "Miasto",
          placeholder: "Warszawa",
        },
        region: {
          label: "Województwo / Region",
          description: "Województwo lub region (opcjonalnie)",
          placeholder: "Mazowieckie",
        },
        postalCode: {
          label: "Kod pocztowy",
          description: "Kod pocztowy",
          placeholder: "00-001",
        },
        country: {
          label: "Kraj",
          description: "Kod kraju ISO 3166-1 alpha-2",
          placeholder: "PL",
        },
        isDefaultBilling: {
          label: "Domyślny adres rozliczeniowy",
          description: "Użyj jako domyślny adres rozliczeniowy",
        },
        isDefaultDelivery: {
          label: "Domyślny adres dostawy",
          description: "Użyj jako domyślny adres dostawy",
        },
      },
      response: {
        id: "ID adresu",
        label: "Nazwa",
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Sprawdź wymagane pola",
        },
        unauthorized: {
          title: "Brak autoryzacji",
          description: "Wymagane logowanie",
        },
        forbidden: { title: "Zabronione", description: "Brak dostępu" },
        notFound: {
          title: "Nie znaleziono",
          description: "Użytkownik nie znaleziony",
        },
        conflict: { title: "Konflikt", description: "Konflikt danych" },
        network: { title: "Błąd sieci", description: "Wystąpił błąd sieci" },
        unsavedChanges: {
          title: "Niezapisane zmiany",
          description: "Są niezapisane zmiany",
        },
        internal: {
          title: "Błąd serwera",
          description: "Wewnętrzny błąd serwera",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieznany błąd",
        },
      },
      success: {
        title: "Adres zapisany",
        description: "Adres dodany do konta",
      },
      widget: {
        saved: "Adres zapisany.",
        backToAddresses: "Wróć do adresów",
      },
    },
  },
  emailChange: {
    subject: "Potwierdź nowy adres e-mail w {{appName}}",
    title: "Potwierdź nowy adres e-mail",
    previewText: "Jedno kliknięcie i {{appName}} używa tego adresu.",
    greeting: "Cześć {{name}},",
    body: "Poprosiłeś o zmianę adresu e-mail konta {{appName}}. Potwierdź nowy adres, aby zakończyć zmianę. Do tego czasu z kontem pozostaje powiązany dotychczasowy adres.",
    button: "Potwierdź nowy adres e-mail",
    expiry:
      "Ten link jest ważny przez {{days}} dni. Nie prosiłeś o tę zmianę? Możesz zignorować tę wiadomość. Dotychczasowy adres e-mail pozostanie bez zmian.",
    signoff: "Zespół {{appName}}",
    errors: {
      failed: "Nie udało się przygotować e-maila z potwierdzeniem.",
    },
    template: {
      name: "Potwierdzenie zmiany e-maila",
      description: "Wysyłany na nowy adres, gdy użytkownik zmienia e-mail",
      category: "Konto",
    },
  },
};
