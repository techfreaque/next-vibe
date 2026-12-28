import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Uzgodnij subskrypcje",
    titleShort: "Uzgodnij plany",
    description:
      "Odczytaj ponownie od dostawcy subskrypcje Stripe i Whop, które zostały aktywne po dacie końca, i zastosuj odpowiedź tą samą ścieżką co webhook. Zatrzymuje też plany, które zakończyliśmy, a dostawca nadal je odnawia.",
    tag: "Płatności",
    container: {
      title: "Uzgodnij subskrypcje",
      description:
        "Plany po dacie anulowania lub końcu okresu są sprawdzane u dostawcy",
    },
    fields: {
      graceHours: {
        label: "Zwłoka (godziny)",
        description: "Tylko plany spóźnione co najmniej tyle",
      },
      limit: {
        label: "Maks. planów",
        description: "Górna granica planów na przebieg",
      },
      dryRun: {
        label: "Próba",
        description: "Tylko sprawdź i policz, nic nie zmieniaj",
      },
    },
    response: {
      checkedCount: "Sprawdzone plany",
      endedCount: "Zakończone plany",
      updatedCount: "Zaktualizowane plany",
      failedCount: "Nieudane zapytania",
      dryRun: "Próba",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się jako administrator, aby to uruchomić",
      },
      forbidden: {
        title: "Zabronione",
        description: "Tylko administratorzy mogą uzgadniać subskrypcje",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się uzgodnić subskrypcji",
      },
      unknown: { title: "Nieznany błąd", description: "Coś poszło nie tak" },
      validation: {
        title: "Nieprawidłowe dane",
        description: "Sprawdź wartości godzin i limitu",
      },
    },
    success: {
      title: "Subskrypcje uzgodnione",
      description: "Zaległe plany sprawdzono w Stripe i Whop",
    },
  },
  task: {
    name: "Uzgodnij subskrypcje",
    description:
      "Co godzinę: odczytuje ponownie plany Stripe i Whop aktywne po dacie końca i zatrzymuje zakończone plany, które wciąż się odnawiają",
  },
};
