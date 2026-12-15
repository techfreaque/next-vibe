import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Maile o darmowych kredytach",
  action: "Wyślij oczekujące maile",
  description:
    "Pisze do zalogowanych osób, które chciały wiedzieć, kiedy otworzy się kolejne godzinne okno darmowych kredytów.",
  sent: "Wysłane maile",
  skipped: "Pominięte",
  mail: {
    subject: "Darmowe kredyty w {{appName}} wróciły",
    preview: "Właśnie ruszyła kolejna godzina darmowego dostępu.",
    greeting: "Cześć {{name}},",
    body: "W {{appName}} właśnie ruszyła kolejna godzina darmowego dostępu. Twoje czaty czekają dokładnie tam, gdzie skończyła się rozmowa.",
    button: "Wróć do czatu",
    plan: "Masz dość czekania? Z planem nie obowiązuje żaden darmowy limit: {{planPrice}} miesięcznie za {{planCredits}} kredytów.",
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
