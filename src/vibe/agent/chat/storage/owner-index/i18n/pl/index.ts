import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Konserwacja",
  },
  post: {
    title: "Uzupełnianie indeksu właścicieli plików",
    titleShort: "Indeks właścicieli",
    description:
      "Przegląda wszystkie zapisane pliki i zapisuje, do którego konta lub gościa należy każdy z nich. Dzięki temu usunięcie konta znajduje jego pliki bez skanowania całego magazynu. Próba tylko liczy pliki bez wpisu.",
    container: {
      title: "Indeks właścicieli plików",
      description: "Policz lub zapisz brakujące wpisy właścicieli",
    },
    fields: {
      dryRun: {
        label: "Próba",
        description: "Policz pliki bez wpisu właściciela, nic nie zapisuj",
      },
    },
    response: {
      namespacesScanned: "Przejrzane foldery",
      filesScanned: "Przejrzane pliki",
      ownedFiles: "Pliki z właścicielem",
      missingRows: "Brakujące wpisy",
      rowsWritten: "Zapisane wpisy",
      scanComplete: "Skan zakończony",
      executionTimeMs: "Czas wykonania (ms)",
    },
    success: {
      title: "Indeks uzupełniony",
      description: "Skan indeksu właścicieli zakończony",
    },
  },
  errors: {
    failed: "Uzupełnianie indeksu właścicieli nie powiodło się: {{error}}",
    server: {
      title: "Błąd indeksu",
      description: "Nie udało się uzupełnić indeksu właścicieli",
    },
  },
};
