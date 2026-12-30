import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Księgowość",
    reports: "Raporty",
    planning: "Planowanie",
    forecast: "Prognoza",
  },
  enums: {
    direction: {
      up: "Rośnie",
      down: "Spada",
      flat: "Stabilnie",
    },
    method: {
      linear: "Linia trendu",
      seasonal: "Linia trendu z sezonowością",
      average: "Średnia z ostatnich miesięcy",
    },
  },
  trend: {
    title: "Trendy przychodów i kosztów",
    titleShort: "Trendy",
    description:
      "Miesiąc po miesiącu z Twoich ksiąg: dokąd zmierzają przychody, koszty i zysk w porównaniu z poprzednim miesiącem i rokiem oraz które konta zmieniły się najbardziej.",
    submit: "Pokaż trendy",
    success: "Trendy obliczone",
    partialMonth:
      "Ostatni miesiąc jeszcze trwa. Jego wartości będą rosły do końca miesiąca.",
    summaryTitle: "Kierunek",
    perMonth: "miesiąc",
    monthsTitle: "Miesiąc po miesiącu",
    noData: "Brak księgowań przychodów i kosztów w tych miesiącach.",
    moversTitle:
      "Największe zmiany: ostatnie 3 miesiące wobec 3 wcześniejszych",
    noMovers: "Za mało miesięcy do porównania albo nic się nie zmieniło.",
  },
  forecast: {
    title: "Prognoza przychodów i kosztów",
    titleShort: "Prognoza",
    description:
      "Szacuje przychody, koszty i zysk na kolejne miesiące na podstawie zaksięgowanej historii i faktur cyklicznych, z przedziałem i sprawdzeniem, jak dobrze metoda trafiała w przeszłości.",
    submit: "Oblicz prognozę",
    success: "Prognoza obliczona",
    draftNote:
      "Statystyczna projekcja z zaksięgowanych miesięcy. To nie budżet ani obietnica: planuj z nią, a potem porównaj z rzeczywistością.",
    insufficientHistory:
      "Tylko {{count}} miesięcy z księgowaniami. Dopóki nie będzie ich co najmniej 6, prognoza używa średniej z ostatnich miesięcy.",
    contractedNote:
      "W {{count}} miesiącach zaplanowane już faktury cykliczne przewyższają trend, więc to one wyznaczają przychód.",
    dimensionNote:
      "Filtr według wymiaru: faktury cykliczne nie są uwzględnione w tej prognozie.",
    monthsTitle: "Prognoza według miesięcy",
  },
  fields: {
    method: "Metoda",
    currencyPlaceholder: "Waluta firmy",
    moreOptions: "Więcej opcji",
    companyId: "Firma",
    endMonth: "Ostatni miesiąc",
    endMonthHelp:
      "Dowolny dzień ostatniego miesiąca do pokazania. Puste: bieżący miesiąc.",
    months: "Liczba miesięcy",
    monthsHelp: "Od 3 do 36. Domyślnie 12.",
    currency: "Waluta",
    currencyHelp: "Zostaw puste, aby użyć waluty firmy.",
    dimensionId: "MPK lub projekt",
    dimensionHelp:
      "Tylko księgowania przypisane do tego wymiaru, ważone ich udziałem.",
    historyMonths: "Miesiące historii",
    historyMonthsHelp:
      "Od 6 do 60, kończąc na ostatnim pełnym miesiącu. Domyślnie 24. Sezonowość wymaga 24.",
    horizonMonths: "Miesiące naprzód",
    horizonMonthsHelp: "Od 1 do 24. Domyślnie 6.",
    reportCompanyName: "Firma",
    reportCurrency: "Waluta",
    fromMonth: "Od",
    toMonth: "Do",
    partialLastMonth: "Ostatni miesiąc jeszcze trwa",
    revenue: "Przychody",
    expenses: "Koszty",
    result: "Zysk",
    monthRows: "Miesiące",
    movers: "Największe zmiany",
    metric: "Wskaźnik",
    direction: "Kierunek",
    slopePerMonth: "Zmiana na miesiąc",
    average: "Średnia miesięczna",
    lastMonth: "Ostatni miesiąc",
    monthOverMonth: "wobec poprzedniego miesiąca",
    yearOverYear: "wobec zeszłego roku",
    month: "Miesiąc",
    movingAverage: "Średnia 3-miesięczna",
    margin: "Marża",
    code: "Numer",
    name: "Konto",
    kind: "Rodzaj",
    prior: "3 miesiące wcześniej",
    recent: "Ostatnie 3 miesiące",
    change: "Zmiana",
    historyFrom: "Historia od",
    historyTo: "Historia do",
    bookedHistoryMonths: "Miesiące z księgowaniami",
    revenueMethod: "Metoda dla przychodów",
    expensesMethod: "Metoda dla kosztów",
    revenueBacktestErrorPercent: "Błąd testu wstecznego: przychody",
    expensesBacktestErrorPercent: "Błąd testu wstecznego: koszty",
    historyAverageRevenue: "Dotychczasowe średnie przychody",
    historyAverageExpenses: "Dotychczasowe średnie koszty",
    totalRevenue: "Prognozowane przychody",
    totalExpenses: "Prognozowane koszty",
    totalResult: "Prognozowany zysk",
    contractedFloorMonths: "Miesiące wyznaczone przez faktury cykliczne",
    contractedIncluded: "Uwzględniono faktury cykliczne",
    forecastMonths: "Miesiące prognozy",
    backtest:
      "Średnie odchylenie w ostatnich 3 znanych miesiącach (przychody / koszty)",
    range: "Prawdopodobny przedział (80 %)",
    contractedRevenue: "Już zaplanowane",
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
      description: "Zaloguj się, aby korzystać z narzędzi księgowych.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ta firma lub ten wymiar tutaj nie istnieje.",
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
      title: "Różne waluty",
      description:
        "Księgowania w kilku walutach bez wartości w walucie firmy. Wybierz jedną walutę.",
    },
    selectCompany: "Wybierz firmę.",
  },
};
