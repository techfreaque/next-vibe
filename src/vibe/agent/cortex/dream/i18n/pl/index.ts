import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Co zrobił ostatni przebieg pamięci",
    titleShort: "Ostatni przebieg pamięci",
    description:
      "Co AI ostatnio przeczytała i zmieniła w Twoich wspomnieniach. Wszystko możesz cofnąć.",
    tags: { cortex: "Cortex" },
    status: { loading: "Wczytywanie...", done: "Wczytano" },
    response: { last: { content: "Ostatnie uruchomienie" } },
    none: "Żaden przebieg pamięci nic jeszcze nie przeczytał.",
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nie udało się wczytać ostatniego przebiegu pamięci.",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się wczytać ostatniego przebiegu pamięci.",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Nie udało się wczytać ostatniego przebiegu pamięci.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie udało się wczytać ostatniego przebiegu pamięci.",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie udało się wczytać ostatniego przebiegu pamięci.",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się wczytać ostatniego przebiegu pamięci.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Nie udało się wczytać ostatniego przebiegu pamięci.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Nie udało się wczytać ostatniego przebiegu pamięci.",
      },
      conflict: {
        title: "Konflikt",
        description: "Nie udało się wczytać ostatniego przebiegu pamięci.",
      },
    },
    success: {
      title: "Wczytano",
      description:
        "Co AI ostatnio przeczytała i zmieniła w Twoich wspomnieniach. Wszystko możesz cofnąć.",
    },
  },
  post: {
    title: "Uporządkuj wspomnienia",
    titleShort: "Przebieg pamięci",
    description:
      "Czyta, co nowego jest w czatach i plikach danej osoby, i aktualizuje jej wspomnienia. Działa jako jej zaplanowane zadanie.",
    favoriteId: "Ulubiony z modelem",
    subFolderId: "Folder na czaty przebiegu",
    text: "Co przekazał",
    creditCost: "Zużyte kredyty",
    memoryRun: "Co przeczytał i zmienił",
    failed: "Przebieg pamięci nie dobiegł końca.",
    taskOnly:
      "Przebieg pamięci rusza tylko ze swojego zadania: według harmonogramu albo gdy sam uruchomisz to zadanie.",
    done: "Przebieg pamięci zakończony",
  },
};
