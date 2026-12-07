import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Import księgowy",
  description:
    "Sprawdź faktury zakupu z eksportu POHODA XML 2.0 i utwórz wersje robocze.",
  company: "Firma",
  currency: "Waluta księgowa źródła",
  currencyHelp:
    "Podaj walutę kwot krajowych w eksporcie, na przykład EUR lub CZK.",
  file: "Plik XML z POHODA",
  base64: "Plik XML zakodowany w Base64",
  preview: "Pokaż podgląd importu",
  review: "Weryfikacja importu",
  reviewHelp:
    "Sumy obejmują dokumenty, których pozycje zgadzają się z podsumowaniem. Sprawdź każdy dokument przed utworzeniem wersji roboczej.",
  sourceUnit: "Numer rejestrowy firmy źródłowej",
  pack: "Identyfikator paczki eksportu",
  sourceCount: "Dokumenty źródłowe",
  reconciledCount: "Uzgodnione dokumenty",
  readyCount: "Gotowe do importu",
  appliedCount: "Utworzone wersje robocze",
  bookNumber: "Numer dokumentu w POHODA",
  date: "Data faktury",
  dueDate: "Termin płatności",
  vendor: "Dopasowany dostawca",
  kind: "Typ dokumentu",
  receivedInvoice: "Faktura zakupu",
  sourceId: "Identyfikator rekordu źródłowego",
  net: "Netto",
  tax: "Podatek",
  gross: "Razem",
  apply: "Utwórz wersję roboczą faktury",
  applyHelp:
    "Utwórz wersję roboczą tej faktury w wybranej firmie. Księgowanie i płatność wykonasz osobno.",
  confirm: "Potwierdź utworzenie",
  cancel: "Anuluj",
  applied: "Utworzono wersję roboczą",
  appliedHelp:
    "Wersja robocza jest powiązana z dokumentem źródłowym i uzgodnionymi sumami.",
  openBill: "Otwórz fakturę",
  token: "Token weryfikacji",
  buyer: "Nabywca",
  supplierTaxId: "Identyfikatory podatkowe dostawcy",
  taxDate: "Data podatkowa",
  accountingDate: "Data księgowania",
  lineItems: "Pozycje faktury",
  issues: {
    fields:
      "Brakuje wymaganych danych faktury lub identyfikatorów stron albo dane są sprzeczne.",
    kind: "Import faktur zakupu nie obejmuje tego typu dokumentu.",
    date: "Sprawdź datę faktury, datę podatkową, datę księgowania i termin płatności.",
    amount: "Kwoty pozycji, podatek lub sumy dokumentu nie są zgodne.",
    mapping: "Pole, odwołanie lub schemat podatkowy wykracza poza ten import.",
    duplicate:
      "W eksporcie jest drugi dokument z tym samym identyfikatorem faktury.",
    vendor:
      "Identyfikatory podatkowe muszą wskazywać dokładnie jednego aktywnego dostawcę tej firmy.",
    currency: "Waluta musi być obsługiwana i musi odpowiadać walucie firmy.",
    conflict: "Istniejąca wersja robocza lub import koliduje z tą fakturą.",
  },
  errors: {
    format:
      "Wybierz obsługiwany eksport faktur POHODA 2.0 w UTF-8 lub Windows-1250.",
    company: "Numer rejestrowy w eksporcie musi odpowiadać wybranej firmie.",
    file: "Wybierz plik XML o rozmiarze do 512 KiB.",
    review:
      "Uruchom podgląd ponownie i potwierdź wersję roboczą po aktualnej weryfikacji.",
    conflict: "Ta faktura koliduje z istniejącą fakturą lub pozycją importu.",
    forbidden: "Potrzebujesz uprawnień księgowych w tej firmie.",
    server: "Nie udało się dokończyć importu księgowego.",
  },
  band: {
    none: "Bez VAT",
    low: "Stawka obniżona",
    high: "Stawka podstawowa",
    third: "Trzecia stawka",
  },
};
