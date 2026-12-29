import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "magazyn",
    warehouse: "sklad",
    bins: "lokalizacje",
  },
  list: {
    title: "Miejsca w magazynie",
    titleShort: "Miejsca",
    description: "Regały i miejsca w magazynach, żeby każdy znalazł towar.",
    success: "Wczytano miejsca",
    empty: "Nie ma jeszcze żadnych miejsc",
    back: "Wstecz",
    createAction: "Nowe miejsce",
    statusInactive: "Nieaktywna",
    emptyHint:
      "Nadaj każdej półce krótki kod, na przykład A-01. Potem odłożysz tam partie i łatwo je znajdziesz.",
  },
  create: {
    title: "Nowe miejsce w magazynie",
    titleShort: "Nowe miejsce",
    description:
      "Nadaj półce krótki kod. Strefa, alejka i półka pomagają ją znaleźć.",
    success: "Utworzono miejsce",
    createdNotice:
      "Lokalizacja {{code}} jest gotowa w magazynie {{warehouseName}}.",
    submitAction: "Utwórz miejsce",
    sectionTitle: "Gdzie to jest?",
    backToList: "Wszystkie miejsca",
    createAnother: "Utwórz kolejną",
  },
  fields: {
    id: "ID lokalizacji",
    companyId: "Firma",
    warehouseId: "Magazyn",
    warehouseName: "Magazyn",
    warehouseCode: "Kod magazynu",
    code: "Kod",
    zone: "Strefa",
    aisle: "Alejka",
    shelf: "Półka",
    isActive: "Aktywna",
    createdAt: "Utworzono",
    updatedAt: "Zaktualizowano",
    bins: "Miejsca",
    total: "Łącznie",
    location: "Położenie",
    status: "Status",
    search: "Szukaj",
  },
  placeholders: {
    code: "np. A-01-S2",
    zone: "np. Chłodnia",
    aisle: "np. Alejka 01",
    shelf: "np. Półka 2B",
  },
  errors: {
    unauthorized: {
      title: "Wymagane logowanie",
      description:
        "Zaloguj się, aby uzyskać dostęp do lokalizacji magazynowych.",
    },
    validation: {
      title: "Nieprawidłowe dane lokalizacji",
      description: "Sprawdź wybrany magazyn i kod lokalizacji.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz uprawnień do zarządzania lokalizacjami tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono żądanego magazynu ani lokalizacji.",
    },
    conflict: {
      title: "Zduplikowany kod lokalizacji",
      description:
        "Lokalizacja o tym kodzie już istnieje w wybranym magazynie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie można teraz przetworzyć lokalizacji magazynowych.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description:
        "Wystąpił nieoczekiwany błąd podczas przetwarzania lokalizacji.",
    },
    network: {
      title: "Błąd sieci",
      description:
        "Połączenie zostało przerwane podczas ładowania lokalizacji.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany w tym formularzu.",
    },
  },
};
