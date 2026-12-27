import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Zaproponuj zmiany",
    titleShort: "Propozycja",
    description:
      "Pokaż użytkownikowi, które pliki chcesz zmienić, przenieść lub usunąć, zanim to zrobisz. Potrzebne, żeby usunąć lub przenieść pliki, których użytkownik nie wymienił, albo zmienić więcej niż pięć takich plików. Po jego zgodzie wprowadź zmiany zwykłymi narzędziami.",
    dynamicTitle: "Zatwierdzone pliki: {{count}}",
    plannedTitle: "Pliki do zmiany: {{count}}",
    status: { loading: "Czeka...", done: "Zatwierdzone" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "Pliki",
        description:
          "Każdy plik, który chcesz zmienić, przenieść lub usunąć, z pełną ścieżką i w kilku słowach, co się z nim stanie. Nowe pliki nie wymagają zgody.",
      },
    },
    submitButton: { label: "Zatwierdź", loadingText: "Zapisywanie..." },
    response: {
      approved: { content: "Zatwierdzone pliki" },
      note: {
        content: "Uwaga",
        text: "Użytkownik zatwierdził te pliki. Wprowadź teraz zmiany.",
      },
    },
    action: { change: "Zmień", delete: "Usuń", move: "Przenieś" },
    notConfirmed:
      "Tę listę może zatwierdzić tylko użytkownik. Nic nie zostało zmienione. Jeśli to zadanie zlecił ci inny asystent, zakończ listą plików i zmian, żeby mógł ją przedstawić w czacie użytkownika.",
    errors: {
      validation: {
        title: "Sprawdź listę",
        description: "Brakuje listy plików albo jest nieprawidłowa.",
      },
      network: {
        title: "Brak połączenia",
        description: "Nie można połączyć się z serwerem.",
      },
      unauthorized: {
        title: "Brak logowania",
        description: "Najpierw się zaloguj.",
      },
      forbidden: {
        title: "Brak zgody",
        description: "Tutaj nie można tego zrobić.",
      },
      notFound: { title: "Nie znaleziono", description: "Tego pliku nie ma." },
      server: {
        title: "Błąd serwera",
        description: "Coś się zepsuło. Spróbuj ponownie.",
      },
      unknown: { title: "Błąd", description: "Coś poszło nie tak." },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw je zapisz albo odrzuć.",
      },
      conflict: {
        title: "Konflikt",
        description: "Pliki w międzyczasie się zmieniły.",
      },
    },
    success: {
      title: "Zatwierdzone",
      description: "Asystent może wprowadzić te zmiany.",
    },
  },
};
