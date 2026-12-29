import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Konserwacja",
  },
  post: {
    title: "Sprzątacz osieroconych zadań Studia",
    titleShort: "Osierocone w Studiu",
    description:
      "Domyka wideo, utwory i dźwięki ze Studia, które utknęły jako „w toku” po awarii procesu serwera. Najpierw pyta dostawcę: gotowe zlecenie trafia do użytkownika za darmo, martwe kończy się błędem. Nigdy nie pobiera opłaty.",
    container: {
      title: "Sprzątacz osieroconych zadań Studia",
      description: "Podejrzyj lub domknij zawieszone zadania Studia",
    },
    fields: {
      thresholdMinutes: {
        label: "Próg (min)",
        description:
          "Tylko starsze wpisy; nigdy poniżej najdłuższego aktywnego odpytywania",
      },
      providerRunningCapMinutes: {
        label: "Limit sprawdzania audio (min)",
        description:
          "Sprawdzaj muzykę i efekty dźwiękowe do tego wieku, jeśli dostawca nadal zgłasza, że są w toku.",
      },
      batchSize: {
        label: "Maks. wpisów",
        description: "Górny limit domkniętych wpisów na przebieg",
      },
      dryRun: {
        label: "Próbny przebieg",
        description: "Tylko wypisz zawieszone wpisy, nic nie zmieniaj",
      },
    },
    response: {
      candidates: "Znalezione zawieszone",
      recovered: "Odzyskane za darmo",
      waiting: "Oczekują na potwierdzenie od dostawcy",
      failed: "Oznaczone jako nieudane",
      generationIds: "ID generacji",
      executionTimeMs: "Czas wykonania (ms)",
    },
    success: {
      title: "Przebieg zakończony",
      description: "Zawieszone zadania Studia domknięte",
    },
  },
  errors: {
    server: {
      title: "Błąd przebiegu",
      description: "Przebieg sprzątania Studia nie powiódł się",
    },
  },
  task: {
    name: "Sprzątacz osieroconych zadań Studia",
    description:
      "Co minutę: kończy media z czatów po zamknięciu procesu serwera i domyka zawieszone zadania Studia",
  },
};
