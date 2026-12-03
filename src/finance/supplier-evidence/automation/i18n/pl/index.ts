import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Automatyczne księgowanie kosztów dostawców",
  description:
    "Pobierz dokumenty dostawców i zaksięguj przyjęte faktury po weryfikacji podatku.",
  company: "Firma",
  preview: "Tylko podgląd",
  from: "Data początkowa (RRRR-MM-DD)",
  through: "Data końcowa (RRRR-MM-DD)",
  scanMailbox: "Sprawdź skrzynkę z fakturami",
  mailLimit: "Limit wiadomości",
  reviewedBills: "Sprawdzone faktury do zatwierdzenia",
  result: "Podsumowanie",
  providerBindings: "Przypisani dostawcy",
  monitoringReadings: "Pominięte odczyty monitoringu",
  providerDocuments: "Zapisane dokumenty dostawców",
  prepaidFunding: "Zapisane doładowania",
  processorFeeSources: "Zweryfikowane opłaty za płatności",
  processorFeesWithoutBill: "Opłaty za płatności bez dokumentu",
  processorFeesWithAmbiguousOwner:
    "Opłaty za płatności bez jednoznacznego przypisania do firmy",
  mailbox: "Skrzynka pocztowa",
  scanned: "Sprawdzone wiadomości",
  newDrafts: "Nowe wersje robocze",
  existing: "Istniejące wersje robocze",
  review: "Dokumenty do sprawdzenia",
  skipped: "Pominięte wiadomości",
  limitReached: "Osiągnięto limit wiadomości",
  eligible: "Faktury gotowe do księgowania",
  posted: "Zaksięgowane faktury",
  replayed: "Już zaksięgowano",
  blocked: "Zablokowano",
  disabled: "Wyłączono",
  errors: {
    fields:
      "Wybierz firmę i podaj prawidłowe daty. Aby zaksięgować wcześniejszy okres, wskaż sprawdzone faktury i wyłącz sprawdzanie skrzynki.",
    forbidden: "Tylko właściciel firmy może uruchomić to zadanie.",
    read: "Nie udało się dokończyć księgowania kosztów dostawców.",
    conflict: "Dowód księgowy jest niezgodny z istniejącym dokumentem.",
  },
};
