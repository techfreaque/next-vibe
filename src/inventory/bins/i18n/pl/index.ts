import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "magazyn",
    warehouse: "sklad",
    bins: "lokalizacje",
  },
  list: {
    title: "Lokalizacje magazynowe",
    titleShort: "Lokalizacje",
    description:
      "Przeglądaj fizyczne lokalizacje, strefy, alejki i półki w magazynach.",
    success: "Załadowano lokalizacje magazynowe",
    empty: "Nie utworzono jeszcze żadnych lokalizacji magazynowych.",
    createAction: "Nowa lokalizacja",
    back: "Wstecz",
    allStatuses: "Wszystkie statusy",
    activeOnly: "Tylko aktywne",
    inactiveOnly: "Tylko nieaktywne",
    pickCompany: "Wybierz firmę, aby wyświetlić lokalizacje magazynowe.",
    totalLabel: "Łącznie lokalizacji",
    activeLabel: "Aktywne lokalizacje",
    zonesLabel: "Strefy",
    statusActive: "Aktywna",
    statusInactive: "Nieaktywna",
  },
  create: {
    title: "Utwórz lokalizację magazynową",
    titleShort: "Nowa lokalizacja",
    description:
      "Zdefiniuj kod lokalizacji wraz z opcjonalną strefą, alejką i półką.",
    success: "Utworzono lokalizację magazynową",
    createdNotice:
      "Lokalizacja {{code}} jest gotowa w magazynie {{warehouseName}}.",
    submitAction: "Utwórz lokalizację",
    sectionTitle: "Położenie lokalizacji",
    backToList: "Wszystkie lokalizacje",
    createAnother: "Utwórz kolejną",
  },
  fields: {
    id: "ID lokalizacji",
    companyId: "Firma",
    warehouseId: "Magazyn",
    warehouseName: "Magazyn",
    warehouseCode: "Kod magazynu",
    code: "Kod lokalizacji",
    zone: "Strefa",
    aisle: "Alejka",
    shelf: "Półka",
    isActive: "Aktywna",
    createdAt: "Utworzono",
    updatedAt: "Zaktualizowano",
    bins: "Lokalizacje",
    total: "Łącznie",
    location: "Położenie",
    status: "Status",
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
