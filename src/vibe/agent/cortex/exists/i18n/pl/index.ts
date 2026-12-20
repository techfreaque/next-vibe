/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Sprawdź pliki w Corteksie",
    description:
      "Sprawdź, które pliki możesz otworzyć pod podanymi ścieżkami w Corteksie.",
    paths: "Ścieżki do plików",
    submit: "Sprawdź pliki",
    available: "Dostępny",
    unavailable: "Plik niedostępny",
    success: {
      title: "Sprawdzanie zakończone",
      description: "Cortex sprawdził każdą ścieżkę.",
    },
    errors: {
      validation: {
        title: "Błędne dane",
        description: "Sprawdź ścieżkę",
      },
      network: {
        title: "Offline",
        description: "Brak połączenia z serwerem",
      },
      unauthorized: {
        title: "Niezalogowany",
        description: "Najpierw się zaloguj",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz tego czytać",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nic pod tą ścieżką",
      },
      server: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak",
      },
      unknown: {
        title: "Błąd",
        description: "Coś poszło nie tak",
      },
      unsavedChanges: {
        title: "Niezapisane",
        description: "Najpierw zapisz lub odrzuć",
      },
      conflict: {
        title: "Konflikt",
        description: "Wersje się nie zgadzają",
      },
    },
  },
};
