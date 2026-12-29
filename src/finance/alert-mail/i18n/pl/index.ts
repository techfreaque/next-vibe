import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  metric: {
    balance: "Saldo",
    threshold: "Próg",
    elapsed: "Minione godziny",
    runway: "Szacowane pozostałe godziny",
    spend: "Wydatki",
    cost: "Koszt dostawcy",
    charged: "Pobrano od klientów",
    billed: "Rozliczone kredyty",
    count: "Transakcje bez płatności",
    rate: "Odsetek",
    average: "Ostatnia średnia dzienna",
    disputes: "Spory",
    refunds: "Zwroty",
    cancellations: "Zakończone płatne subskrypcje",
    cap: "Limit wydatków",
    margin: "Marża netto",
    ledger: "Koszt w rejestrze",
    unexplained: "Niewyjaśniona różnica",
    unavailable: "Nie udało się odczytać salda u dostawcy.",
    emptyHosts:
      "{{provider}} nie ma już środków u swoich hostów: {{hosts}}. Cena wejścia i wyjścia za 1 mln tokenów teraz: {{prices}}. Nasze saldo jest w porządku, napisz do {{provider}}.",
    exhausted: "Dostawca odrzuca wywołania, bo jego limit został wyczerpany.",
    topUp:
      "Sprawdź saldo i limit klucza API, a w razie potrzeby doładuj konto lub podnieś limit.",
  },
  action: "Co zrobić",
  buyers: "Kupujący",
  paid: "Opłacone zamówienia",
  declined: "Odmowy banku",
  sincePaid: "Godziny od ostatniej płatności",
  margins: "Sprawdź ceny i opłaty dostawców dla głównych źródeł kosztu.",
  spend: "Porównaj ostatnie wydatki dostawcy z zapisami zużycia.",
  refunds: "Sprawdź, czy zwroty miały wspólną przyczynę.",
  disputes: "Otwórz zakwestionowane płatności i sprawdź terminy odpowiedzi.",
  cancellations:
    "Sprawdź, dlaczego skończyły się opłacone okresy. Uwzględnij nieudane odnowienia i koniec okresów opłaconych z góry.",
  billing: "Porównaj rachunek dostawcy z rejestrem zużycia.",
  checkout: "Sprawdź płatność kartą i webhooki płatności.",
  checkoutDeclined:
    "Sprawdź, co łączy niedokończone zakupy. Część prób dotarła do banku.",
};
