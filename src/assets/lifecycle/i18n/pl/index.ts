import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Środki trwałe",
    lifecycle: "Księgowania cyklu życia",
  },
  eventType: {
    ACQUISITION_POST: "Kupiono",
    TECHNICAL_IMPROVEMENT: "Ulepszono lub rozbudowano",
    DISPOSAL_SALE: "Sprzedano",
    DISPOSAL_SCRAP: "Zezłomowano lub utracono",
    LOW_VALUE_EXPENSE: "Jednorazowy koszt (niskocenny)",
  },
  lineSide: {
    DEBIT: "Winien",
    CREDIT: "Ma",
  },
  lineRole: {
    ASSET: "Konto środka trwałego",
    CLEARING: "Rozliczenie zakupu / zobowiązań",
    ACCUMULATED_DEPRECIATION: "Umorzenie skumulowane",
    RECEIVABLE_OR_CLEARING: "Należności / rozliczenie",
    DISPOSAL_GAIN: "Zysk ze zbycia",
    DISPOSAL_LOSS: "Strata ze zbycia",
  },
  fields: {
    companyId: "Firma",
    assetId: "Środek trwały",
    eventType: "Co się stało",
    eventDate: "Data",
    currency: "Waluta",
    amountCents: "Kwota brutto (grosze/centy)",
    accumulatedDepreciationCents: "Skumulowana amortyzacja (centy)",
    proceedsCents: "Przychód ze sprzedaży (centy)",
    netBookValueCents: "Wartość netto",
    gainOrLossCents: "Zysk / strata",
    assetAccountId: "Konto środka trwałego",
    clearingAccountId: "Zapłacono z",
    accumulatedDepAccountId: "Konto umorzenia",
    receivableOrClearingAccountId: "Pieniądze wpłynęły na",
    disposalGainAccountId: "Konto na zysk",
    disposalLossAccountId: "Konto na stratę",
    notes: "Uwagi",
    idempotencyKey: "Klucz idempotencji",
    journalEntry: "Zapis księgowy",
    total: "Łącznie zdarzeń",
    events: "Zdarzenia cyklu życia",
    idempotentReplay: "Powtórzenie idempotentne",
    purchasePrice: "Cena zakupu netto",
    improvementCost: "Koszt ulepszenia netto",
    originalPrice: "Pierwotna cena zakupu",
    writtenOff: "Dotychczasowe umorzenie",
    salePrice: "Cena sprzedaży netto",
  },
  placeholders: {
    notes: "Opcjonalna referencja, faktura lub protokół likwidacji",
    idempotencyKey: "Unikalny klucz księgowania (np. asset-acq-2026-001)",
    selectAccount: "Wybierz konto księgowe",
    selectAsset: "Wybierz środek trwały",
  },
  list: {
    title: "Księgowania cyklu życia środków trwałych",
    titleShort: "Cykl życia",
    description:
      "Przegląd zaksięgowanych przyjęć, ulepszeń technicznych i likwidacji powiązanych z księgą główną.",
    success: "Zdarzenia cyklu życia wczytane",
    back: "Wstecz",
    postAction: "Zaksięguj zdarzenie",
    taxPlanAction: "Plan amortyzacji podatkowej",
    allEvents: "Wszystkie typy zdarzeń",
    emptyTitle: "Brak księgowań cyklu życia",
    emptyDescription:
      "Zaksięguj przyjęcie, ulepszenie techniczne, sprzedaż lub złomowanie środka trwałego.",
    metrics: {
      totalEvents: "Zaksięgowane zdarzenia",
      capitalizedTotal: "Skapitalizowane zwiększenia",
      disposalNetGainLoss: "Wynik netto ze zbycia",
    },
    columns: {
      eventDate: "Data",
      asset: "Środek trwały",
      eventType: "Zdarzenie",
      amount: "Kwota brutto",
      nbv: "Wartość netto",
      gainLoss: "Zysk / strata",
      journalEntry: "Zapis księgowy",
    },
  },
  post: {
    noAccounts:
      "Brak dostępnych kont do księgowania. Dodaj aktywne konto w planie kont.",
    title: "Zaksięguj zakup, sprzedaż lub likwidację środka trwałego",
    titleShort: "Zaksięguj środek",
    description:
      "Wpisuje do ksiąg zakup, ulepszenie, sprzedaż lub złomowanie środka trwałego.",
    success: "Zaksięgowano",
    submitAction: "Zaksięguj",
    viewListAction: "Wszystkie księgowania środków trwałych",
    previewTitle: "To zostanie zaksięgowane",
    receiptTitle: "Zaksięgowano",
    replayNotice:
      "To było już zaksięgowane. Widać pierwszy zapis; nic nie zaksięgowano dwa razy.",
    totalDebit: "Suma Winien",
    totalCredit: "Suma Ma",
    columns: {
      role: "Rola pozycji",
      account: "Konto",
      side: "Strona",
      amount: "Kwota",
    },
  },
  errors: {
    validation: {
      title: "Nieprawidłowe dane zdarzenia",
      description: "Sprawdź wybrane konta, kwoty oraz parametry zdarzenia.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zarządzać księgowaniami środków trwałych.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description:
        "Księgowanie zdarzeń cyklu życia wymaga roli księgowego w firmie.",
    },
    notFound: {
      title: "Nie znaleziono środka trwałego",
      description: "Wybrany środek trwały nie istnieje w tej firmie.",
    },
    conflict: {
      title: "Okres zamknięty lub niedostępny",
      description:
        "Data zdarzenia przypada w zamkniętym roku obrotowym lub poza otwartym okresem.",
    },
    server: {
      title: "Błąd księgowania",
      description: "Nie udało się zapisać wpisu w księdze głównej.",
    },
    network: {
      title: "Błąd sieci",
      description: "Nie można połączyć się z serwerem. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description:
        "Wystąpił nieoczekiwany błąd podczas przetwarzania zdarzenia.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane dane formularza.",
    },
    accountsInvalid:
      "Wszystkie wybrane konta muszą być aktywne i księgowalne w tej firmie.",
    invalidAmount: "Podaj kwotę większą od 0.",
    invalidAccumulatedDep:
      "Skumulowana amortyzacja musi mieścić się między 0 a wartością początkową.",
    invalidProceeds: "Przychód ze sprzedaży nie może być ujemny.",
    missingClearingAccount:
      "Konto rozliczenia zakupu jest wymagane dla tego zdarzenia.",
    missingAccumulatedDepAccount:
      "Konto umorzenia jest wymagane przy likwidacji.",
    missingReceivableAccount:
      "Konto należności lub rozliczeń jest wymagane przy sprzedaży.",
    missingDisposalGainAccount:
      "Konto zysku ze zbycia jest wymagane przy sprzedaży.",
    missingDisposalLossAccount:
      "Konto straty ze zbycia jest wymagane przy likwidacji.",
    unbalancedLines: "Wyliczone pozycje księgowe nie bilansują się.",
    lowValueExpensed:
      "Ten środek zaliczono jednorazowo w koszty jako niskocenny: nie ma wartości księgowej do zaksięgowania.",
    periodClosed:
      "Nie można księgować w zamkniętym roku ani w zamkniętym/brakującym okresie.",
    journalPostFailed:
      "Nie udało się zapisać zbilansowanego wpisu do księgi głównej.",
  },
};
