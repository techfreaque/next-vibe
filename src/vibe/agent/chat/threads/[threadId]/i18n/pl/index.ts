import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  enums: {
    threadStatus: {
      active: "Aktywny",
      archived: "Zarchiwizowany",
      deleted: "Usunięty",
    },
  },
  config: {
    folders: {
      private: "Prywatne czaty",
      shared: "Udostępnione czaty",
      public: "Publiczne czaty",
      incognito: "Czaty incognito",
      background: "Wątki w tle",
      remote: "Czaty zdalne",
    },
  },
  tags: {
    threads: "Wątki",
  },
  errors: {
    not_implemented_on_native:
      "{{method}} nie jest zaimplementowana na platformie natywnej. Użyj wersji webowej dla tej operacji.",
  },
  get: {
    title: "Pobierz wątek czatu",
    titleShort: "Wątek",
    description: "Pobierz określony wątek czatu według ID",
    container: {
      title: "Szczegóły wątku",
      description: "Wyświetl szczegółowe informacje o wątku",
    },
    id: {
      label: "ID wątku",
      description: "Unikalny identyfikator wątku",
      placeholder: "Wprowadź ID wątku...",
    },
    rootFolderId: {
      label: "Folder główny",
      description:
        "Folder główny wątku (używany do routingu po stronie klienta)",
    },
    response: {
      thread: {
        title: "Szczegóły wątku",
        description: "Pełne informacje o wątku",
        id: {
          content: "ID wątku",
        },
        userId: {
          content: "ID użytkownika",
        },
        leadId: {
          content: "ID leada",
        },
        threadTitle: {
          content: "Tytuł",
        },
        rootFolderId: {
          content: "ID folderu głównego",
        },
        folderId: {
          content: "ID folderu",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Domyślny model",
        },
        defaultTone: {
          content: "Domyślny ton",
        },
        defaultFavorite: {
          content: "Zapisany skill",
        },
        systemPrompt: {
          content: "Prompt systemowy",
        },
        pinned: {
          content: "Przypięty",
        },
        archived: {
          content: "Zarchiwizowany",
        },
        tags: {
          content: "Tagi",
        },
        published: {
          content: "Opublikowany",
        },
        streamingState: {
          content: "Stan strumieniowania",
        },
        searchVector: {
          content: "Wektor wyszukiwania",
        },
        preview: {
          content: "Podgląd",
        },
        metadata: {
          content: "Metadane",
        },
        createdAt: {
          content: "Utworzono",
        },
        updatedAt: {
          content: "Zaktualizowano",
        },
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Podano nieprawidłowe ID wątku",
      },
      unauthorized: {
        title: "Nieautoryzowany",
        description: "Musisz być zalogowany, aby wyświetlić wątki",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do wyświetlenia tego wątku",
        accessRecovery:
          "Twoje konto nie ma dostępu do tego czatu, więc nie otworzy go żadne narzędzie. Przełącz się na konto z dostępem albo poproś właściciela o treść.",
      },
      notFound: {
        title: "Wątek nie znaleziony",
        description: "Żądany wątek nie został znaleziony",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
        detail: "Błąd serwera: {{error}}",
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
        description: "Wystąpił konflikt",
      },
    },
    success: {
      title: "Sukces",
      description: "Wątek został pomyślnie pobrany",
    },
  },
  patch: {
    title: "Aktualizuj wątek czatu",
    titleShort: "Edytuj wątek",
    description: "Aktualizuj istniejący wątek czatu",
    container: {
      title: "Aktualizuj wątek",
      description: "Modyfikuj ustawienia wątku",
    },
    id: {
      label: "ID wątku",
      description:
        "Dokładne ID wątku z listy wątków lub z linku. Nigdy nie wpisuj go z pamięci. Bieżący czat nazwiesz przez rename-thread",
      placeholder: "Wprowadź ID wątku...",
    },
    sections: {
      updates: {
        title: "Aktualizacje wątku",
        description: "Pola do aktualizacji",
      },
    },
    rootFolderId: {
      label: "Folder główny",
      description:
        "Folder główny wątku (używany do routingu po stronie klienta)",
    },
    threadTitle: {
      label: "Tytuł",
      description: "Tytuł wątku",
      placeholder: "Wprowadź tytuł wątku...",
    },
    folderId: {
      label: "Folder",
      description: "Folder dla wątku",
    },
    status: {
      label: "Status",
      description: "Status wątku",
    },
    defaultModel: {
      label: "Domyślny model",
      description: "Domyślny model AI dla tego wątku",
    },
    defaultTone: {
      label: "Domyślny ton",
      description: "Domyślny skill/ton dla tego wątku",
    },
    defaultFavorite: {
      label: "Zapisany skill",
      description: "Zapisany skill, z którego ustawień korzysta ten czat",
    },
    systemPrompt: {
      label: "Prompt systemowy",
      description: "Niestandardowy prompt systemowy dla tego wątku",
    },
    pinned: {
      label: "Przypięty",
      description: "Przypnij ten wątek na górze",
    },
    titleSetByUser: {
      label: "Tytuł ustawiony przez użytkownika",
      description:
        "Włączone: AI zostawia ten tytuł i nie zmienia nazwy wątku. Nowy tytuł włącza tę opcję. Wyłącz, żeby AI znów nazywało wątek samo.",
    },
    archived: {
      label: "Zarchiwizowany",
      description: "Zarchiwizuj ten wątek",
    },
    tags: {
      label: "Tagi",
      description: "Tagi do organizacji",
    },
    published: {
      label: "Opublikowany",
      description: "Udostępnij wątek publicznie przez link",
    },
    response: {
      thread: {
        title: "Zaktualizowany wątek",
        description: "Szczegóły wątku po aktualizacji",
        id: {
          content: "ID wątku",
        },
        userId: {
          content: "ID użytkownika",
        },
        leadId: {
          content: "ID leada",
        },
        threadTitle: {
          content: "Tytuł",
        },
        rootFolderId: {
          content: "ID folderu głównego",
        },
        folderId: {
          content: "ID folderu",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Domyślny model",
        },
        defaultTone: {
          content: "Domyślny ton",
        },
        systemPrompt: {
          content: "Prompt systemowy",
        },
        pinned: {
          content: "Przypięty",
        },
        archived: {
          content: "Zarchiwizowany",
        },
        tags: {
          content: "Tagi",
        },
        published: {
          content: "Opublikowany",
        },
        searchVector: {
          content: "Wektor wyszukiwania",
        },
        preview: {
          content: "Podgląd",
        },
        metadata: {
          content: "Metadane",
        },
        createdAt: {
          content: "Utworzono",
        },
        updatedAt: {
          content: "Zaktualizowano",
        },
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Podano nieprawidłowe dane wątku",
      },
      unauthorized: {
        title: "Nieautoryzowany",
        description: "Musisz być zalogowany, aby aktualizować wątki",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do aktualizacji tego wątku",
      },
      notFound: {
        title: "Wątek nie znaleziony",
        description: "Wątek do aktualizacji nie został znaleziony",
        detail: "Nie znaleziono wątku: {{threadId}}",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
        detail: "Błąd serwera: {{error}}",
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
        description: "Wystąpił konflikt podczas aktualizacji",
        titleSetByUser:
          "Ten tytuł wybrał użytkownik. Zostaw go. Zmień go tylko, gdy użytkownik poprosi o nowy tytuł.",
      },
    },
    success: {
      title: "Sukces",
      description: "Wątek został pomyślnie zaktualizowany",
    },
  },
  delete: {
    title: "Usuń wątek czatu",
    titleShort: "Usuń wątek",
    description: "Usuń wątek czatu",
    container: {
      title: "Usuń wątek",
      description: "Trwale usuń wątek",
    },
    id: {
      label: "ID wątku",
      description: "Unikalny identyfikator wątku do usunięcia",
      placeholder: "Wprowadź ID wątku...",
      helpText: "OSTRZEŻENIE: Ta akcja nie może być cofnięta",
    },
    rootFolderId: {
      label: "Folder główny",
      description:
        "Folder główny wątku (używany do routingu po stronie klienta)",
    },
    response: {
      userId: {
        content: "Właściciel",
      },
      title: {
        content: "Tytuł",
      },
      folderId: {
        content: "Folder",
      },
      status: {
        content: "Status",
      },
      preview: {
        content: "Podgląd",
      },
      createdAt: {
        content: "Utworzono",
      },
      updatedAt: {
        content: "Zaktualizowano",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Podano nieprawidłowe ID wątku",
      },
      unauthorized: {
        title: "Nieautoryzowany",
        description: "Musisz być zalogowany, aby usuwać wątki",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do usunięcia tego wątku",
      },
      notFound: {
        title: "Wątek nie znaleziony",
        description: "Wątek do usunięcia nie został znaleziony",
        detail: "Nie znaleziono wątku: {{threadId}}",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
        detail: "Błąd serwera: {{error}}",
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
        description: "Nie można usunąć wątku z powodu istniejących zależności",
      },
    },
    success: {
      title: "Sukces",
      description: "Wątek został pomyślnie usunięty",
    },
  },
  widget: {
    screenshot: {
      capture: "Zrób zrzut ekranu",
      capturing: "Wykonywanie...",
    },
  },
};
