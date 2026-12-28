import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "magazyn",
    stocktake: "inwentaryzacja",
    accounting: "ksiegowosc",
  },
  status: {
    DRAFT: "Szkic",
    COUNTING: "Liczenie",
    POSTED: "Zaksięgowana",
    CANCELLED: "Anulowana",
  },
  list: {
    title: "Inwentaryzacje",
    titleShort: "Inwentaryzacje",
    description:
      "Policz, co naprawdę leży na półce, i popraw stan magazynu oraz księgi.",
    success: "Załadowano sesje inwentaryzacji",
    empty: "Nie ma jeszcze żadnej inwentaryzacji.",
    pickCompany: "Wybierz firmę, aby wyświetlić sesje inwentaryzacji.",
    createAction: "Nowa inwentaryzacja",
    postAction: "Popraw stan i księgi",
    openJournal: "Otwórz dziennik",
    allStatuses: "Wszystkie statusy",
    back: "Wstecz",
    totalLabel: "Inwentaryzacje",
    postedLabel: "Zaksięgowane",
    openLabel: "Otwarte",
  },
  create: {
    title: "Nowa inwentaryzacja",
    titleShort: "Nowa inwentaryzacja",
    description: "Policz jeden magazyn. Produkty bez wpisu zostają bez zmian.",
    success: "Liczenie zapisane",
    createdNotice:
      "{{sessionNumber}}: policzone produkty: {{lineCount}}, wartość różnicy {{netVariance}}. Stan zmieni się dopiero po korekcie.",
    submitAction: "Zapisz liczenie",
    postNowAction: "Popraw stan i księgi",
    backToList: "Wszystkie inwentaryzacje",
    accountsSection: "Data, konta i notatki",
    addLine: "Dodaj inny produkt",
    removeLine: "Usuń",
    countHint:
      "Wpisz policzoną ilość. Zostaw puste, jeśli produktu nie liczono.",
    allMatch: "Wszystko się zgadza",
    summary: "Policzono {{count}} z {{total}} produktów, różnica {{value}}",
    pickWarehouse: "Wybierz magazyn, aby zobaczyć produkty.",
    noStock: "W tym magazynie nic jeszcze nie ma. Dodaj znalezione produkty.",
    defaultAccount: "Konto standardowe",
    uncountedOnly: "Tylko niesprawdzone produkty",
    noMatchingRows: "Żaden produkt nie pasuje do tych filtrów.",
    searchProducts: "Szukaj produktu lub SKU",
  },
  post: {
    accountsSection: "Konta",
    title: "Popraw stan i księgi",
    titleShort: "Popraw stan i księgi",
    description:
      "Stan zostaje ustawiony na policzone ilości, a różnica zaksięgowana.",
    success: "Stan i księgi poprawione",
    postedNotice:
      "{{sessionNumber}}: poprawione produkty: {{adjustedLineCount}}, wartość różnicy {{netVariance}}.",
    replayNotice:
      "Powtórzenie idempotentne: zwrócono wynik zaksięgowanej sesji {{sessionNumber}}.",
    submitAction: "Popraw stan i księgi",
    openJournal: "Zobacz wpis dziennika",
    backToList: "Wszystkie inwentaryzacje",
    consequence:
      "Stan zmieni się na policzone ilości, a różnica wartości zostanie zaksięgowana. Tego nie można cofnąć.",
  },
  fields: {
    id: "ID sesji",
    sessionId: "Sesja inwentaryzacji",
    companyId: "Firma",
    warehouseId: "Magazyn",
    warehouseName: "Magazyn",
    sessionNumber: "Numer",
    asOfDate: "Data",
    currency: "Waluta",
    status: "Status",
    inventoryAssetAccountId: "Konto zapasów",
    varianceAccountId: "Konto na różnicę",
    varianceJournalEntryId: "Wpis dziennika różnic",
    varianceJournalEntryNumber: "Wpis dziennika",
    notes: "Notatki",
    idempotencyKey: "Klucz idempotencji",
    lines: "Pozycje spisu",
    productId: "Produkt",
    productName: "Produkt",
    binId: "Lokalizacja",
    lotId: "Partia",
    systemQty: "Powinno być",
    countedQty: "Policzono",
    varianceQty: "Różnica",
    unitCostCents: "Koszt jedn. (centy)",
    varianceValueCents: "Wartość różnicy (centy)",
    netVarianceValue: "Wartość różnicy",
    reason: "Powód",
    lineCount: "Produkty",
    varianceLineCount: "Produkty z różnicą",
    adjustedLineCount: "Poprawione produkty",
    idempotentReplay: "Powtórzenie idempotentne",
    postedAt: "Zaksięgowano",
    createdAt: "Utworzono",
    sessions: "Sesje",
    total: "Łącznie",
    actions: "Akcje",
  },
  placeholders: {
    asOfDate: "RRRR-MM-DD",
    notes: "Uwagi do spisu z natury",
    idempotencyKey: "Unikalny klucz zapobiegający duplikatom",
    reason: "np. Uszkodzenie, niedobór, nadwyżka",
    currency: "Waluta firmy",
  },
  errors: {
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby uzyskać dostęp do inwentaryzacji.",
    },
    validation: {
      title: "Nieprawidłowe dane inwentaryzacji",
      description: "Sprawdź magazyn, datę, ilości i konta księgowe.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Nie masz uprawnień do zarządzania inwentaryzacją tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono sesji, magazynu, produktu ani partii.",
    },
    conflict: {
      title: "Konflikt inwentaryzacji",
      description:
        "Nie można zaksięgować sesji (już zaksięgowana, anulowana, naruszenie stanu lub zamknięty okres).",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie można teraz przetworzyć operacji inwentaryzacji.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd podczas inwentaryzacji.",
    },
    network: {
      title: "Błąd sieci",
      description: "Połączenie zostało przerwane.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany w tym formularzu.",
    },
    invalidDate: "Podaj prawidłową datę (RRRR-MM-DD).",
    invalidAccount:
      "Konta zapasów i różnic muszą być aktywnymi kontami księgowalnymi tej firmy.",
    missingAccounts:
      "Firma nie ma konta zapasów lub kosztu sprzedanych towarów. Wybierz oba konta albo dodaj je w planie kont.",
    periodClosed: "Brak otwartego okresu księgowego dla daty inwentaryzacji.",
    alreadyPosted: "Ta sesja inwentaryzacji została już zaksięgowana.",
    sessionCancelled: "Anulowanych sesji nie można zaksięgować.",
    invalidLot: "Wskazana partia nie należy do tego magazynu i produktu.",
    lotUnderflow: "Korekta zmniejszyłaby stan powiązanej partii poniżej zera.",
    insufficientStock: "Korekta naruszyłaby politykę ujemnego stanu magazynu.",
    duplicateIdempotencyKey:
      "Ten klucz idempotencji został już użyty w innej sesji.",
    lotCurrencyMismatch:
      "Waluta wskazanej partii nie jest zgodna z walutą sesji inwentaryzacji.",
    missingExchangeRate:
      "Brak kursu wymiany do przeliczenia waluty inwentaryzacji na walutę funkcjonalną firmy.",
    invalidSerialQty:
      "Partie z numerem seryjnym muszą mieć policzoną ilość równą 0 lub 1.",
    unbalancedJournal:
      "Obliczone wiersze dziennika różnic inwentaryzacyjnych są nieprawidłowe lub niezbilansowane.",
  },
};
