import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Wyślij zatwierdzone newslettery",
  description:
    "Wysyła newslettery, które zatwierdzisz: równomiernie i w ciągu dnia według czasu czytelnika. Zadanie działa co minutę.",
  dryRun: "Pokaż tylko plan",
  dryRunHint:
    "Pokazuje, ile maili wyjdzie w której godzinie. Niczego nie wysyła.",
  maxPerHour: "Najwięcej maili na godzinę",
  firstHour: "Maile w pierwszej godzinie",
  checkAfter: "Sprawdzaj zwroty i skargi po tylu mailach",
  maxBouncePercent: "Zatrzymaj powyżej tylu zwrotów (%)",
  maxComplaintPercent: "Zatrzymaj powyżej tylu skarg (%)",
  sent: "Wysłano teraz",
  waiting: "Jeszcze czeka",
  paused: "Zatrzymane",
  plan: "Plan",
  hour: "Godzina (UTC)",
  active: "Z aktywnym planem",
  churned: "Mieli plan",
  never: "Nigdy nie mieli planu",
  total: "Razem",
  done: "Gotowe.",
  failed: "Nie udało się wysłać newslettera. Spróbuj ponownie.",
  pausedTitle: "Newsletter zatrzymany",
  pausedMail:
    "„{{subject}}” zatrzymano po {{sent}} mailach: zwrotów {{bounced}}, skarg {{complained}}. Reszta czeka. Aby wznowić, podnieś limit w zadaniu „newsletter-send”.",
};
