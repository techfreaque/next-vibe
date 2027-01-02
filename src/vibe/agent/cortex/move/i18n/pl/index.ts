import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  post: {
    title: "Przenieś",
    titleShort: "Przenieś plik",
    description: "Przenieś lub zmień nazwę pliku albo folderu.",
    dynamicTitle: "{{from}} → {{to}}",
    plannedTitle: "Przenieś {{from}} → {{to}}",
    status: {
      loading: "Przenoszenie...",
      done: "Przeniesiono",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      from: {
        label: "Skąd",
        description: "Obecna ścieżka",
      },
      to: {
        label: "Dokąd",
        description: "Nowa ścieżka",
      },
    },
    submitButton: {
      label: "Przenieś",
      loadingText: "Przenoszenie...",
    },
    response: {
      from: { content: "Skąd" },
      to: { content: "Dokąd" },
      nodesAffected: { text: "Przeniesiono" },
    },
    errors: {
      destinationExists:
        "{{to}} już istnieje, więc nic nie zostało przeniesione. Wybierz inną nazwę albo najpierw usuń ten plik, jeśli ma zostać zastąpiony.",
      sourceNotFound:
        "Pod {{from}} nic nie ma. Skopiuj dokładną ścieżkę z cortex-list.",
      samePath: "Źródło i cel to ta sama ścieżka: {{from}}.",
      invalidPath:
        "{{from}} albo {{to}} nie jest prawidłową ścieżką. Podaj dwie pełne ścieżki bez podwójnych kropek i znaków sterujących.",
      notAllowed:
        "Nie można przenieść {{from}} do {{to}}. Przenosić można tylko w folderach z prawem zapisu i w obrębie tego samego obszaru.",
      validation: { title: "Błędne dane", description: "Sprawdź obie ścieżki" },
      network: { title: "Offline", description: "Brak połączenia z serwerem" },
      unauthorized: {
        title: "Niezalogowany",
        description: "Najpierw się zaloguj",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz tego przenieść",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nic pod ścieżką źródłową",
      },
      server: { title: "Błąd serwera", description: "Coś poszło nie tak" },
      unknown: { title: "Błąd", description: "Coś poszło nie tak" },
      unsavedChanges: {
        title: "Niezapisane",
        description: "Najpierw zapisz lub odrzuć",
      },
      conflict: {
        title: "Zajęte",
        description: "Pod ścieżką docelową już coś jest",
      },
    },
    success: {
      title: "Przeniesiono",
      description: "Gotowe",
    },
  },
};
