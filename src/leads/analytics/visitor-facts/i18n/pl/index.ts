import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zaktualizuj dane odwiedzających",
  description:
    "Utrzymuje aktualne liczby raportu pozyskania, żeby otwierał się od razu",
  tag: "Odwiedzający",
  rebuild: "Przelicz wszystko",
  rebuildHint:
    "Sprawdza ponownie wszystkich odwiedzających, nie tylko nowych i zmienionych",
  written: "Zaktualizowani odwiedzający",
  removed: "Usunięci odwiedzający",
  done: "Dane odwiedzających są aktualne",
  errors: {
    title: "Aktualizacja przerwana",
    admin: "Zaloguj się jako administrator, aby to uruchomić",
    input: "Sprawdź wartość pełnego przeliczenia",
    server:
      "Nie udało się odczytać odwiedzających. Raport nadal pokazuje poprawne liczby, tylko wolniej.",
  },
};
