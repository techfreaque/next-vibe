import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zajęte miejsce i koszt",
  titleShort: "Miejsce",
  description:
    "Ile miejsca zajmują Twoje paragony, dokumenty źródłowe i załączniki, jak szybko go przybywa i ile to kosztuje miesięcznie.",
  submit: "Pokaż zajęte miejsce",
  success: "Zajęte miejsce obliczone",
  noPrice: "Podaj cenę",
  noFiles: "Nie zapisano jeszcze żadnych plików.",
  duplicateNote:
    "{{count}} załączników to identyczne kopie innego pliku ({{size}}). Usuń je z ich rekordów, aby zwolnić miejsce.",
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
    currencyPlaceholder: "Waluta firmy",
    moreOptions: "Więcej opcji",
    companyId: "Firma",
    pricePerGbMonth: "Cena za GB miesięcznie",
    pricePerGbMonthHelp:
      "Ile pobiera Twój dostawca przestrzeni, łącznie z kopiami zapasowymi. Puste: tylko rozmiary, bez kosztów.",
    priceCurrency: "Waluta ceny",
    priceCurrencyHelp: "Puste: waluta firmy.",
    quotaMb: "Limit miejsca (MB)",
    quotaMbHelp:
      "Opcjonalnie. Ostrzega od 80 % i pokazuje, kiedy limit zostanie osiągnięty.",
    reportCompanyName: "Firma",
    totalBytes: "Łącznie zapisano",
    totalFiles: "Pliki",
    stores: "Według rodzaju",
    store: "Rodzaj",
    files: "Pliki",
    size: "Rozmiar",
    duplicateBytes: "Zduplikowane kopie",
    duplicateFiles: "Zduplikowane pliki",
    growth: "Przyrost miesięcznie",
    month: "Miesiąc",
    addedFiles: "Nowe pliki",
    addedBytes: "Przybyło",
    cumulativeBytes: "Łącznie na koniec miesiąca",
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
