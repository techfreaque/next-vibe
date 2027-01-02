import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    sharing: "Udostępnianie",
  },
  // Top-level keys used across methods
  empty: "",
  linkId: {
    label: "ID linku",
  },
  label: {
    label: "Etykieta",
    description: "Opcjonalna etykieta do identyfikacji tego linku",
    placeholder: "Wprowadź etykietę dla tego linku udostępniania",
  },
  allowPosting: {
    label: "Zezwalaj na publikowanie",
    description:
      "Niedostępne: link udostępniania pozwala tylko czytać. Zostaw wyłączone.",
  },
  requireAuth: {
    label: "Wymagaj uwierzytelnienia",
    description:
      "Wymagaj od użytkowników zalogowania się, aby uzyskać dostęp do tego linku",
  },
  shareLink: {
    label: "Etykieta",
    shareUrl: "Adres URL udostępniania",
    active: "Aktywny",
    allowPosting: "Zezwalaj na publikowanie",
    requireAuth: "Wymagaj uwierzytelnienia",
    accessCount: "Liczba dostępów",
    lastAccessedAt: "Ostatni dostęp",
    createdAt: "Utworzono",
    editAction: "Edytuj",
    deleteAction: "Odwołaj",
  },
  shareLinks: {
    emptyTitle: "Brak linków udostępniania",
    emptyDescription:
      "Utwórz link udostępniania, aby udostępnić ten wątek innym",
  },
  get: {
    title: "Pobierz linki udostępniania",
    titleShort: "Linki udostępniania",
    description: "Pobierz wszystkie linki udostępniania dla wątku",
    container: {
      title: "Linki udostępniania",
      description: "Wszystkie linki udostępniania dla tego wątku",
    },
    response: {
      shareLink: {
        title: "Link udostępniania",
        id: {
          content: "ID linku",
        },
        token: {
          content: "Token udostępniania",
        },
        label: {
          content: "Etykieta",
        },
        allowPosting: {
          content: "Zezwalaj na publikowanie",
        },
        requireAuth: {
          content: "Wymagaj uwierzytelnienia",
        },
        active: {
          content: "Aktywny",
        },
        accessCount: {
          content: "Liczba dostępów",
        },
        lastAccessedAt: {
          content: "Ostatni dostęp",
        },
        createdAt: {
          content: "Utworzono",
        },
        editAction: {
          text: "Edytuj",
        },
        deleteAction: {
          text: "Odwołaj",
        },
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description:
          "Musisz być zalogowany, aby wyświetlić linki udostępniania",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do wyświetlenia tych linków",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Wątek lub link udostępniania nie został znaleziony",
        detail: "Nie znaleziono wątku: {{threadId}}",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się pobrać linków udostępniania",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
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
        description: "Ten zasób został zmodyfikowany",
      },
    },
    backButton: {
      label: "Wstecz",
    },
    success: {
      title: "Sukces",
      description: "Linki udostępniania pobrane pomyślnie",
    },
  },
  post: {
    title: "Utwórz link udostępniania",
    titleShort: "Udostępnij link",
    description:
      "Utwórz link do czytania czatu. Tylko dla czatów z udostępnionego folderu i tylko przez ich właściciela.",
    container: {
      title: "Nowy link udostępniania",
      description: "Skonfiguruj swój nowy link udostępniania",
    },
    label: {
      label: "Etykieta",
      description: "Opcjonalna etykieta do identyfikacji tego linku",
      placeholder: "Wprowadź etykietę dla tego linku udostępniania",
    },
    allowPosting: {
      label: "Zezwalaj na publikowanie",
      description:
        "Niedostępne: link udostępniania pozwala tylko czytać. Zostaw wyłączone.",
    },
    requireAuth: {
      label: "Wymagaj uwierzytelnienia",
      description:
        "Wymagaj od użytkowników zalogowania się, aby uzyskać dostęp do tego linku",
    },
    response: {
      id: {
        content: "ID linku",
      },
      token: {
        content: "Token udostępniania",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry linku udostępniania",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Musisz być zalogowany, aby tworzyć linki udostępniania",
      },
      forbidden: {
        title: "Zabronione",
        description:
          "Tylko wątki w folderze Udostępnione mogą być udostępniane przez linki",
        sharedFolderOnly:
          "Link udostępniania działa tylko dla czatów w folderze udostępnionych. Ten czat tam nie jest.",
        ownerOnly:
          "Link udostępniania może utworzyć tylko właściciel tego czatu.",
        readOnly:
          "Link udostępniania pozwala tylko czytać. Kto go otworzy, nie może pisać na czacie.",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Wątek nie został znaleziony",
        detail: "Nie znaleziono wątku: {{threadId}}",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się utworzyć linku udostępniania",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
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
        description: "Ten zasób został zmodyfikowany",
      },
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Utwórz link",
      loadingText: "Tworzenie…",
    },
    success: {
      title: "Sukces",
      description: "Link udostępniania utworzony pomyślnie",
    },
  },
  patch: {
    title: "Zaktualizuj link udostępniania",
    titleShort: "Edytuj link",
    description: "Zaktualizuj istniejący link udostępniania",
    container: {
      title: "Zaktualizuj link udostępniania",
      description: "Zmodyfikuj ustawienia linku udostępniania",
    },
    linkId: {
      label: "ID linku",
      description: "ID linku do zaktualizowania",
    },
    label: {
      label: "Etykieta",
      description: "Opcjonalna etykieta do identyfikacji tego linku",
      placeholder: "Wprowadź etykietę dla tego linku udostępniania",
    },
    allowPosting: {
      label: "Zezwalaj na publikowanie",
      description:
        "Niedostępne: link udostępniania pozwala tylko czytać. Zostaw wyłączone.",
    },
    requireAuth: {
      label: "Wymagaj uwierzytelnienia",
      description:
        "Wymagaj od użytkowników zalogowania się, aby uzyskać dostęp do tego linku",
    },
    deleteAction: {
      text: "Odwołaj link",
    },
    response: {
      id: {
        content: "ID linku",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry aktualizacji",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description:
          "Musisz być zalogowany, aby aktualizować linki udostępniania",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do aktualizacji tego linku",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Link udostępniania nie został znaleziony",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się zaktualizować linku udostępniania",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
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
        description: "Ten zasób został zmodyfikowany",
      },
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Zapisz zmiany",
      loadingText: "Zapisywanie…",
    },
    success: {
      title: "Sukces",
      description: "Link udostępniania zaktualizowany pomyślnie",
    },
  },
  delete: {
    title: "Unieważnij link udostępniania",
    titleShort: "Unieważnij link",
    description: "Unieważnij aktywny link udostępniania",
    container: {
      title: "Unieważnij link udostępniania",
      description: "To spowoduje trwałe dezaktywowanie linku",
    },
    linkId: {
      label: "ID linku",
      description: "ID linku do unieważnienia",
    },
    response: {
      id: {
        content: "ID linku",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe ID linku",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description:
          "Musisz być zalogowany, aby unieważnić linki udostępniania",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do unieważnienia tego linku",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Link udostępniania nie został znaleziony",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się unieważnić linku udostępniania",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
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
        description: "Ten zasób został zmodyfikowany",
      },
    },
    backButton: {
      label: "Wstecz",
    },
    submitButton: {
      label: "Unieważnij link",
      loadingText: "Unieważnianie…",
    },
    success: {
      title: "Sukces",
      description: "Link udostępniania unieważniony pomyślnie",
    },
  },
  widget: {
    shareDialog: {
      title: "Udostępnij",
      copyLink: "Kopiuj link",
    },
    visibility: {
      publicTitle: "Każdy z linkiem może czytać",
      publicDescription: "Wątek jest w folderze Udostępnione — link działa.",
      privateTitle: "Prywatny",
      privateDescription: "Tylko ty masz dostęp do tego wątku.",
      makePublic: "Upublicznij",
      makePrivate: "Ustaw jako prywatny",
      toggling: "Zapisuję...",
    },
    emailShare: {
      placeholder: "Zaproś przez e-mail",
      send: "Wyślij",
    },
    common: {
      close: "Gotowe",
    },
  },
};
