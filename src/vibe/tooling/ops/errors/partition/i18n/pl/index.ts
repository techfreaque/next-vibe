import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Stan partycji błędów",
  description:
    "Wyświetla liczbę otwartych grup według partycji i commity gotowe do wdrożenia zapisane w rejestrach.",
  error: "Nie udało się odczytać stanu partycji błędów.",
  infra: "Infrastruktura",
  ai: "AI, dostawcy i rozliczenia",
  client: "Klient",
  rest: "Pozostałe",
  open: "Otwarte grupy",
  recent: "Widziane w ostatniej godzinie",
  partitions: "Partycje",
  registers: "Commity gotowe do wdrożenia",
  unavailable: "Rejestry niedostępne",
  empty: "Brak commitów gotowych do wdrożenia w rejestrach.",
  baseline: "Ostatnie zapisane wdrożenie",
  declared: "Wpisy oznaczone jako READY",
};
