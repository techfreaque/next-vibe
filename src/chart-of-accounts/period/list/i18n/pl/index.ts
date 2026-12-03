import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Okresy księgowe",
    titleShort: "Okresy",
    description:
      "Sprawdź otwarte i zamknięte okresy księgowe przed zamknięciem miesiąca.",
    companyId: {
      label: "Firma",
      description: "Firma, której okresy mają być wyświetlone",
      placeholder: "Wybierz firmę",
    },
    response: {
      periods: "Okresy",
      id: "ID",
      name: "Nazwa",
      startDate: "Początek",
      endDate: "Koniec",
      status: "Status",
      closedAt: "Zamknięty",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane logowanie",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe ID firmy",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Niewystarczające uprawnienia",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się załadować okresów",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      conflict: { title: "Konflikt", description: "Konflikt danych" },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono okresów",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Okresy załadowane",
      description: "Okresy księgowe pobrane",
    },
    widget: {
      back: "Wstecz",
      loadFailed: "Nie udało się wczytać okresów rozliczeniowych",
      retry: "Spróbuj ponownie",
      loading: "Ładowanie okresów…",
      empty: "Brak okresów księgowych",
      emptyHint:
        "Otwórz okres przed księgowaniem zapisów lub zamknięciem miesiąca.",
      emptyFiltered: "Brak okresów spełniających kryteria",
      emptyFilteredHint:
        "Wyczyść filtr statusu lub firmy, aby zobaczyć wszystkie okresy.",
      clearFilters: "Pokaż wszystkie okresy",
      allStatuses: "Wszystkie",
      createButton: "Utwórz okres",
    },
  },
  enums: {
    periodStatus: {
      OPEN: "Otwarty",
      CLOSED: "Zamknięty",
      LOCKED: "Zablokowany",
    },
  },
  title: "Lista okresów",
  description: "Lista okresów księgowych",
  category: "Plan kont",
  tag: "Okres",
};
