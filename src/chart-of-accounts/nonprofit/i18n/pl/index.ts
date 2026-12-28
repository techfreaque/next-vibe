import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  yes: "Tak",
  no: "Nie",
  tags: {
    accounting: "Księgowość",
    nonprofit: "Organizacje non-profit",
    statements: "Sprawozdania",
  },
  enums: {
    sphere: {
      main: "Działalność główna",
      business: "Działalność gospodarcza",
      ideal: "Sfera niekomercyjna (idealna)",
      assetManagement: "Zarządzanie majątkiem",
      purposeOperation: "Działalność służąca celom statutowym",
      commercial: "Działalność zarobkowa",
      statutoryUnpaid: "Działalność nieodpłatna pożytku publicznego",
      statutoryPaid: "Działalność odpłatna pożytku publicznego",
      mission: "Działalność misyjna",
      trading: "Działalność handlowa",
    },
    control: {
      notMarked:
        "Firma nie jest jeszcze oznaczona jako organizacja non-profit. Zrób to w ustawieniach non-profit.",
      sphereWithoutDimension:
        "{{sphere}} nie ma przypisanego wymiaru. Wszystkie jej księgowania trafiają obecnie do działalności głównej.",
      taxableProfit:
        "{{sphere}} wykazuje zysk {{amount}}. Ta część zwykle podlega podatkowi dochodowemu.",
      thresholdExceeded:
        "Przychody w obszarze {{sphere}} przekraczają roczny limit {{amount}}. Sprawdź skutki podatkowe ze swoją księgową.",
      notBalanced:
        "Aktywa nie równają się zobowiązaniom plus funduszom własnym (różnica {{amount}}). Sprawdź księgi, zanim użyjesz tych sprawozdań.",
      noCountryProfile:
        "Brak jeszcze zasad dla kraju firmy. Sprawozdania stosują ogólny podział na działalność misyjną i handlową.",
    },
  },
  statements: {
    title: "Sprawozdania organizacji non-profit",
    titleShort: "Sprawozdania non-profit",
    description:
      "Przychody i koszty w podziale na rodzaje działalności oraz aktywa i zobowiązania na koniec okresu, przygotowane z Twoich ksiąg dla stowarzyszenia, fundacji lub innej organizacji non-profit.",
    submit: "Przygotuj sprawozdania",
    success: "Sprawozdania przygotowane",
    draftNote:
      "Wersja robocza z Twoich ksiąg do sprawdzenia przez księgową. Niezbadana przez biegłego i nie nadaje się do złożenia.",
    genericProfile: "Brak zapisanych zasad krajowych",
    bySphereTitle: "Wynik według rodzaju działalności",
    incomeTitle: "Przychody i koszty",
    noMovements: "Brak księgowań przychodów i kosztów w tym okresie.",
    assetsTitle: "Aktywa i zobowiązania",
  },
  settings: {
    title: "Ustawienia non-profit",
    titleShort: "Ustawienia non-profit",
    description:
      "Oznacz firmę jako organizację non-profit i wybierz, które MPK lub projekt oznacza każdy rodzaj działalności.",
    submit: "Zapisz",
    success: "Ustawienia zapisane",
    untagged: "Wszystkie księgowania bez wymiaru działalności",
    howItWorks:
      "Oznaczaj księgowania wymiarem ich rodzaju działalności. Księgowania bez oznaczenia liczą się do działalności głównej. Aby usunąć przypisanie, wybierz rodzaj działalności i zostaw wymiar pusty.",
  },
  fields: {
    currencyPlaceholder: "Waluta firmy",
    companyId: "Firma",
    from: "Od",
    fromHelp: "Puste: 1 stycznia bieżącego roku.",
    to: "Do",
    currency: "Waluta",
    currencyHelp: "Zostaw puste, aby użyć waluty firmy.",
    reportCompanyName: "Firma",
    reportCurrency: "Waluta",
    country: "Zasady krajowe",
    draft: "Wersja robocza",
    legalBasis: "Podstawa prawna",
    isNonprofit: "Organizacja non-profit",
    isNonprofitHelp:
      "Stowarzyszenie, fundacja, organizacja charytatywna lub inna, która nie dzieli zysku.",
    sphereDimensions: "Rodzaje działalności i ich wymiary",
    spheres: "Rodzaje działalności",
    incomeAccounts: "Przychody i koszty",
    totalRevenue: "Przychody",
    totalExpenses: "Koszty",
    totalResult: "Wynik",
    assets: "Aktywa",
    liabilities: "Zobowiązania",
    totalAssets: "Suma aktywów",
    totalLiabilities: "Suma zobowiązań",
    netAssets: "Fundusze własne",
    isBalanced: "Zbilansowane",
    controls: "Kontrole",
    sphere: "Rodzaj działalności",
    sphereHelp: "Obowiązują tylko rodzaje działalności z kraju firmy.",
    dimensionId: "Miejsce powstawania kosztów lub projekt",
    dimensionHelp:
      "Wybierz po nazwie. Pozostaw puste pole, aby usunąć przypisanie.",
    taxable: "Zwykle opodatkowane",
    code: "Numer",
    name: "Konto",
    total: "Razem",
    income: "przychody",
    kind: "Strona",
    amount: "Kwota",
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
    invalidRange: "Data końcowa jest wcześniejsza niż początkowa.",
    sphereNotInProfile:
      "Ten rodzaj działalności nie istnieje w zasadach kraju firmy.",
  },
};
