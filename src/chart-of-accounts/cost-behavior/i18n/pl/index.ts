import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Księgowość",
    reports: "Raporty",
    costs: "Koszty",
  },
  enums: {
    costBehavior: {
      variable: "Koszt zmienny",
      fixed: "Koszt stały",
      excluded: "Pominięte",
    },
    costClass: {
      direct: "Koszt bezpośredni",
      indirect: "Koszt pośredni",
    },
    choice: {
      automatic: "Automatycznie (wg rodzaju konta)",
    },
    role: {
      revenue: "Przychód",
    },
    status: {
      reached: "Próg rentowności osiągnięty",
      notReached: "Poniżej progu rentowności",
      noContribution: "Koszty zmienne pochłaniają cały przychód",
      noRevenue: "Brak przychodu w tym okresie",
    },
  },
  report: {
    title: "Próg rentowności i marża brutto",
    titleShort: "Próg rentowności",
    description:
      "Jaki przychód pokrywa koszty stałe, ile wnosi każda sprzedaż i jak daleko jesteś nad lub pod tą granicą.",
    submit: "Oblicz",
    success: "Próg rentowności obliczony",
    suggestedNote:
      "{{count}} kont ma automatyczną klasyfikację. Sprawdź je, żeby liczby pasowały do tego, jak naprawdę zachowują się Twoje koszty.",
    noMovements: "Brak księgowań przychodów i kosztów w tym okresie.",
    accountsTitle: "Konta w tym okresie",
    automatic: "automatycznie",
  },
  classify: {
    title: "Sklasyfikuj konto kosztowe",
    titleShort: "Klasyfikacja kosztu",
    description:
      "Oznacz konto jako koszt zmienny, stały albo pominięty w progu rentowności oraz jako koszt bezpośredni lub pośredni.",
    submit: "Zapisz klasyfikację",
    success: "Klasyfikacja zapisana",
    revenueRule:
      "Konta przychodowe można tylko liczyć albo pominąć i nie mają rodzaju kosztu.",
  },
  fields: {
    currencyPlaceholder: "Waluta firmy",
    moreOptions: "Więcej opcji",
    companyId: "Firma",
    from: "Od",
    to: "Do",
    currency: "Waluta",
    currencyHelp: "Zostaw puste dla waluty firmy.",
    dimensionId: "Centrum kosztów lub projekt",
    dimensionHelp:
      "Tylko księgowania przypisane do tego wymiaru, ważone ich udziałem.",
    unitsSold: "Sprzedane sztuki",
    unitsSoldHelp:
      "Opcjonalnie. Dodaje przychód, koszt zmienny i marżę na sztukę oraz próg rentowności w sztukach.",
    accountId: "Konto",
    costBehavior: "Zachowanie kosztu",
    costBehaviorHelp:
      "Koszty zmienne rosną ze sprzedażą (towar, wysyłka, prowizje płatności). Koszty stałe zostają (czynsz, pensje, oprogramowanie). Pominięte: poza działalnością, np. podatek dochodowy.",
    costClass: "Rodzaj kosztu",
    costClassHelp:
      "Koszty bezpośrednie należą do produktu lub zlecenia. Pośrednie utrzymują firmę w ruchu.",
    reportCompanyName: "Firma",
    reportCurrency: "Waluta",
    fromResponse: "Od",
    toResponse: "Do",
    revenue: "Przychód",
    variableCosts: "Koszty zmienne",
    contributionMargin: "Marża brutto",
    contributionMarginPercent: "Wskaźnik marży brutto",
    fixedCosts: "Koszty stałe",
    operatingResult: "Wynik operacyjny",
    breakEvenRevenue: "Przychód w progu rentowności",
    marginOfSafety: "Margines bezpieczeństwa",
    marginOfSafetyPercent: "Margines bezpieczeństwa w % przychodu",
    status: "Status",
    directCosts: "Koszty bezpośrednie",
    indirectCosts: "Koszty pośrednie",
    excludedNet: "Pominięte (netto)",
    unclassifiedAccounts: "Konta na automacie",
    perUnit: "Na sztukę",
    revenuePerUnit: "Przychód na sztukę",
    variableCostPerUnit: "Koszt zmienny na sztukę",
    contributionPerUnit: "Marża na sztukę",
    breakEvenUnits: "Próg rentowności w sztukach",
    accounts: "Konta",
    code: "Numer",
    name: "Konto",
    role: "Traktowane jako",
    amount: "Kwota",
    account: "Konto",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych wartości lub są błędne.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby korzystać z księgowości.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie ma tu takiej firmy, konta ani wymiaru.",
    },
    server: {
      title: "Błąd serwera",
      description: "Obliczenie się nie powiodło. Spróbuj później.",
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
    invalidRange: "Data końcowa jest wcześniejsza niż początkowa.",
    selectCompany: "Wybierz firmę.",
  },
};
