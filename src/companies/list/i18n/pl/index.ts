import { translations as companyTranslations } from "@/companies/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Właściciel",
      admin: "Administrator",
      member: "Członek",
      accountant: "Księgowy",
      viewer: "Obserwator",
    },
  },
  tags: {
    companies: "Firmy",
    list: "Lista",
  },
  get: {
    title: "Firmy",
    titleShort: "Katalog firm",
    description:
      "Przeglądaj firmy, do których należysz. Administratorzy platformy mają dostęp do pełnego katalogu.",
    includeAll: {
      label: "Wszystkie firmy",
      description:
        "Uwzględnij firmy, do których nie należysz. Tylko dla administratorów platformy.",
    },
    page: {
      label: "Strona",
      description: "Numer strony (zaczyna się od 1)",
    },
    pageSize: {
      label: "Na stronie",
      description: "Wyniki na stronie (max 100)",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe żądanie",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby zobaczyć swoje firmy",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Dostęp zabroniony",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt danych",
      },
      server: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak. Spróbuj ponownie.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      network: {
        title: "Błąd sieci",
        description: "Sprawdź połączenie i spróbuj ponownie",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono firm",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Firmy załadowane",
      description: "Lista firm pobrana",
    },
    widget: {
      noMembership: "Brak członkostwa",
      back: "Wstecz",
      loading: "Ładowanie firm...",
      title: "Firmy",
      create: "Nowa firma",
      previous: "Wstecz",
      next: "Dalej",
      total: "firm",
      totalSingular: "firma",
      inactive: "Nieaktywna",
      searchPlaceholder: "Filtruj firmy po nazwie, kraju lub walucie...",
      selectedWorkspace: "Aktywna",
      empty: {
        title: "Brak firm",
        hint: "Utwórz firmę, żeby zarządzać księgowością, fakturami i zespołem.",
        cta: "Utwórz pierwszą firmę",
      },
    },
    response: {
      total: "Łącznie",
      id: "ID",
      name: "Nazwa",
      type: "Typ",
      role: "Twoja rola",
      isActive: "Aktywna",
      country: "Kraj",
      currency: "Waluta",
      email: "E-mail",
      createdAt: "Utworzono",
    },
  },
};
