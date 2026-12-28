import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Stan wdrożenia",
  description:
    "Wyświetla wersje na węzłach, oczekujące commity, postęp wdrożenia i zapisane wyniki testów przeglądarkowych.",
  error: "Nie udało się odczytać stanu wdrożenia.",
  head: "Lokalny HEAD",
  nodes: "Węzły produkcyjne",
  activity: "Lokalna aktywność wdrożeniowa",
  smoke: "Zapisane testy przeglądarkowe",
  s1: "S1",
  s2: "S2",
  combined: "Oba węzły",
  unavailable: "Niedostępne",
  pending: "Oczekujące commity",
  target: "Wersja docelowa",
  checked: "Sprawdzono o",
  passed: "Zaliczono",
  failed: "Nie zaliczono",
  gate: "Trwa kontrola przed wdrożeniem",
  testsRunning: "Oczekiwanie na testy na GitHubie",
  testRun: "Testy na GitHubie",
  push: "Trwa budowanie lub przesyłanie obrazu",
  running: "Proces wdrożenia jest uruchomiony",
  idle: "Nie znaleziono procesu wdrożenia na tym hoście",
  smokeRunning: "Trwają testy przeglądarkowe",
};
