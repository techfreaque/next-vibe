import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Zdecyduj o informacji od innych",
    titleShort: "Informacja od innych",
    description:
      "Przenieś do swoich notatek to, co podał mail, strona lub odpowiedź, albo to usuń.",
    tags: { cortex: "Cortex" },
    status: { loading: "Zapisywanie...", done: "Zapisano" },
    fields: {
      id: { label: "Wiersz" },
      choice: { label: "Co zrobić" },
    },
    choices: { fact: "Zgadza się", deleted: "Usuń", open: "Cofnij" },
    buttons: {
      keep: "Nadal prawda",
      outdated: "Już nieaktualne, usuń",
      adopt: "Dodaj do moich notatek",
      discard: "Odrzuć",
    },
    response: { state: { content: "Decyzja" } },
    states: { fact: "Jest w Twoich notatkach", deleted: "Usunięto" },
    gone: "Tego wiersza już nie ma.",
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nie udało się zapisać Twojego wyboru.",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się zapisać Twojego wyboru.",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Nie udało się zapisać Twojego wyboru.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie udało się zapisać Twojego wyboru.",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie udało się zapisać Twojego wyboru.",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się zapisać Twojego wyboru.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Nie udało się zapisać Twojego wyboru.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Nie udało się zapisać Twojego wyboru.",
      },
      conflict: {
        title: "Konflikt",
        description: "Nie udało się zapisać Twojego wyboru.",
      },
    },
    success: {
      title: "Zapisano",
      description:
        "Przenieś do swoich notatek to, co podał mail, strona lub odpowiedź, albo to usuń.",
    },
  },
};
