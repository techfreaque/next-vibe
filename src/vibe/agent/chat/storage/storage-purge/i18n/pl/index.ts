import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Konserwacja",
  },
  post: {
    title: "Czyszczenie magazynu",
    titleShort: "Czyszczenie magazynu",
    description:
      "Usuwa zapisane pliki usuniętych kont i wygasłych gości. Przetwarza kolejkę usuwania, a gdy jest pusta, nic nie robi.",
    container: {
      title: "Czyszczenie magazynu",
      description: "Podgląd lub uruchomienie kolejki usuwania",
    },
    fields: {
      auditOwnerIndex: {
        label: "Sprawdź indeks właścicieli",
        description:
          "Przeszukaj pamięć pod kątem plików pominiętych przez indeks właścicieli w kolejce usuwania",
      },
      dryRun: {
        label: "Próba",
        description: "Policz pasujące pliki bez usuwania",
      },
    },
    response: {
      pendingJobs: "Oczekujące zadania",
      completedJobs: "Ukończone zadania",
      namespacesScanned: "Przeskanowane przestrzenie",
      filesMatched: "Pasujące pliki",
      bytesMatched: "Pasujące bajty",
      filesDeleted: "Usunięte pliki",
      bytesDeleted: "Usunięte bajty",
      failed: "Błędy",
      scanComplete: "Skan ukończony",
      executionTimeMs: "Czas wykonania (ms)",
    },
    success: {
      title: "Czyszczenie gotowe",
      description: "Czyszczenie magazynu zakończone",
    },
  },
  errors: {
    failed: "Czyszczenie magazynu nie powiodło się: {{error}}",
    server: {
      title: "Błąd czyszczenia",
      description: "Czyszczenie magazynu nie powiodło się",
    },
  },
  task: {
    auditName: "Kontrola usuwania plików",
    auditDescription:
      "Sprawdź, czy indeks właścicieli pominął pliki w kolejce usuwania",
    name: "Czyszczenie magazynu",
    description:
      "Co 15 minut usuwa zapisane pliki usuniętych kont i wygasłych gości",
  },
};
