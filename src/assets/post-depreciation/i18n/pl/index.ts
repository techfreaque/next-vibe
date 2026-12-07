import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Amortyzacja bilansowa",
  description:
    "Sprawdź jeden środek trwały i miesiąc. Po zatwierdzeniu koszt trafi do księgi głównej. Amortyzację podatkową i prognozy rozlicza się oddzielnie.",
  company: "Firma",
  asset: "Środek trwały",
  month: "Miesiąc amortyzacji",
  monthHelp: "Wpisz miesiąc w formacie RRRR-MM.",
  from: "Naliczanie od",
  through: "Naliczanie do",
  bookingDate: "Data księgowania",
  amount: "Odpis bilansowy",
  receiptAmount: "Pierwotna kwota odpisu",
  currency: "Waluta funkcjonalna",
  debit: "Wn · Koszty amortyzacji",
  credit: "Ma · Umorzenie środków trwałych",
  approvalReference: "Numer zatwierdzenia przez księgowość",
  preview: "Sprawdź zapis",
  post: "Zaksięguj amortyzację",
  confirmHelp: "Przed zaksięgowaniem sprawdź kwotę, konta i datę.",
  confirm: "Zatwierdzam te pozycje do ujęcia w księdze głównej.",
  token: "Identyfikator podglądu",
  blocked: "Księgowanie zablokowane",
  receipt: "Historia zapisów",
  status: "Status",
  posted: "Zaksięgowano",
  reversed: "Wystornowano",
  journal: "Pierwotny zapis",
  reversal: "Zapis stornujący",
  blockers: {
    currency:
      "Środek trwały i zatwierdzenie muszą mieć walutę funkcjonalną ustawioną dla firmy.",
    precision:
      "Wartość początkowa i rezydualna muszą być wyrażone w pełnych jednostkach ułamkowych waluty funkcjonalnej.",
    unsupported:
      "Brak obsługiwanego planu amortyzacji dla środka przyjętego do użytkowania w tym miesiącu.",
    zero: "Po zaokrągleniu odpis za ten miesiąc wynosi zero.",
    future: "Ten miesiąc można zaksięgować od jego ostatniego dnia.",
    period:
      "Data księgowania musi przypadać w otwartym okresie. Nakładający się zamknięty lub zablokowany okres wyklucza zapis.",
    year: "Zamknięcie roku obejmuje tę datę księgowania lub późniejszą. Uzgodnij korektę z księgowością.",
    approval:
      "Księgowość musi zatwierdzić ważną parę kont dla tego środka, firmy, kraju i miesiąca.",
    accounts:
      "Zatwierdzone konta firmy muszą być aktywne, dostępne do księgowania i poprawnie sklasyfikowane.",
  },
  errors: {
    validation: "Sprawdź miesiąc, środek trwały i potwierdzenie.",
    signIn: "Zaloguj się, aby sprawdzić odpis bilansowy.",
    forbidden:
      "W tej firmie potrzebujesz roli księgowego, administratora lub właściciela.",
    notFound: "Nie znaleziono tego środka trwałego w firmie.",
    stale: "Przed zaksięgowaniem odśwież podgląd.",
    posted:
      "Dla tego środka i miesiąca istnieje już zapis. Otwórz podgląd, aby sprawdzić historię.",
    history:
      "Powiązania w historii zapisów są niespójne. Poproś księgowość o ich uzgodnienie.",
    server: "Nie udało się zakończyć operacji amortyzacji.",
    network: "Usługa księgowa jest niedostępna.",
    unsaved: "Potwierdzenie nie zostało wysłane.",
  },
};
