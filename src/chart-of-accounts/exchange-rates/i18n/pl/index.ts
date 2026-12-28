import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Księgowość",
  tags: {
    ledger: "księga",
    fx: "fx",
    rates: "kursy-walut",
  },
  fields: {
    companyId: "Firma",
    baseCurrency: "1 jednostka",
    quoteCurrency: "Kosztuje w",
    rate: "Kurs wymiany",
    rateDate: "Data",
    source: "Źródło",
    asOfDate: "Wycena na dzień",
    dryRun: "Tylko podgląd",
    postReversalNextDay: "Cofnij automatycznie następnego dnia",
    currency: "Waluta",
    limit: "Maks. wierszy",
  },
  list: {
    title: "Kursy walut",
    titleShort: "Kursy walut",
    description:
      "Kursy do przeliczania innych walut na Twoją. Europejski Bank Centralny publikuje je w każdy dzień roboczy.",
    syncEcbAction: "Pobierz dzisiejsze kursy",
    setManualAction: "Wpisz kurs",
    revalueAction: "Wyceń otwarte kwoty na koniec okresu",
    empty: "Nie ma jeszcze kursów",
    countLabel: "Zapisane kursy",
    latestDate: "Ostatnia data kursu",
    sourceEcb: "Bank Centralny",
    sourceManual: "Wpisany ręcznie",
    success: "Wczytano kursy walut",
  },
  set: {
    title: "Wpisz kurs waluty",
    description:
      "Twój kurs obowiązuje tego dnia dla tej firmy, przed kursem Europejskiego Banku Centralnego.",
    action: "Zapisz kurs",
    success: "Kurs waluty zapisany",
    reads: "1 {{base}} = {{rate}} {{quote}}",
  },
  sync: {
    title: "Pobierz dzisiejsze kursy walut",
    description:
      "Wczytuje najnowsze kursy euro Europejskiego Banku Centralnego.",
    action: "Pobierz kursy",
    success: "Kursy wczytane",
    upsertedCount: "Zaktualizowane kursy",
  },
  revaluation: {
    title: "Wycena otwartych kwot w innych walutach",
    description:
      "Na koniec okresu otwarte faktury i salda bankowe w innych walutach są wyceniane po kursie dnia. Zysk lub strata zostaje zaksięgowana.",
    action: "Uruchom wycenę FX",
    previewAction: "Podgląd wyceny",
    postAction: "Zaksięguj różnicę",
    success: "Wycena FX zakończona",
    noAdjustments: "Nic nie jest otwarte w innej walucie.",
    functionalCurrency: "Twoja waluta",
    totalUnrealized: "Zysk lub strata z kursu",
    journalEntryId: "Zapis wyceny",
    reversalEntryId: "Storno następnego dnia",
    missingRates: "Brak kursu dla",
    account: "Konto",
    foreignBalance: "Saldo oryginalne",
    carryingFunctional: "Wartość w księgach",
    closingRate: "Kurs z tego dnia",
    revaluedFunctional: "Nowa wartość",
    unrealizedDelta: "Różnica",
    previewBanner: "Jeszcze nie zaksięgowano",
    postedBanner: "Różnica zaksięgowana",
    parametersSection: "Dzień",
    openJournal: "Otwórz zapis księgowy",
  },
  errors: {
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź kody walut, datę i wartość kursu.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description:
        "Zaloguj się, aby uzyskać dostęp do kursów walut i wyceny FX.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Do tej operacji wymagane są uprawnienia księgowe.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono wskazanej firmy lub kursów walut.",
    },
    conflict: {
      title: "Konflikt",
      description: "Brak otwartego okresu księgowego lub wymaganych kont FX.",
    },
    network: {
      title: "Błąd sieci",
      description: "Nie udało się połączyć ze źródłem kursów EBC.",
    },
    server: {
      title: "Błąd serwera",
      description:
        "Wystąpił nieoczekiwany błąd podczas przetwarzania danych FX.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany.",
    },
  },
};
