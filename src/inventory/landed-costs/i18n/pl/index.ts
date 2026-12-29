import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    method: {
      value: "Według wartości",
      quantity: "Według ilości",
      weight: "Według wagi",
    },
  },
  tags: {
    inventory: "magazyn",
    landedCost: "koszty zakupu",
  },
  list: {
    page: "Strona",
    pageSize: "Pozycje na stronie",
    search: "Szukaj według numeru lub dostawcy",
    eligibleLots: "Partie dostępne do rozliczenia",
    title: "Koszty zakupu",
    titleShort: "Koszty zakupu",
    description:
      "Transport, cło i inne koszty zakupu doliczone do przyjętego towaru. Towar na stanie dostaje wyższy koszt jednostkowy, a część już sprzedana trafia w koszt własny sprzedaży.",
    success: "Koszty zakupu wczytane",
    add: "Dolicz transport lub cło",
    addCost: "Dodaj koszt",
    empty: "Brak kosztów zakupu",
    emptyMessage:
      "Dolicz fakturę za transport lub cło do dostawy, a zobaczysz prawdziwy koszt swojego towaru.",
    booked: "Zaksięgowano",
    notBooked: "Niezaksięgowane",
  },
  allocate: {
    openAllocation: "Otwórz rozliczenie",
    retry: "Spróbuj ponownie",
    noMatchingLots: "Żadna partia nie pasuje do wyszukiwania.",
    title: "Dolicz transport lub cło do towaru",
    titleShort: "Dolicz koszt zakupu",
    description:
      "Transport, cło lub przeładunek podnoszą koszt towaru. Wybierz, którego towaru dotyczą.",
    success: "Koszt zakupu zapisany",
    done: "{{reference}} doliczono do towaru",
    previewTitle: "Jeszcze nie zaksięgowano. Sprawdź podział.",
    summary:
      "{{inventory}} na towar na stanie, {{cogs}} w koszt własny sprzedaży, z konta {{account}}.",
    sourceSection: "Koszt",
    lotsSection: "Towar",
    bookingSection: "Konto, data i notatka",
    defaultReference: "Koszt zakupu",
    journalDescription: "Koszt zakupu {{reference}}",
    cogsDescription: "Koszt zakupu {{reference}} dla towaru już sprzedanego",
    skip: {
      noPeriods:
        "Nie zaksięgowano: ta firma nie prowadzi okresów księgowych. Koszty jednostkowe zostały podniesione.",
    },
    errors: {
      billNotFound: "Ta faktura zakupu nie istnieje w tej firmie.",
      billNotBooked:
        "Doliczyć można tylko faktury przyjęte, zatwierdzone lub opłacone. Najpierw przyjmij fakturę.",
      billFullyAllocated:
        "Kwota netto tej faktury jest już w całości doliczona do towaru.",
      amountRequired: "Wpisz kwotę albo wybierz fakturę za transport lub cło.",
      overBill:
        "Kwota przekracza to, co zostało z faktury: {{remaining}} {{currency}}.",
      badLots:
        "Nie udało się odczytać partii. Jedna partia w wierszu, opcjonalnie z wagą: LOT-001 = 120.",
      noLots:
        "Nie znaleziono partii. Wpisz numer przyjęcia albo numery partii.",
      lotNotFound: "Partia {{lot}} nie istnieje w tej firmie.",
      lotAmbiguous:
        "Numer partii {{lot}} występuje kilka razy. Użyj ID partii.",
      weightMissing: "Brak wagi dla partii {{lot}}.",
      noLotValue:
        "Partia {{lot}} nie ma kosztu w walucie firmy. Rozłóż według ilości lub wagi.",
      zeroBasis: "Wszystkie partie mają zerową wartość, ilość lub wagę.",
      badAccount: "Na tym koncie nie można księgować w tej firmie.",
      accountRequired:
        "Wybierz konto, na którym zaksięgowano transport lub cło. Faktura nie ma zaksięgowanej pozycji kosztowej, z której dałoby się je wziąć.",
      periodClosed:
        "Okres księgowy dla tej daty jest zamknięty. Wybierz datę w otwartym okresie.",
      noPeriod:
        "Żaden okres księgowy nie obejmuje tej daty. Najpierw go otwórz.",
      missingAccounts:
        "Najpierw załóż w planie kont konto towarów i konto kosztu własnego sprzedaży.",
      postingFailed: "Nie udało się zaksięgować dowodu.",
    },
    action: "Dodaj do wartości towaru",
    lotsQuestion: "Którego towaru dotyczy koszt?",
    lotsSearch: "Produkt, partia lub dostawa",
    noLotsYet:
      "Nie przyjęto jeszcze towaru w partiach. Najpierw przyjmij towar z numerem partii.",
    lotLine:
      "{{lot}}, przyjęto {{date}}, zostało {{left}} z {{received}}, {{value}}",
    weight: "Waga {{lot}}",
  },
  fields: {
    companyId: "Firma",
    currency: "Waluta",
    allocations: "Doliczone koszty",
    lots: "Partie",
    billId: "Faktura za transport lub cło",
    billIdHint:
      "Faktura, z której pochodzi koszt. Bez wpisanej kwoty liczy się jej kwota netto.",
    amount: "Kwota",
    amountHint: "Kwota netto w walucie firmy, bez VAT.",
    method: "Rozłóż według",
    methodHint: "Według wartości zakupu, liczby sztuk albo podanej wagi.",
    receipt: "Albo cała dostawa",
    receiptHint: "Numer przyjęcia towaru. Każdy jego towar dostaje część.",
    lotsInput: "Partie",
    lotsInputHint:
      "Numery lub ID partii, jeden w wierszu. Przy podziale według wagi dopisz wagę: LOT-001 = 120",
    lotsPlaceholder: "LOT-2026-001 = 120\nLOT-2026-002 = 80",
    counterAccountId: "Koszt zaksięgowany na",
    counterAccountIdHint:
      "Gdzie teraz jest transport lub cło. Puste pole bierze konto kosztowe z faktury.",
    reference: "Referencja",
    referenceHint:
      "Widoczna w dowodzie księgowym. Puste pole bierze numer faktury.",
    date: "Data księgowania",
    dateHint: "Puste oznacza dzisiaj.",
    datePlaceholder: "2026-12-31",
    note: "Notatka",
    preview: "Tylko podgląd",
    previewHint: "Pokazuje podział bez księgowania. Wyłącz, aby zaksięgować.",
    inventoryAmount: "Na towar",
    cogsAmount: "W koszt własny sprzedaży",
    journalEntry: "Dowód księgowy",
    skipReason: "Nie zaksięgowano, bo",
    supplier: "Dostawca",
    lotCount: "Partie",
    lotNumber: "Partia",
    product: "Produkt",
    warehouse: "Magazyn",
    receivedAt: "Przyjęto",
    onHand: "Na stanie / przyjęto",
    unitCost: "Koszt jednostkowy",
    landedSoFar: "Doliczono dotąd",
    basis: "Podstawa",
    unitCostChange: "Koszt jednostkowy przed → po",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Niektóre pola są puste lub błędne.",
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
        "Do księgowania kosztów zakupu potrzebujesz w tej firmie roli księgowego, administratora lub właściciela.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ta firma lub partia nie istnieje.",
    },
    server: {
      title: "Coś poszło nie tak",
      description: "Nic nie zapisano. Spróbuj ponownie.",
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
      description:
        "Okres jest zamknięty albo dane się zmieniły. Odśwież i spróbuj ponownie.",
    },
  },
};
