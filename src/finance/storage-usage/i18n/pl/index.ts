import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    storageProjectedBytes: "Przewidywana ilość plików za 12 miesięcy",
    storageProjectedCost: "Miesięczny koszt plików za 12 miesięcy",
    storageCostNow: "Miesięczny koszt plików dziś",
    storageQuota: "Limit miejsca na pliki",
  },
  title: "Zajęte miejsce i koszt",
  titleShort: "Miejsce",
  description:
    "Sprawdź pliki przechowywane przez firmę i oszacuj koszt ich przechowywania.",
  submit: "Odśwież raport",
  success: "Zajęte miejsce obliczone",
  noPrice: "Brak stawki do obliczenia kosztu",
  noFiles: "Nie zapisano jeszcze żadnych plików.",
  duplicateNote:
    "Dodatkowe kopie w aktywnych załącznikach: {{count}} ({{size}}). Usunięte załączniki zajmują miejsce do trwałego usunięcia.",
  unknown: "Nieznane",
  loading: "Wczytywanie raportu…",
  estimates: "Szacowane koszty i pojemność",
  scope:
    "Wszystkie trzy kategorie składają się na sumę. Raport zlicza rozmiary plików bez kopii zapasowych i dodatkowego miejsca zajmowanego przez bazę danych.",
  growthScope:
    "Ostatni miesiąc jest niepełny. Raport obejmuje pliki, które były nadal przechowywane w chwili pomiaru.",
  usage: "{{size}} · Pliki: {{count}}",
  growthRow: "Dodano: {{added}} ({{count}} plików) · Stan: {{total}}",
  fileRow: "{{store}} · {{date}} · {{size}}",
  utc: "{{time}} UTC",
  tags: {
    storage: "Miejsce na dane",
    costs: "Koszty",
  },
  enums: {
    store: {
      originals: "Oryginalne dokumenty księgowe",
      attachments: "Załączniki",
      deletedAttachments: "Usunięte załączniki (zachowane dla ścieżki audytu)",
    },
    quota: {
      noQuota: "Brak limitu",
      ok: "W ramach limitu",
      near: "Blisko limitu",
      over: "Ponad limit",
    },
  },
  fields: {
    snapshotAt: "Czas pomiaru",
    currencyPlaceholder: "Waluta firmy",
    moreOptions: "Stawka i limit miejsca",
    companyId: "Firma",
    pricePerGbMonth: "Cena za GiB miesięcznie",
    pricePerGbMonthHelp:
      "Podaj stawkę, aby oszacować miesięczny koszt plików ujętych w raporcie.",
    priceCurrency: "Waluta ceny",
    priceCurrencyHelp: "Puste: waluta firmy.",
    quotaMb: "Limit miejsca (MiB)",
    quotaMbHelp:
      "Opcjonalnie. Ostrzega od 80 % i pokazuje, kiedy limit zostanie osiągnięty.",
    reportCompanyName: "Firma",
    totalBytes: "Łącznie zapisano",
    totalFiles: "Pliki",
    stores: "Stan pamięci",
    store: "Rodzaj",
    files: "Pliki",
    size: "Rozmiar",
    duplicateBytes: "Zduplikowane kopie",
    duplicateFiles: "Zduplikowane pliki",
    growth: "Pliki nadal przechowywane według miesiąca dodania",
    month: "Miesiąc",
    addedFiles: "Nowe pliki",
    addedBytes: "Przybyło",
    cumulativeBytes: "Przechowywane do danego miesiąca",
    averageMonthlyGrowthBytes:
      "Średni przyrost miesięczny (ostatnie 6 miesięcy)",
    projectedBytes12Months: "Przewidywane za 12 miesięcy",
    monthlyCost: "Obecny koszt miesięczny",
    projectedMonthlyCost12Months: "Koszt miesięczny za 12 miesięcy",
    usedPercent: "Wykorzystany limit",
    quotaStatus: "Limit",
    monthsUntilFull: "Miesiące do osiągnięcia limitu",
    largestFiles: "Największe pliki",
    filename: "Plik",
    storedAt: "Zapisano",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Niektórych wartości brakuje lub są nieprawidłowe.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zobaczyć zajęte miejsce.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ta firma tutaj nie istnieje.",
    },
    server: {
      title: "Błąd serwera",
      description: "Obliczenie się nie udało. Spróbuj później.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description: "Dane zmieniły się podczas odczytu. Spróbuj ponownie.",
    },
  },
};
