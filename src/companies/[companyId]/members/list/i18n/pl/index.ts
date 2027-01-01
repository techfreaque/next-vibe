import { translations as companyTranslations } from "@/companies/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Firmy",
    members: "Członkowie",
    list: "Lista",
  },
  record: {
    title: "Członek zespołu",
    description: "Sprawdź rolę i dostęp tej osoby.",
    notFound: "Nie znaleziono członka zespołu",
  },
  get: {
    search: "Imię, nazwisko lub część adresu e-mail",
    title: "Zespół",
    titleShort: "Zespół",
    description: "Lista wszystkich członków tej firmy",
    companyId: {
      label: "ID firmy",
      description: "Firma, której członków wyświetlić",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe ID firmy",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby wyświetlić członków firmy",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie jesteś członkiem tej firmy",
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
        title: "Firma nie znaleziona",
        description: "Ta firma nie istnieje",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Członkowie załadowani",
      description: "Lista członków pobrana",
    },
    response: {
      id: "ID członka",
      userId: "ID użytkownika",
      email: "E-mail",
      name: "Imię i nazwisko",
      role: "Rola",
      isActive: "Dostęp",
      joinedAt: "Dołączył",
    },
    widget: {
      title: "Zespół",
      invite: "Nadaj dostęp",
      updateRole: "Zmień dostęp",
      remove: "Odbierz dostęp",
      active: "Aktywny",
      inactive: "Nieaktywny",
      empty: {
        title: "Brak członków zespołu",
        hint: "Zaproś współpracowników do pracy nad księgowością i operacjami firmy.",
      },
      you: "{{name}} (ty)",
    },
  },
  personAccess: {
    title: "Uprawnienia",
    books: "Przeglądanie ksiąg",
    booksHint: "Może przeglądać wpisy o przychodach i wydatkach firmy.",
    otherAreas: "Inne obszary firmy",
    noAccess: "Brak dostępu",
    grant: "Nadaj dostęp",
    revoke: "Odbierz dostęp",
    granted: "{{email}} ma teraz dostęp do ksiąg.",
    revoked: "{{email}} nie ma już dostępu do ksiąg.",
    failed:
      "Nie udało się potwierdzić zmiany dla {{email}}. Sprawdź dostęp i spróbuj ponownie.",
    check: "Sprawdź dostęp",
    team: "Otwórz listę zespołu",
    more: "Zarządzaj dostępem",
    loading: "Wczytywanie uprawnień…",
    loadFailed: "Nie udało się wczytać uprawnień.",
    retry: "Spróbuj ponownie",
  },
};
