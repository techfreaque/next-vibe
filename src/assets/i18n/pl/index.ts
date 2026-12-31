import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    acquisitionCostByCurrency: "Cena zakupu środków trwałych bez VAT",
  },
  list: {
    empty: "Brak środków trwałych",
    emptyHint: "Dodaj zakup, a plan amortyzacji powstanie od razu.",
    title: "Ewidencja środków trwałych",
    description:
      "Wyszukaj środki trwałe firmy i sprawdź ich plany amortyzacji bilansowej.",
  },
  detail: {
    title: "Karta środka trwałego",
    description:
      "Sprawdź dane środka, prognozowaną wartość bilansową i stan weryfikacji podatkowej.",
  },
  create: {
    title: "Dodaj środek trwały",
    description:
      "Zapisz, co firma kupiła na lata: cenę, miejsce, osobę odpowiedzialną, a później amortyzację.",
    submit: "Dodaj środek trwały",
    book: "Zaksięguj zakup",
  },
  edit: {
    title: "Edytuj kartę środka",
    description:
      "Dane nabycia możesz poprawić przed oddaniem do użytkowania. Później nadal zmienisz nazwę, lokalizację i osobę odpowiedzialną.",
    submit: "Zapisz",
  },
  commission: {
    title: "Oddaj do użytkowania",
    description:
      "Ustal początek amortyzacji bilansowej, okres użytkowania i wartość końcową. Po oddaniu do użytkowania dane te są zablokowane.",
  },
  retire: {
    title: "Wycofaj środek trwały",
    description:
      "Podaj datę i przyczynę wycofania. Amortyzacja bilansowa jest naliczana do dnia poprzedzającego wycofanie włącznie.",
  },
  fields: {
    companyId: "Firma",
    id: "Identyfikator środka",
    inventoryNumber: "Numer inwentarzowy",
    name: "Nazwa środka trwałego",
    acquisitionCost: "Cena zakupu netto",
    currency: "Waluta",
    acquiredOn: "Kupiono dnia",
    location: "Lokalizacja",
    responsiblePerson: "Osoba odpowiedzialna",
    status: "Status",
    commissionedOn: "Data oddania do użytkowania",
    depreciationStartOn: "Początek amortyzacji bilansowej",
    usefulLifeMonths: "Okres użytkowania w miesiącach",
    residualValue: "Wartość końcowa",
    retiredOn: "Data wycofania",
    retirementReason: "Przyczyna wycofania",
    revision: "Wersja karty",
    search: "Szukaj według nazwy lub numeru inwentarzowego",
    page: "Strona",
    pageSize: "Środki na stronie",
    total: "Znalezione środki trwałe",
    depreciableBase: "Podstawa amortyzacji",
    terminalNetBookValue: "Wartość bilansowa na koniec planu",
    periodStart: "Pierwszy dzień naliczania",
    periodEnd: "Ostatni dzień naliczania",
    fiscalYearStartOn: "Początek roku obrotowego",
    depreciation: "Amortyzacja",
    accumulatedDepreciation: "Umorzenie",
    netBookValue: "Wartość bilansowa netto",
    countryProfile: "Profil krajowy",
    taxVerification: "Weryfikacja amortyzacji podatkowej",
  },
  status: {
    acquired: "Nabyty",
    commissioned: "W użytkowaniu",
    retired: "Wycofany",
  },
  tax: {
    needsVerification: "Amortyzacja podatkowa na Słowacji wymaga weryfikacji",
    unavailable:
      "Brak zweryfikowanego planu podatkowego dla tego profilu krajowego",
  },
  book: {
    title: "Plan amortyzacji bilansowej",
    policy:
      "Amortyzacja liniowa od wybranej daty według dni kalendarzowych. Kwoty miesięczne wynikają z zaokrąglenia narastająco do czterech miejsc po przecinku.",
    awaiting: "Plan pojawi się po oddaniu środka do użytkowania.",
  },
  format: {
    date: "Wpisz datę w formacie RRRR-MM-DD.",
    amount: "Użyj kropki i maksymalnie czterech miejsc po przecinku.",
    currency: "Wpisz trzyliterowy kod waluty, np. PLN.",
  },
  feedback: {
    done: "Zapisano",
    loaded: "Wczytano dane środków trwałych",
    empty: "Brak pasujących środków trwałych.",
    pickCompany: "Wybierz firmę, aby wyświetlić jej środki trwałe.",
    missing: "Nie znaleziono tego środka w wybranej firmie.",
    duplicate: "Firma używa już tego numeru inwentarzowego.",
    stale: "Karta uległa zmianie. Otwórz ją ponownie przed zapisaniem.",
    state: "Aktualny status środka nie pozwala na tę operację.",
    frozen:
      "Koszt, waluta i data nabycia są zablokowane po oddaniu środka do użytkowania.",
    commissionDate:
      "Oddanie do użytkowania może nastąpić najwcześniej w dniu nabycia, a amortyzacja może ruszyć najwcześniej w dniu oddania.",
    residual: "Wartość końcowa nie może przekraczać kosztu nabycia.",
    lowValueExpensed:
      "Ten środek zaliczono jednorazowo w koszty jako niskocenny. Zostaje w ewidencji, ale nie można go przyjąć do amortyzacji.",
    retireDate:
      "Środek można wycofać najwcześniej w dniu oddania do użytkowania.",
    fiscal:
      "Najpierw ustaw prawidłowy miesiąc rozpoczęcia roku obrotowego firmy.",
    validation: "Sprawdź dane środka trwałego.",
    signIn: "Zaloguj się, aby otworzyć ewidencję.",
    forbidden: "Twoja rola w firmie nie pozwala na tę operację.",
    error: "Nie udało się wykonać operacji w ewidencji.",
    network: "Sprawdź połączenie i spróbuj ponownie.",
    unsaved: "Masz niezapisane zmiany.",
  },
  workflow: {
    bookDepreciation: "Ujmij spadek wartości w księgach",
    options: "Więcej danych",
    view: "Otwórz składnik majątku",
    amountError:
      "Podaj cenę większą od zera, z maksymalnie czterema miejscami po przecinku.",
    purchaseSaved: "Zapisano {{name}} za {{amount}}",
    purchaseNext:
      "Podaj przewidywany czas używania, aby zobaczyć przyszłą wartość. Zakup trzeba jeszcze ująć w księgach.",
    plan: "Zaplanuj przyszłą wartość",
    durationHelp:
      "Jak długo będziesz tego używać? Podaj liczbę miesięcy, np. 36, jeśli planujesz trzy lata.",
    showValue: "Zapisz i sprawdź wartość",
    planSaved: "Zapisano plan wartości",
    planNext:
      "Składnik jest już w użyciu. Otwórz go, aby zobaczyć cały przebieg zmian wartości.",
    yearEnd: "Przewidywana wartość księgowa na {{date}}",
    yearEndHelp:
      "To wartość w księgach po uwzględnieniu planowanego zużycia. Cena sprzedaży może być inna.",
    recordSale: "Odnotuj sprzedaż",
    sold: "Sprzedano",
    endSaved: "Zapisano koniec użytkowania",
    endNext: "Możesz osobno ująć tę operację w swoich księgach.",
    bookSale: "Ujmij sprzedaż w księgach",
    purchaseDetails: "Dane zakupu",
    monthByMonth: "Wartość w kolejnych miesiącach",
    useFrom: "W użyciu od {{date}}",
  },
  navigation: {
    previous: "Poprzednia strona",
    next: "Następna strona",
  },
};
