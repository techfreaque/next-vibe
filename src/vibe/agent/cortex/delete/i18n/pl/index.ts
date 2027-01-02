import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  delete: {
    title: "Usuń",
    titleShort: "Usuń plik",
    description:
      "Przenosi plik lub folder do kosza, skąd można go odzyskać. Skille i pliki na podłączonym komputerze znikają na zawsze.",
    dynamicTitle: "Usunięto: {{path}}",
    plannedTitle: "Usuń {{path}}",
    status: {
      loading: "Usuwanie...",
      done: "Usunięto",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Ścieżka",
        description:
          "Dokładna ścieżka Cortex. Użyj cortex-preview z change=delete, żeby najpierw sprawdzić ścieżkę, link Cortex lub adres pliku.",
      },
      recursive: {
        label: "Z zawartością",
        description: "Usuń też wszystko w środku",
      },
    },
    submitButton: {
      preview: "Sprawdź przed usunięciem",
      label: "Usuń",
      loadingText: "Usuwanie...",
    },
    response: {
      path: { content: "Ścieżka" },
      usedIn: { content: "Nadal podlinkowany w" },
      nodesDeleted: { text: "Usunięto" },
    },
    errors: {
      invalidPath:
        "Ta ścieżka jest nieprawidłowa. Użyj {{listTool}}, aby znaleźć dokładną ścieżkę elementu, który chcesz usunąć.",
      recursiveRequired:
        "Usunięcie folderu wymaga usunięcia również jego zawartości. Ustaw recursive na true tylko wtedy, gdy chcesz usunąć wszystko w tym folderze.",
      validation: { title: "Błędne dane", description: "Sprawdź ścieżkę" },
      network: { title: "Offline", description: "Brak połączenia z serwerem" },
      unauthorized: {
        title: "Niezalogowany",
        description: "Najpierw się zaloguj",
      },
      rootFolder:
        "{{path}} to folder główny i zostaje. Usuń pliki i foldery w środku, {{listTool}} je pokaże.",
      readOnly:
        "{{path}} jest tylko do odczytu i nie da się go usunąć. Usuwać można tylko pliki i foldery we wspomnieniach i dokumentach.",
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz tego usunąć",
      },
      notFoundAt:
        "Pod tą ścieżką nic nie ma. Wyświetl ten folder przez cortex-list i użyj ścieżki z wyniku.",
      notFoundSimilar:
        "Pod {{path}} niczego nie ma. Podobne ścieżki: {{paths}}",
      notFound: { title: "Nie znaleziono", description: "Nic pod tą ścieżką" },
      server: { title: "Błąd serwera", description: "Coś poszło nie tak" },
      unknown: { title: "Błąd", description: "Coś poszło nie tak" },
      unsavedChanges: {
        title: "Niezapisane",
        description: "Najpierw zapisz lub odrzuć",
      },
      conflict: {
        title: "Niepusty",
        description: "Folder nie jest pusty - włącz Z zawartością",
      },
    },
    success: {
      title: "Usunięto",
      description: "Jest w koszu",
    },
  },
};
