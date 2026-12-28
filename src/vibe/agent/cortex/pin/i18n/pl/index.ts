import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Używaj pliku z pamięci jako reguły w każdym czacie",
    titleShort: "Przypnij",
    dynamicTitle: "Używaj pliku {{path}} jako reguły w każdym czacie",
    unpinTitle: "Przestań używać pliku {{path}} jako reguły w każdym czacie",
    description:
      "Wczytuje plik z pamięci jako regułę w każdej rozmowie albo przestaje to robić. W pliku nie trzeba nic dopisywać.",
    tags: { cortex: "Cortex" },
    status: { loading: "Zapisywanie...", done: "Zapisano" },
    fields: {
      path: {
        label: "Plik",
        description: "Plik w /memories",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "Wczytuj w każdej rozmowie",
        description:
          "Włączone: plik jest regułą w każdej rozmowie. Wyłączone: zostaje zapisany, ale nie jest już regułą.",
      },
    },
    response: {
      path: { content: "Plik" },
      pinned: { text: "Przypięty" },
      pinFits: { text: "Mieści się w prompcie" },
      note: { content: "Uwaga o przypięciu" },
    },
    submitButton: {
      label: "Zapisz",
      loadingText: "Zapisywanie...",
    },
    errors: {
      invalidPath: "Przypiąć można tylko pliki w /memories.",
      validation: {
        title: "Nieprawidłowy plik",
        description: "Tej ścieżki nie można przypiąć",
      },
      network: {
        title: "Brak połączenia",
        description: "Zmiana nie została zapisana. Sprawdź połączenie.",
      },
      unauthorized: {
        title: "Najpierw się zaloguj",
        description: "Zaloguj się, aby zmienić swoje reguły",
      },
      forbidden: {
        title: "Brak uprawnień",
        description: "Nie możesz zmienić tego pliku",
      },
      notFound: {
        title: "Nie znaleziono pliku",
        description: "Pod tą ścieżką nie ma pliku",
      },
      server: {
        title: "Nie zapisano",
        description: "Serwer nie mógł zapisać zmiany",
      },
      unknown: {
        title: "Nie zapisano",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz lub odrzuć zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Plik zmienił się w tym samym czasie. Spróbuj ponownie.",
      },
    },
    success: {
      title: "Zapisano",
      description: "Zmiana działa od następnej wiadomości",
    },
  },
};
