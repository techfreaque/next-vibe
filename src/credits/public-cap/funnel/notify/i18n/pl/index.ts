import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Maile o darmowych kredytach",
  action: "Wyślij oczekujące maile",
  description:
    "Pisze do zalogowanych osób, które chciały wiedzieć, kiedy otworzy się kolejne godzinne okno darmowych kredytów.",
  sent: "Wysłane maile",
  skipped: "Pominięte",
  mail: {
    subject: "Znów możesz czatować za darmo w {{appName}}",
    preview: "Twoje czaty czekają tam, gdzie skończyła się rozmowa.",
    greeting: "Cześć {{name}},",
    body: "Darmowe korzystanie z {{appName}} jest znowu dostępne. Możesz wrócić do czatu dokładnie tam, gdzie skończyła się rozmowa.",
    button: "Czatuj dalej za darmo",
    plan: "Wolisz sam decydować, kiedy czatujesz, zamiast czekać na kolejne darmowe okno? Z subskrypcją za {{planPrice}} miesięcznie dostajesz {{planCredits}} kredytów i czatujesz niezależnie od czasu oczekiwania w darmowym dostępie. Kredyty nadal się zużywają, ile, zależy od modelu.",
    planLink: "Zobacz subskrypcje",
    footer: "Ten mail dostajesz tylko raz, bo prośba o niego padła w czacie.",
  },
  success: {
    title: "Maile wysłane",
    description: "Wszystkie oczekujące powiadomienia wyszły.",
  },
  errors: {
    failed: {
      title: "Wysyłka nie powiodła się",
      description: "Przyczynę znajdziesz w logach serwera.",
    },
  },
};
