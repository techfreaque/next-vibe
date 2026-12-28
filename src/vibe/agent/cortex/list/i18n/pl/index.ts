import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  overview: {
    title: "Przegląd pamięci",
    description:
      "Co wiadomo o danej osobie, według tematów, i ostatnio używane pliki.",
    topics: "Tematy",
    recent: "Najnowsze dokumenty",
    guarded: "Chronione",
    documents: "Dokumenty",
    paths: "Wszystkie pliki",
  },
  get: {
    title: "Pokaż folder",
    titleShort: "Lista plików",
    description: "Zobacz co jest w folderze.",
    dynamicTitle: "Wylistowano: {{path}}",
    widget: {
      rootFolder: "Przejdź do folderu głównego",
    },
    status: {
      loading: "Listowanie...",
      done: "Wylistowano",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Ścieżka",
        description:
          "Folder do wylistowania. /ssh → wszystkie maszyny. /ssh/<nazwa>/ → pliki lub punkty montowania. /ssh/<nazwa>/<mount>/ → zawartość punktu montowania.",
      },
    },
    submitButton: {
      label: "Przeglądaj",
      loadingText: "Ładowanie...",
    },
    emptyState: "Ten folder jest pusty",
    response: {
      coverage: { content: "Przeczytane w tej rozmowie" },
      path: { content: "Ścieżka" },
      entries: {
        name: { content: "Nazwa" },
        path: { content: "Ścieżka" },
        nodeType: { text: "Typ" },
        size: { text: "Rozmiar" },
        updatedAt: { content: "Zmieniono" },
        lastChange: { content: "Ostatnia zmiana" },
        excerpt: { content: "Fragment" },
        pinned: { text: "Przypięty" },
        pinFits: { text: "Mieści się w prompcie" },
      },
      total: { text: "Razem" },
      complete: {
        text: "Kompletna lista",
        partial: "Widać tylko najnowsze pliki",
      },
      writable: { text: "Zapisywalny" },
    },
    errors: {
      validation: { title: "Błędne dane", description: "Sprawdź ścieżkę" },
      network: { title: "Offline", description: "Brak połączenia z serwerem" },
      unauthorized: {
        title: "Niezalogowany",
        description: "Najpierw się zaloguj",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie widzisz tego folderu",
      },
      notFound: { title: "Nie znaleziono", description: "Folder nie istnieje" },
      server: { title: "Błąd serwera", description: "Coś poszło nie tak" },
      unknown: { title: "Błąd", description: "Coś poszło nie tak" },
      unsavedChanges: {
        title: "Niezapisane",
        description: "Najpierw zapisz lub odrzuć",
      },
      conflict: { title: "Konflikt", description: "Spróbuj ponownie" },
    },
    success: {
      title: "Wylistowano",
      description: "Oto zawartość",
    },
  },
};
