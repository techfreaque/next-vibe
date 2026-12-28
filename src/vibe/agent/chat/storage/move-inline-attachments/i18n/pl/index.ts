import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Przenieś osadzone załączniki czatu",
  description: "Przenieś pliki osadzone w starszych wiadomościach do magazynu plików czatu, po jednej partii.",
  failed: "Nie udało się sprawdzić partii wiadomości.",
  complete: "Przetwarzanie partii zakończone.",
  dryRun: "Tryb próbny",
  dryRunHelp: "Policz pasujące wiadomości i zakodowane bajty bez odczytywania ani przenoszenia plików.",
  afterId: "Identyfikator poprzedniej wiadomości",
  afterIdHelp: "Wklej punkt wznowienia z poprzedniej partii. Przy pierwszej partii pozostaw pole puste.",
  scanLimit: "Liczba wiadomości do sprawdzenia w partii",
  scanned: "Sprawdzone wiadomości",
  matched: "Wiadomości z osadzonymi plikami",
  encodedBytes: "Zakodowane bajty",
  moved: "Wiadomości z przeniesionymi plikami",
  skipped: "Pominięte wiadomości",
  nextCursor: "Punkt wznowienia",
};
