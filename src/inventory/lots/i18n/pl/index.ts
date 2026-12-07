import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "magazyn",
    lots: "partie",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Partia / Seria",
    SERIAL: "Numer seryjny",
  },
  status: {
    OPEN: "Otwarta",
    DEPLETED: "Wyczerpana",
    EXPIRED: "Przeterminowana",
    QUARANTINED: "Kwarantanna",
  },
  expiryStatus: {
    EXPIRED: "Przeterminowana",
    EXPIRING_SOON: "Wkrótce wygasa",
    OK: "Ważna",
    NONE: "Brak terminu",
  },
  list: {
    title: "Partie i numery seryjne",
    titleShort: "Partie",
    description:
      "Przeglądaj partie, egzemplarze seryjne, lokalizacje, warstwy FIFO i daty ważności.",
    success: "Załadowano partie magazynowe",
    empty: "Brak warstw kosztowych pasujących do filtrów.",
    receiveAction: "Przyjmij partię",
    consumeAction: "Wydaj FIFO",
    back: "Wstecz",
    allStatuses: "Wszystkie statusy",
    allTrackingTypes: "Wszystkie typy",
    totalLabel: "Łącznie partii",
    openLabel: "Otwarte partie",
    expiringLabel: "Wkrótce wygasają",
    expiredLabel: "Przeterminowane",
  },
  receive: {
    title: "Przyjmij warstwę partii / numeru seryjnego",
    titleShort: "Przyjmij partię",
    description:
      "Zarejestruj przyjęcie partii lub numeru seryjnego z opcjonalną lokalizacją i datą ważności.",
    success: "Przyjęto warstwę kosztową",
    receivedNotice:
      "Przyjęto partię {{lotNumber}} ({{quantity}} szt.) do {{warehouseName}}.",
    submitAction: "Przyjmij partię",
    sectionTitle: "Szczegóły partii i kosztu",
    backToList: "Wszystkie partie",
    receiveAnother: "Przyjmij kolejną",
  },
  consume: {
    title: "Wydaj zapas (FIFO)",
    titleShort: "Wydaj FIFO",
    description:
      "Deterministycznie zużyj najstarsze otwarte warstwy FIFO i zapisz koszt własny sprzedaży.",
    success: "Zarejestrowano wydanie FIFO",
    consumedNotice:
      "Wydano {{quantity}} szt. z {{sliceCount}} warstw(y) za {{totalCost}}.",
    replayNotice:
      "Powtórzenie idempotentne: zwrócono istniejącą alokację FIFO dla klucza {{idempotencyKey}}.",
    submitAction: "Wydaj FIFO",
    sectionTitle: "Szczegóły wydania",
    slicesTitle: "Alokowane warstwy FIFO",
    backToList: "Wszystkie partie",
    consumeAnother: "Nowe wydanie FIFO",
  },
  fields: {
    counterAccountId: "Konto przeciwstawne",
    counterAccountIdHint:
      "Konto księgowane w parze z kontem Towary. Zostaw puste, aby użyć domyślnego konta wartości sprzedanych towarów.",
    valuation: "Księgowanie",
    valuationPosted: "Zaksięgowano",
    valuationJournalEntryId: "Dowód księgowy",
    valuationReason: "Nie zaksięgowano, ponieważ",
    id: "ID partii",
    companyId: "Firma",
    warehouseId: "Magazyn",
    warehouseName: "Magazyn",
    productId: "Produkt",
    productName: "Produkt",
    productSku: "SKU",
    binId: "Lokalizacja",
    binCode: "Lokalizacja",
    trackingType: "Typ śledzenia",
    lotNumber: "Numer partii",
    serialNumber: "Numer seryjny",
    receivedAt: "Data przyjęcia",
    expiresAt: "Data ważności",
    initialQty: "Ilość początkowa",
    remainingQty: "Pozostała ilość",
    quantity: "Ilość",
    unitCostCents: "Koszt jedn. (grosze/centy)",
    unitCost: "Koszt jednostkowy",
    totalCostCents: "Koszt łączny (centy)",
    totalValue: "Wartość warstwy",
    weightedUnitCostCents: "Średni ważony COGS (centy)",
    currency: "Waluta",
    sourceReference: "Referencja źródłowa",
    movementReference: "Referencja ruchu",
    idempotencyKey: "Klucz idempotencji",
    issuedAt: "Data wydania",
    includeExpired: "Uwzględnij przeterminowane",
    notes: "Notatki",
    status: "Status",
    expiryStatus: "Ważność",
    daysUntilExpiry: "Dni do wygaśnięcia",
    expiringWithinDays: "Wygasa w ciągu (dni)",
    asOfDate: "Na dzień",
    movementId: "ID ruchu",
    quantityOnHand: "Stan na ręku",
    idempotentReplay: "Powtórzenie idempotentne",
    lots: "Partie",
    slices: "Alokacje FIFO",
    total: "Łącznie",
    createdAt: "Utworzono",
  },
  placeholders: {
    lotNumber: "np. LOT-2026-001",
    serialNumber: "Wymagane dla SERIAL (unikalne dla produktu)",
    expiresAt: "RRRR-MM-DD",
    sourceReference: "np. PO-2026-0142",
    movementReference: "np. SO-2026-0388",
    idempotencyKey: "Unikalny klucz zapobiegający duplikatom",
    notes: "Opcjonalna uwaga magazynowa",
  },
  errors: {
    missingRate:
      "Brak kursu waluty partii na tę datę. Dodaj kurs i spróbuj ponownie.",
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby uzyskać dostęp do partii magazynowych.",
    },
    validation: {
      title: "Nieprawidłowe dane partii",
      description: "Sprawdź ilości, numery seryjne, koszty i daty.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz uprawnień do zarządzania partiami tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono magazynu, produktu, lokalizacji ani partii.",
    },
    conflict: {
      title: "Konflikt magazynowy",
      description:
        "Niewystarczające warstwy FIFO lub zduplikowany numer seryjny.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie można teraz przetworzyć operacji na partiach.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd podczas przetwarzania partii.",
    },
    network: {
      title: "Błąd sieci",
      description: "Połączenie zostało przerwane.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany w tym formularzu.",
    },
    serialRequiresOne:
      "Pozycje seryjne muszą mieć ilość równą 1 i niepusty numer seryjny.",
    duplicateSerial:
      "Ten numer seryjny jest już zarejestrowany dla wybranego produktu.",
    invalidBin: "Wybrana lokalizacja nie należy do tego magazynu.",
    invalidDate: "Podaj prawidłową datę kalendarzową (RRRR-MM-DD).",
    insufficientFifoStock:
      "Brak wystarczających otwartych warstw FIFO dla żądanej ilości.",
    mixedCurrency:
      "Dostępne warstwy FIFO mają różne waluty i nie mogą być łączone.",
  },
};
