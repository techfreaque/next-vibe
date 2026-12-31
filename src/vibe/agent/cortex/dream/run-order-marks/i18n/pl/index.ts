import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Popraw oznaczenia wiadomości",
  description:
    "Przebiegi pamięci pomijają wiadomości napisane przez automat. To narzędzie usuwa oznaczenie z wiadomości wpisanych przez człowieka, w okresie, w którym dodano je przez pomyłkę.",
  failed: "Nie udało się sprawdzić oznaczeń.",
  complete: "Oznaczenia sprawdzone.",
  dryRun: "Tylko policz",
  dryRunHelp: "Liczy i niczego nie zmienia.",
  from: "Od",
  fromHelp: "Początek okresu, na przykład 2026-01-01T00:00:00Z.",
  to: "Do",
  toHelp:
    "Koniec okresu. Podaj chwilę, od której oznaczenia znów były poprawne.",
  marked: "Oznaczone wiadomości",
  typed: "Wpisane przez człowieka",
  people: "Osoby",
  byRun: "Napisane przez automat, oznaczenie zostaje",
  unclear: "Niejasne, oznaczenie zostaje",
  cleared: "Usunięte oznaczenia",
};
