import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cykl życia",
  preview: "Sprawdź zapisy nowych kont",
  settings: "Ustawienia",
  refresh: "Odśwież przegląd",
  loading: "Ładowanie stanu cyklu życia…",
  journeys: "Ścieżki e-mailowe",
  activeHelp:
    "Do aktywnych zapisów zaliczają się też kontakty, które czekają na kolejny etap.",
  activeCount: "Aktywne: {{count}}",
  noJourneys: "Brak ścieżek do wyświetlenia.",
  steps: "Etapy ścieżki",
  enrolled: "Wszystkie zapisy",
  sent: "Wysłane e-maile",
  sent24h: "Wysłane w ciągu ostatnich 24 godzin",
  paid: "Płatność w ciągu 7 dni od maila",
  pausedTitle: "Zaplanowana wysyłka wstrzymana",
  runningTitle: "Zaplanowana wysyłka włączona",
  pausedBody:
    "Zaplanowane zapisy i wysyłka są wstrzymane. Nadal możesz sprawdzić, które nowe konta spełniają warunki, i zapisać je ręcznie.",
  noSendsTitle: "Maile z sekwencji są wyłączone",
  noSendsBody:
    "Limit na uruchomienie wynosi 0, więc żaden mail z sekwencji nie wychodzi. Kontakty są nadal zapisywane, a powiadomienia o nieudanej płatności nadal wychodzą.",
  runningBody:
    "Zaplanowane uruchomienia zapisują kontakty spełniające warunki i obsługują e-maile gotowe do wysłania.",
  interval: "Minimalny odstęp między e-mailami w godzinach",
  sendLimit: "Limit wysyłki na uruchomienie",
  window: "Okres automatycznego zapisu w dniach",
  consent: "Zgoda marketingowa właścicieli kont",
  consentOn: "Wymagana",
  consentOff: "Opcjonalna",
  pause: "Wstrzymaj zaplanowaną wysyłkę",
  resume: "Wznów zaplanowaną wysyłkę",
  pauseHelp:
    "Zaplanowane uruchomienia przestaną zapisywać kontakty i wysyłać e-maile. Istniejące zapisy pozostaną bez zmian.",
  resumeHelp:
    "Zaplanowane uruchomienia znów będą zapisywać kontakty spełniające warunki i wysyłać gotowe e-maile.",
  saving: "Zapisywanie…",
  saveError: "Nie udało się zmienić stanu zaplanowanej wysyłki",
};
