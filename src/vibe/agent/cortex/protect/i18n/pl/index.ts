import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Chron sciezke Cortex",
    titleShort: "Ochrona",
    dynamicTitle: "Ochrona: {{path}}",
    description:
      "Ustaw ochrone przed zapisem AI dla pliku lub folderu w Cortex. Chronione sciezki blokuja edycje AI albo wymagaja potwierdzenia na czacie.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Aktualizowanie ochrony...",
      done: "Ochrona zaktualizowana",
    },
    fields: {
      path: {
        label: "Sciezka",
        description:
          "Sciezka pliku lub folderu Cortex (w /memories lub /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Tryb ochrony",
        description:
          "Brak pozwala na edycje AI. Potwierdzenie wymaga zgody na czacie. Blokada calkowicie zabrania edycji AI.",
      },
    },
    response: {
      path: {
        content: "Sciezka",
      },
      protectionMode: {
        text: "Ochrona",
      },
    },
    modes: {
      none: "Bez ochrony",
      confirm: "Potwierdz na czacie",
      block: "Zablokowane dla AI",
    },
    submitButton: {
      label: "Zapisz ochrone",
      loadingText: "Zapisywanie...",
    },
    errors: {
      aiForbidden:
        "Narzedzia AI nie moga zmieniac ustawien ochrony Cortex. Tylko uzytkownik moze to zrobic.",
      invalidPath:
        "Chronic mozna tylko pliki i foldery w /memories lub /documents.",
      validation: {
        title: "Blad walidacji",
        description: "Nieprawidlowa sciezka lub tryb ochrony",
      },
      network: {
        title: "Blad sieci",
        description: "Blad sieci podczas aktualizacji ochrony",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj sie, aby zmienic ochrone Cortex",
      },
      forbidden: {
        title: "Brak dostepu",
        description: "Nie mozesz zmienic ochrony dla tej sciezki",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono sciezki",
      },
      server: {
        title: "Blad serwera",
        description: "Nie udalo sie zaktualizowac ochrony",
      },
      unknown: {
        title: "Nieznany blad",
        description: "Wystapil nieoczekiwany blad",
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
      description: "Ochrona przed zapisem AI zostala zaktualizowana",
    },
  },
};
