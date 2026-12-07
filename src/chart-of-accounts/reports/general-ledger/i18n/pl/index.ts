import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Księga główna",
  titleShort: "Księga główna",
  description:
    "Każde konto z bilansem otwarcia, każdym zapisem i dowodem źródłowym oraz saldem końcowym.",
  tag: "Księga główna",
  company: {
    label: "Firma",
    description: "Firma, której księgi chcesz przejrzeć.",
    placeholder: "Wybierz firmę",
  },
  currency: {
    label: "Waluta",
    description:
      "Zostaw puste dla waluty firmy. Kod waluty pokaże tylko zapisy w tej walucie.",
  },
  dateFrom: {
    label: "Od",
    description: "Pierwszy dzień okresu.",
  },
  dateTo: {
    label: "Do",
    description: "Ostatni dzień okresu.",
  },
  accountCodeFrom: {
    label: "Konto od",
    description: "Najniższy numer konta w raporcie.",
  },
  accountCodeTo: {
    label: "Konto do",
    description: "Najwyższy numer konta w raporcie.",
  },
  accountType: {
    label: "Rodzaj konta",
    description: "Pokaż tylko aktywa, pasywa, kapitał, przychody albo koszty.",
  },
  accountTypes: {
    ASSET: "Aktywa",
    LIABILITY: "Pasywa",
    EQUITY: "Kapitał własny",
    REVENUE: "Przychody",
    EXPENSE: "Koszty",
  },
  page: {
    label: "Strona",
  },
  pageSize: {
    label: "Kont na stronę",
    description:
      "Ile kont pokazuje jedna strona, każde ze wszystkimi zapisami.",
  },
  columns: {
    code: "Nr konta",
    account: "Konto",
    opening: "Bilans otwarcia",
    debit: "Wn",
    credit: "Ma",
    closing: "Saldo końcowe",
    date: "Data",
    entry: "Zapis",
    source: "Dowód",
    partner: "Kontrahent",
    description: "Opis",
    balance: "Saldo",
  },
  totals: {
    accounts: "Konta",
    debits: "Obroty Wn",
    credits: "Obroty Ma",
    balanced: "Wn równa się Ma",
  },
  widget: {
    back: "Wróć",
    selectCompany: "Wybierz firmę, aby otworzyć jej księgę główną.",
    loading: "Wczytuję księgę główną",
    empty: "Brak zapisów i sald w tym okresie.",
    noLines: "Brak zapisów w okresie",
    openingRow: "Bilans otwarcia",
    closingRow: "Saldo końcowe",
    periodTotal: "Obroty okresu",
    balanced: "Obroty Wn i Ma w okresie się zgadzają.",
    unbalanced: "Obroty Wn i Ma różnią się o {{amount}}.",
    pageInfo: "Konta {{from}} do {{to}} z {{total}}",
    previous: "Poprzednie konta",
    next: "Następne konta",
    openEntry: "Otwórz zapis {{entry}}",
    openSource: "Otwórz dowód źródłowy",
    downloadCsv: "Pobierz CSV",
    copyCsv: "Kopiuj CSV",
    copiedCsv: "Skopiowano CSV",
    copyFailed: "Nie udało się skopiować",
    mixedCurrency:
      "Zapisy są w kilku walutach bez wartości w walucie firmy. Wybierz walutę.",
  },
  success: {
    title: "Księga główna gotowa",
    description: "Zapisy i salda za wybrany okres są wczytane.",
  },
  errors: {
    validation: {
      title: "Sprawdź filtry",
      description: "Wybierz firmę i poprawny okres.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, aby zobaczyć księgę główną.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz dostępu do ksiąg tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono firmy ani konta.",
    },
    server: {
      title: "Nie udało się wczytać księgi głównej",
      description: "Wczytaj raport ponownie.",
    },
    network: {
      title: "Brak połączenia",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    conflict: {
      title: "Kilka walut",
      description:
        "Część zapisów nie ma wartości w walucie firmy. Wybierz walutę.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Spróbuj ponownie albo napisz do wsparcia.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Zapisz albo odrzuć zmiany, zanim wyjdziesz.",
    },
  },
};
