import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Cofnij zmianę pliku",
    titleShort: "Cofnij zmianę",
    description:
      "Cofa jedno cortex-edit lub cortex-write: plik wraca do wersji sprzed tej zmiany. Podaj revisionId z wyniku tej edycji. Jeśli plik zmienił się później, wywołanie zatrzyma się z konfliktem; ustaw force na true, żeby mimo to przywrócić wersję sprzed edycji i odrzucić późniejsze zmiany.",
    dynamicTitle: "Cofnięto {{path}}",
    status: {
      loading: "Cofam...",
      done: "Cofnięto",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "Wersja",
        description: "revisionId z wyniku cortex-edit lub cortex-write",
      },
      force: {
        label: "Nadpisz późniejsze zmiany",
        description:
          "Przywróć wersję sprzed edycji, nawet jeśli plik zmienił się po niej",
      },
    },
    submitButton: {
      label: "Cofnij",
      loadingText: "Cofam...",
    },
    response: {
      path: { content: "Ścieżka" },
      changed: { text: "Przywrócono" },
      forced: { text: "Nadpisano późniejsze zmiany" },
      size: { text: "Rozmiar" },
      updatedAt: { content: "Zaktualizowano" },
      newRevisionId: { content: "Wersja do cofnięcia" },
      diff: { content: "Co się zmieniło" },
    },
    errors: {
      validation: {
        title: "Błędne dane",
        description: "Podaj revisionId z wyniku edycji",
      },
      network: {
        title: "Brak połączenia",
        description: "Serwer nie odpowiada",
      },
      unauthorized: {
        title: "Niezalogowany",
        description: "Najpierw się zaloguj",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz zmieniać tego pliku",
      },
      notFound: {
        title: "Nie znaleziono wersji",
        description: "Historia tej zmiany nie jest już przechowywana",
      },
      revisionNotFound:
        "Historia tej zmiany nie jest już przechowywana. Dla każdego pliku trzymamy tylko {{perFile}} ostatnich zmian.",
      server: { title: "Błąd serwera", description: "Nie udało się cofnąć" },
      unknown: { title: "Błąd", description: "Coś poszło nie tak" },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz albo odrzuć",
      },
      conflict: {
        title: "Plik zmienił się w międzyczasie",
        description: "Plik zmieniono po tej edycji",
      },
      changedSince:
        "{{path}} zmieniono po tej edycji. Cofnięcie teraz usunie też te późniejsze zmiany. Wywołaj ponownie z force: true, żeby mimo to przywrócić wersję sprzed edycji.",
      fileGone:
        "{{path}} usunięto albo przeniesiono po tej edycji. Wywołaj ponownie z force: true, żeby odtworzyć plik z treścią sprzed edycji.",
    },
    success: {
      title: "Cofnięto",
      description: "Plik wrócił do wersji sprzed edycji",
    },
    widget: {
      showAll: "Pokaż cały diff ({{count}})",
      showLess: "Pokaż mniej",
      truncated: "Diff skrócony. Resztę zobaczysz w pliku.",
      noLineChanges: "Bez zmian w liniach",
      revert: "Cofnij tę zmianę",
      reverting: "Cofam...",
      reverted: "Cofnięte. Plik wrócił do wersji sprzed tej zmiany.",
      revertedForced:
        "Cofnięte. Wersja sprzed edycji zastąpiła późniejsze zmiany.",
      alreadyReverted:
        "Nie ma czego cofać. Plik już ma wersję sprzed tej zmiany.",
      conflictTitle: "Plik zmienił się po tej edycji",
      conflictDescription:
        "Przywrócenie wersji sprzed edycji wyrzuci też wszystko, co zmieniono później.",
      restoreAnyway: "Mimo to przywróć wersję sprzed edycji",
      confirmTitle: "Nadpisać późniejsze zmiany?",
      confirmDescription:
        "{{path}} wróci do stanu sprzed tej edycji. Późniejsze zmiany przepadną, chyba że cofniesz to cofnięcie.",
      confirmCancel: "Zostaw obecny plik",
      confirmProceed: "Przywróć mimo to",
      undoRevert: "Cofnij przywrócenie",
      cliHint: "Cofnij: vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
