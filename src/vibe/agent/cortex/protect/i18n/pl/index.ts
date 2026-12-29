import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Chron sciezke Cortex",
    titleShort: "Ochrona",
    dynamicTitle: "Ochrona: {{path}}",
    description:
      "Ustaw ochronę przed zapisem AI dla pliku lub folderu w Cortex. Chronione ścieżki blokuja edycje AI albo wymagaja potwierdzenia na czacie.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Aktualizowanie ochrony...",
      done: "Ochrona zaktualizowana",
    },
    fields: {
      path: {
        label: "Ścieżka",
        description:
          "Ścieżka pliku lub folderu Cortex (w /memories lub /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Tryb ochrony",
        description:
          "Wybierz „Bez ochrony”, aby zezwolić na zmiany wprowadzane przez AI, „Potwierdź”, aby zatwierdzać je na czacie, lub „Zablokowane”, aby je uniemożliwić.",
      },
    },
    response: {
      path: {
        content: "Ścieżka",
      },
      protectionMode: {
        text: "Ochrona",
      },
    },
    modes: {
      none: "Bez ochrony",
      confirm: "Potwierdź",
      block: "Zablokowane",
    },
    submitButton: {
      label: "Zapisz ochronę",
      loadingText: "Zapisywanie...",
    },
    errors: {
      invalidPath:
        "Chronić można tylko pliki i foldery w /memories lub /documents.",
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowa ścieżka lub tryb ochrony",
      },
      network: {
        title: "Błąd sieci",
        description: "Błąd sieci podczas aktualizacji ochrony",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się, aby zmienić ochronę Cortex",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz zmienić ochrony dla tej ścieżki",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono ścieżki",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się zaktualizować ochrony",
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
        description: "Konflikt podczas aktualizacji ochrony",
      },
    },
    success: {
      title: "Ochrona zaktualizowana",
      description: "Ochrona przed zapisem AI została zaktualizowana",
    },
  },
};
