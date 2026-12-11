import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Magazyn",
  tags: {
    inventory: "magazyn",
    digital: "zasoby cyfrowe",
  },
  get: {
    title: "Zasoby cyfrowe",
    titleShort: "Zasoby cyfrowe",
    description:
      "Przedpłacone środki u każdego dostawcy AI liczone jak zapas: saldo, wartość, punkt ponownego zamówienia oraz doładowania i zużycie w każdym miesiącu. Do tego plany i pakiety, które sprzedajesz, z liczbą sprzedanych sztuk.",
    success: "Wczytano zasoby cyfrowe",
    back: "Wstecz",
    pickCompany: "Wybierz firmę, aby zobaczyć jej zasoby cyfrowe.",
    walletsSection: "Środki u dostawców",
    walletsHint:
      "Salda pochodzą z cogodzinnych odczytów u dostawców. Punkt zamówienia = próg alertu o niskim saldzie.",
    walletsEmpty:
      "Ta firma nie ma kont u dostawców. Pojawią się, gdy w Finansach przypiszesz do niej dostawcę.",
    movementsSection: "Ruchy w miesiącach",
    movementsHint:
      "Miesiące zmierzone sumują cogodzinne odczyty i kończą się na policzonym saldzie. Miesiące szacowane biorą doładowania z faktur i wyciągów bankowych. Pierwszy odczyt to inwentaryzacja: zużycie, którego nasz dziennik nie zapisał, rozkładamy na te miesiące według doładowań.",
    allProviders: "Wszyscy dostawcy",
    productsSection: "Produkty cyfrowe",
    productsHint:
      "Pozycje cyfrowe w katalogu. Plany i pakiety kredytów trafiają tam z konfiguracji cen. Sprzedane sztuki to opłacone pozycje faktur w danym roku.",
    productsEmpty: "W katalogu tej firmy nie ma produktów cyfrowych.",
    tieHint:
      "Środki u dostawców są warte {{value}}. Konto rozliczeń międzyokresowych w księgach pokazuje {{ledger}}: {{gap}} środków nadal figuruje jako koszt.",
    tieOk: "Konto przedpłat w księgach zgadza się ze środkami u dostawców.",
    autoTopUp: "Automatyczne doładowanie",
    retired: "Wycofany",
    noValue: "Kredyty z planu, bez wartości pieniężnej",
    creditsUnit: "kredyty",
  },
  fields: {
    companyId: "Firma",
    year: "Rok",
    currency: "Waluta",
    walletValue: "Środki łącznie",
    prepaidLedgerBalance: "Przedpłaty w księgach",
    unbookedPrepaid: "Jeszcze niezaksięgowane",
    lowCount: "Niskie lub puste",
    wallets: "Konta",
    movements: "Ruchy",
    products: "Produkty",
    provider: "Dostawca",
    balance: "Saldo",
    value: "Wartość",
    reorderPoint: "Punkt zamówienia",
    status: "Status",
    lastReading: "Ostatni odczyt",
    receipts: "Doładowania",
    issues: "Zużycie",
    month: "Miesiąc",
    opening: "Stan początkowy",
    adjustments: "Korekta inwentaryzacyjna",
    closing: "Stan końcowy",
    closingValue: "Wartość na koniec",
    basis: "Źródło",
    product: "Produkt",
    sku: "SKU",
    interval: "Rozliczenie",
    prices: "Ceny",
    unitsSold: "Sprzedane",
    revenue: "Zafakturowano",
    lastSold: "Ostatnia sprzedaż",
  },
  status: {
    ok: "Dostępne",
    low: "Niskie",
    out: "Puste",
    unknown: "Brak odczytu",
  },
  basis: {
    measured: "Zmierzone",
    estimated: "Szacowane",
  },
  interval: {
    MONTHLY: "Miesięcznie",
    YEARLY: "Rocznie",
    oneTime: "Jednorazowo",
  },
  errors: {
    validation: {
      title: "Błędne dane",
      description: "Sprawdź firmę i rok.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zobaczyć zasoby cyfrowe.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie możesz oglądać zapasów tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ta firma nie istnieje albo jest nieaktywna.",
    },
    conflict: {
      title: "Konflikt",
      description: "Dane się zmieniły, wczytaj ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się wyliczyć zasobów cyfrowych.",
    },
    network: {
      title: "Błąd sieci",
      description: "Zapytanie nie dotarło do serwera.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś poszło nie tak.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
  },
};
