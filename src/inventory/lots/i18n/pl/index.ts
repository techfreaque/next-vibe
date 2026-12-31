import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lotValueByCurrency: "Wartość partii towaru",
  },
  tags: {
    inventory: "magazyn",
    lots: "partie",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Partia",
    SERIAL: "Numer seryjny",
  },
  status: {
    OPEN: "Na stanie",
    DEPLETED: "Zużyta",
    EXPIRED: "Przeterminowana",
    QUARANTINED: "Zablokowana",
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
      "Każda dostawa z numerem partii: ile zostało, ile kosztowała i kiedy traci ważność.",
    success: "Wczytano partie",
    empty: "Nie ma jeszcze żadnych partii",
    receiveAction: "Przyjmij partię",
    consumeAction: "Wydaj towar",
    back: "Wstecz",
    openLabel: "Na stanie",
    expiringLabel: "Po terminie lub blisko terminu",
    emptyHint:
      "Przyjmij towar z numerem partii lub numerem seryjnym. Od razu zobaczysz, co traci ważność i ile zostało.",
  },
  receive: {
    title: "Przyjmij partię lub numer seryjny",
    titleShort: "Przyjmij partię",
    description:
      "Przyjmuje na magazyn dostarczoną partię albo pojedynczą sztukę z numerem, z kosztem i datą ważności.",
    success: "Przyjęto na magazyn",
    receivedNotice:
      "Przyjęto partię {{lotNumber}} ({{quantity}} szt.) do {{warehouseName}}.",
    submitAction: "Przyjmij partię",
    sectionTitle: "Co przyszło",
    backToList: "Wszystkie partie",
    receiveAnother: "Przyjmij kolejną",
    moreTitle: "Więcej szczegółów",
  },
  consume: {
    title: "Wydaj najpierw najstarszy towar",
    titleShort: "Wydaj towar",
    description: "Pobiera towar z najstarszych partii i księguje jego koszt.",
    success: "Towar wydany",
    consumedNotice:
      "Wydano {{quantity}} z partii: {{sliceCount}}, koszt {{totalCost}}.",
    replayNotice:
      "Powtórzenie idempotentne: zwrócono istniejącą alokację FIFO dla klucza {{idempotencyKey}}.",
    submitAction: "Wydaj",
    sectionTitle: "Co wydajesz?",
    slicesTitle: "Z tych partii",
    backToList: "Wszystkie partie",
    consumeAnother: "Kolejne wydanie",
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
    trackingType: "Śledzone według",
    lotNumber: "Numer partii",
    serialNumber: "Numer seryjny",
    receivedAt: "Data przyjęcia",
    expiresAt: "Data ważności",
    initialQty: "Przyjęto",
    remainingQty: "Na stanie",
    quantity: "Ilość",
    unitCostCents: "Koszt jedn. (grosze/centy)",
    unitCost: "Koszt jednostkowy",
    totalCostCents: "Koszt łączny (centy)",
    totalValue: "Wartość",
    weightedUnitCostCents: "Średni ważony COGS (centy)",
    currency: "Waluta",
    sourceReference: "Dokument",
    movementReference: "Numer dokumentu",
    idempotencyKey: "Klucz idempotencji",
    issuedAt: "Data wydania",
    includeExpired: "Użyj także przeterminowanych partii",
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
    slices: "Użyte partie",
    total: "Łącznie",
    createdAt: "Utworzono",
    search: "Szukaj",
  },
  placeholders: {
    lotNumber: "np. LOT-2026-001",
    serialNumber: "Tylko dla pojedynczej sztuki z numerem",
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
      title: "To się nie uda",
      description: "Brakuje towaru albo numer seryjny jest już zajęty.",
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
      "W magazynie nie ma tyle tego produktu. Wpisz mniejszą ilość albo najpierw przyjmij towar.",
    mixedCurrency:
      "Te partie kupiono w różnych walutach. Wydaj mniejszą ilość, żeby objęła tylko jedną walutę.",
  },
};
