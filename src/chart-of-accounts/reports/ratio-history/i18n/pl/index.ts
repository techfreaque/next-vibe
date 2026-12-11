import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    periodKind: {
      year: "Lata",
      quarter: "Kwartały",
      month: "Miesiące",
    },
    direction: {
      improving: "Poprawa",
      worsening: "Pogorszenie",
      stable: "Bez zmian",
      unknown: "Za krótka historia",
    },
  },
  tags: {
    ratios: "wskaźniki finansowe",
    reports: "raporty",
  },
  ratios: {
    currentRatio: "Wskaźnik bieżącej płynności",
    quickRatio: "Wskaźnik szybkiej płynności",
    cashRatio: "Wskaźnik płynności gotówkowej",
    grossMargin: "Marża brutto",
    operatingMargin: "Marża operacyjna",
    netMargin: "Marża netto",
    roa: "Rentowność aktywów (ROA)",
    roe: "Rentowność kapitału własnego (ROE)",
    debtRatio: "Wskaźnik zadłużenia ogólnego",
    equityRatio: "Udział kapitału własnego",
    debtToEquity: "Zadłużenie do kapitału własnego",
    interestCoverage: "Pokrycie odsetek",
    assetTurnover: "Rotacja aktywów",
    dso: "Cykl spływu należności w dniach (DSO)",
    dpo: "Cykl spłaty zobowiązań w dniach (DPO)",
    dio: "Cykl rotacji zapasów w dniach (DIO)",
  },
  amounts: {
    revenue: "Przychody",
    netProfit: "Zysk netto",
    totalAssets: "Suma aktywów",
    totalEquity: "Kapitał własny",
    cash: "Kasa i bank",
  },
  history: {
    title: "Historia wskaźników",
    titleShort: "Historia wskaźników",
    description:
      "Kluczowe wskaźniki finansowe za lata, kwartały lub miesiące obok siebie: zmiana do poprzedniego okresu, średnia i kierunek. Zapisane okresy pokazują, co wtedy raportowano.",
    success: "Historia wskaźników wczytana",
    show: "Porównaj",
    saveSnapshot: "Zapisz zamknięte okresy",
    toDate: "(do dziś)",
    savedValue: "zapisano: {{value}}",
    empty: "Brak księgowań w tych okresach",
    emptyMessage: "Wybierz więcej okresów lub dłuższy typ okresu.",
    formulaTitle: "Wersja wzorów {{version}}",
    disclaimer:
      "Wskaźniki pochodzą wprost z zaksięgowanych kont i używają tych samych wzorów co analiza finansowa. To dane zarządcze, nie zbadane sprawozdanie.",
    errors: {
      mixedCurrencies:
        "Księgi mieszają waluty bez kwot w walucie firmy, więc wskaźników nie da się porównać.",
    },
  },
  snapshot: {
    title: "Zapisz wskaźniki",
    titleShort: "Zapisz",
    description:
      "Zamraża wskaźniki każdego zamkniętego okresu razem z użytą wersją wzorów. Późniejsze księgowania w tych okresach pokażą się jako różnica.",
    success: "Wskaźniki zapisane",
    submit: "Zapisz",
    result: "Zapisano: {{saved}}. Zapisane już wcześniej: {{kept}}.",
    errors: {
      nothingComplete:
        "Nie ma jeszcze zamkniętego okresu z księgowaniami do zapisania.",
    },
  },
  fields: {
    companyId: "Firma",
    periodKind: "Porównaj według",
    periods: "Okresy",
    periodsHint: "Ile okresów pokazać, łącznie z bieżącym (od 2 do 12).",
    currency: "Waluta",
    formulaVersion: "Wersja wzorów",
    columns: "Okresy",
    ratios: "Wskaźniki",
    amounts: "Dane bazowe",
    ratio: "Wskaźnik",
    amount: "Wartość",
    change: "Zmiana do poprzedniego okresu",
    average: "Średnia",
    trend: "Kierunek",
    overwrite: "Nadpisz zapisane wartości",
    overwriteHint: "Zapisuje bieżące dane w miejsce wcześniej zapisanych.",
    saved: "Zapisane",
    kept: "Zachowane",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych pól lub są nieprawidłowe.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby kontynuować.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Aby zapisać wskaźniki, potrzebujesz w tej firmie uprawnień księgowego, administratora lub właściciela.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ta firma nie istnieje.",
    },
    server: {
      title: "Coś poszło nie tak",
      description: "Nie udało się obliczyć wskaźników. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Stało się coś nieoczekiwanego. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz zmiany, które nie są jeszcze zapisane.",
    },
    conflict: {
      title: "Teraz się nie da",
      description: "Dane się zmieniły. Odśwież i spróbuj ponownie.",
    },
  },
};
