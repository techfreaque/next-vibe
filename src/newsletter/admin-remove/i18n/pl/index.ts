import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Wypisz subskrybenta z newslettera",
  description:
    "Wpisz adres e-mail, aby znaleźć subskrypcję. Wypisanie nie wysyła powiadomienia.",
  failed: "Nie udało się wypisać adresu z newslettera.",
  missing:
    "Nie ma subskrypcji na ten adres e-mail. Sprawdź pisownię i spróbuj ponownie.",
  complete: "Sprawdzanie wypisania z newslettera zakończone.",
  email: "Adres e-mail subskrybenta",
  emailRequired: "Wpisz adres e-mail subskrybenta.",
  subscriptionId: "Identyfikator subskrypcji",
  dryRun: "Tryb próbny",
  dryRunHelp: "Sprawdź, czy można wypisać adres bez zmiany subskrypcji.",
  wouldRemove: "Kwalifikuje się do wypisania",
  removed: "Wypisano",
  widget: {
    match: "Znaleziono subskrypcję",
    name: "Imię i nazwisko",
    removing: "Wypisywanie z newslettera…",
    check: "Znajdź subskrypcję",
    checking: "Sprawdzanie subskrypcji…",
    confirm: "Wypisz z newslettera",
    cancel: "Anuluj",
    eligible: "Sprawdź adres, zanim wypiszesz go z newslettera.",
    alreadyRemoved: "Ten adres jest już wypisany z newslettera",
    confirmAddress:
      "Wypisać adres {{email}} z newslettera bez wysyłania powiadomienia?",
    verifyAgain:
      "Sprawdź ten adres ponownie przed wypisaniem go z newslettera.",
  },
};
