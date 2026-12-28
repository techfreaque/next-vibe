import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Przenieś osadzone załączniki czatu",
  description:
    "Przenieś pliki osadzone w starszych wiadomościach do magazynu plików czatu, po jednej partii.",
  failed: "Nie udało się sprawdzić partii wiadomości.",
  complete: "Przetwarzanie partii zakończone.",
  dryRun: "Tryb próbny",
  dryRunHelp:
    "Odczytuje i sprawdza każdy plik, ale niczego nie zapisuje ani nie zmienia.",
  afterId: "Identyfikator poprzedniej wiadomości",
  afterIdHelp:
    "Wklej punkt wznowienia z poprzedniej partii. Przy pierwszej partii pozostaw pole puste.",
  scanLimit: "Liczba wiadomości do sprawdzenia w partii",
  scanned: "Sprawdzone wiadomości",
  matched: "Wiadomości z osadzonymi plikami",
  encodedBytes: "Zakodowane bajty",
  moved: "Wiadomości z przeniesionymi plikami",
  files: "Pliki do przeniesienia",
  fileBytes: "Rozmiar tych plików w bajtach",
  undecodable: "Pozostawione: nieczytelne",
  wrongType: "Pozostawione: zawartość nie pasuje do typu",
  changedMeanwhile: "Wiadomości zmienione lub usunięte w międzyczasie",
  failedMessages: "Wiadomości z błędem",
  walBytes: "Zapisany dziennik bazy danych w bajtach",
  stopped: "Zatrzymano wcześniej, powód",
  nextCursor: "Punkt wznowienia",
};
