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
    title: "Sesje inwentaryzacji",
    titleShort: "Inwentaryzacja",
    description:
      "Zarządzaj spisami z natury, różnicami inwentaryzacyjnymi i księgowaniami do KG.",
    success: "Załadowano sesje inwentaryzacji",
    empty: "Nie utworzono jeszcze żadnych sesji inwentaryzacji dla tej firmy.",
    pickCompany: "Wybierz firmę, aby wyświetlić sesje inwentaryzacji.",
    createAction: "Nowa inwentaryzacja",
    postAction: "Zaksięguj różnice",
    openJournal: "Otwórz dziennik",
    allStatuses: "Wszystkie statusy",
    back: "Wstecz",
    totalLabel: "Łącznie sesji",
    postedLabel: "Zaksięgowane",
    openLabel: "Otwarte",
  },
  create: {
    title: "Utwórz sesję inwentaryzacji",
    titleShort: "Nowa inwentaryzacja",
    description:
      "Zapisz stany systemowe na dzień, wprowadź ilości policzone i oblicz różnice.",
    success: "Utworzono sesję inwentaryzacji",
    createdNotice:
      "Utworzono sesję {{sessionNumber}} z {{lineCount}} pozycjami i różnicą netto {{netVariance}}.",
    submitAction: "Utwórz inwentaryzację",
    postNowAction: "Zaksięguj różnice w magazynie i KG",
    backToList: "Wszystkie sesje",
    sessionSection: "Parametry sesji",
    accountsSection: "Konta KG dla różnic",
    linesSection: "Pozycje spisu",
    addLine: "Dodaj pozycję",
    removeLine: "Usuń",
  },
  post: {
    title: "Zaksięguj różnice inwentaryzacyjne",
    titleShort: "Księguj spis",
    description:
      "Atomowo zapisz korekty magazynowe, zaktualizuj partie i zaksięguj zbilansowany wpis w KG.",
    success: "Inwentaryzacja zaksięgowana",
    postedNotice:
      "Zaksięgowano sesję {{sessionNumber}} ({{adjustedLineCount}} korekt, różnica netto {{netVariance}}).",
    replayNotice:
      "Powtórzenie idempotentne: zwrócono wynik zaksięgowanej sesji {{sessionNumber}}.",
    submitAction: "Zaksięguj inwentaryzację",
    sectionTitle: "Potwierdzenie księgowania",
    openJournal: "Zobacz wpis dziennika",
    backToList: "Wszystkie sesje",
  },
  fields: {
    id: "ID sesji",
    sessionId: "Sesja inwentaryzacji",
    companyId: "Firma",
    warehouseId: "Magazyn",
    warehouseName: "Magazyn",
    sessionNumber: "Numer sesji",
    asOfDate: "Na dzień",
    currency: "Waluta",
    status: "Status",
    inventoryAssetAccountId: "Konto zapasów",
    varianceAccountId: "Konto różnic inwentaryzacyjnych",
    varianceJournalEntryId: "Wpis dziennika różnic",
    varianceJournalEntryNumber: "Wpis dziennika",
    notes: "Notatki",
    idempotencyKey: "Klucz idempotencji",
    lines: "Pozycje spisu",
    productId: "Produkt",
    productName: "Produkt",
    binId: "Lokalizacja",
    lotId: "Partia",
    systemQty: "Stan systemowy",
    countedQty: "Stan policzony",
    varianceQty: "Różnica ilościowa",
    unitCostCents: "Koszt jedn. (centy)",
    varianceValueCents: "Wartość różnicy (centy)",
    netVarianceValue: "Różnica netto",
    reason: "Powód",
    lineCount: "Pozycje",
    varianceLineCount: "Pozycje z różnicą",
    adjustedLineCount: "Skorygowane pozycje",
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
      "Wymagane są oba konta KG do zaksięgowania niezerowej różnicy.",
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
