import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Wyczyść zapisane logi",
  description:
    "Usuwa wpisany tekst, tokeny i dane logowania z wierszy błędów i linków leadów zapisanych, zanim filtr logów je rozpoznawał. Pokazuje tylko liczby.",
  failed: "Nie udało się wyczyścić zapisanych wierszy.",
  complete: "Partia zakończona.",
  part: "Co wyczyścić",
  errorRows: "Wiersze błędów",
  leadLinks: "Linki leadów",
  dryRun: "Tryb próbny",
  dryRunHelp: "Liczy, co by się zmieniło, ale niczego nie zmienia.",
  cursor: "Kontynuuj od",
  cursorHelp:
    "Wklej punkt wznowienia z poprzedniej partii. Przy pierwszej zostaw pole puste.",
  scanLimit: "Wiersze w partii",
  checked: "Sprawdzone wiersze",
  typedValues: "Wiersze z tekstem przytoczonym w błędzie",
  links: "Wiersze z prywatnym linkiem lub danymi logowania",
  changed: "Wyczyszczone wiersze",
  changedMeanwhile: "Wiersze zmienione lub usunięte w międzyczasie",
  failedRows: "Wiersze z błędem",
  stopped: "Zatrzymano wcześniej, powód",
  nextCursor: "Punkt wznowienia",
};
