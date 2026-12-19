import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cleanup: {
    tag: "Konserwacja",
    post: {
      title: "Czyszczenie blokad idempotencji",
      titleShort: "Czyszczenie blokad",
      description:
        "Usuwa blokady idempotencji starsze niż 24 godziny, w małych partiach",
      container: {
        title: "Wynik czyszczenia",
        description: "Wygasłe blokady usunięte w tym przebiegu",
      },
      response: {
        deleted: "Usunięte blokady",
        batches: "Partie",
        retentionHours: "Przechowywanie (godziny)",
      },
      success: {
        title: "Blokady wyczyszczone",
        description: "Wygasłe blokady idempotencji zostały usunięte",
      },
    },
    errors: {
      server: {
        title: "Czyszczenie nie powiodło się",
        description:
          "Nie udało się usunąć wygasłych blokad idempotencji. Następny przebieg spróbuje ponownie.",
      },
    },
    name: "Czyszczenie blokad idempotencji",
    description: "Cogodzinne usuwanie wygasłych blokad idempotencji",
  },
};
