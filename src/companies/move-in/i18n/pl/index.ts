import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Przeprowadzka: przenieś dane",
  titleShort: "Przeprowadzka",
  description:
    "Przenieś klientów, dostawców i produkty z lexoffice, sevdesk lub listy w Excelu. Widzisz każdy wiersz, zanim coś zapiszemy.",
  company: "Firma",
  kind: "Co jest w pliku?",
  file: "Wybierz plik",
  fileHint: "CSV lub Excel, do 2 MB. W pierwszym wierszu są nazwy kolumn.",
  check: "Sprawdź plik",
  apply: "Zapisz teraz",
  saved: "Zapisano: {{count}}",
  found: "Wiersze gotowe do zapisu: {{count}}",
  summary: "Już istnieją: {{exists}}. Z błędami: {{errors}}.",
  ignored: "Nie przeniesiono: {{columns}}",
  history: "Wcześniejsze importy",
  historyDescription: "Każdy import i sposób, by go cofnąć.",
  noHistory: "Nic jeszcze nie zaimportowano.",
  undo: "Cofnij",
  undoDescription:
    "Usuwa to, co utworzył ten import. Rekordy użyte na dokumencie trafiają do archiwum.",
  undone: "Cofnięto",
  undoResult: "Usunięto: {{removed}}. Zarchiwizowano, bo w użyciu: {{kept}}.",
  removed: "Usunięto",
  kept: "Zarchiwizowano",
  kinds: {
    customers: "Klienci",
    suppliers: "Dostawcy",
    products: "Produkty",
  },
  statuses: {
    ready: "gotowe",
    created: "zapisane",
    exists: "już jest",
    error: "błąd",
  },
  rows: {
    noName: "W tym wierszu nie ma nazwy.",
    country: "Nieznany kraj „{{value}}”. Użyj kodu, np. DE.",
    price: "„{{value}}” to nie cena.",
    taxRate: "„{{value}}” to nie stawka podatku.",
    tooLong: "Nazwa ma ponad 255 znaków.",
  },
  errors: {
    file: "Nie da się odczytać pliku. Wybierz CSV lub Excel do 2 MB z nazwami kolumn w pierwszym wierszu, np. Firma lub Name.",
    rows: "Plik musi mieć od 1 do {{max}} wierszy.",
    forbidden: "Nie możesz importować dla tej firmy.",
    notFound: "Tego importu już nie ma.",
    conflict: "Ten import został już cofnięty.",
    server: "Import się nie udał. Nic więcej nie zapisano.",
  },
};
