import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Wypisz z newslettera",
  description: "Wypisz adres z newslettera bez wysyłania powiadomienia.",
  failed: "Nie udało się wypisać adresu z newslettera.",
  missing: "Nie znaleziono subskrypcji.",
  complete: "Sprawdzanie wypisania z newslettera zakończone.",
  email: "Adres e-mail subskrybenta",
  emailRequired: "Wpisz adres e-mail subskrybenta.",
  subscriptionId: "Identyfikator subskrypcji",
  dryRun: "Tryb próbny",
  dryRunHelp: "Sprawdź, czy można wypisać adres bez zmiany subskrypcji.",
  wouldRemove: "Kwalifikuje się do wypisania",
  removed: "Wypisano",
  widget: {
    check: "Sprawdź subskrypcję",
    checking: "Sprawdzanie subskrypcji…",
    confirm: "Wypisz z newslettera",
    cancel: "Anuluj",
    eligible: "Ten adres można wypisać z newslettera",
    alreadyRemoved: "Ten adres jest już wypisany z newslettera",
    confirmAddress:
      "Wypisać adres {{email}} z newslettera bez wysyłania powiadomienia?",
    verifyAgain:
      "Sprawdź ten adres ponownie przed wypisaniem go z newslettera.",
  },
};
