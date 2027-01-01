import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Fale automatycznych rejestracji",
  titleShort: "Fale rejestracji",
  description:
    "Konta z jednej fali automatycznych rejestracji dzielą jeden miesięczny darmowy limit. Kupione kredyty zostają na każdym koncie i nikt nie jest blokowany.",
  submit: "Uruchom",
  fields: {
    dryRun: {
      label: "Tylko podgląd",
      description: "Pokazuje, co by się zmieniło, niczego nie zmieniając",
    },
    lookbackDays: {
      label: "Ile dni wstecz",
      description: "Starsze fale zostają bez zmian",
    },
    undo: {
      label: "Cofnij falę",
      description:
        "ID fali. Jej konta odzyskują własny darmowy limit, a reguła więcej nie rusza tej fali",
    },
  },
  result: {
    wave: "Fala",
    accounts: "Konta",
    inUse: "Naprawdę używane",
    alreadyShared: "Już dzielą limit",
    toPool: "Do połączenia",
    none: "Brak fal automatycznych rejestracji w tym okresie.",
    preview: "Podgląd, nic nie zmieniono",
    pooled: "Połączone konta",
    released: "Zwolnione konta",
    undone: "Przywrócone konta",
  },
  success: {
    title: "Gotowe",
    description:
      "Konta z jednej fali automatycznych rejestracji dzielą jeden miesięczny darmowy limit. Kupione kredyty zostają na każdym koncie i nikt nie jest blokowany.",
  },
  errors: {
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź liczbę dni i ID fali.",
    },
    access: {
      title: "Tylko dla administratorów",
      description: "Zaloguj się na konto administratora.",
    },
    notFound: {
      title: "Nie ma połączonej fali o tym ID",
      description: "Podgląd pokazuje ID fal.",
    },
    server: {
      title: "Nie udało się przetworzyć fal rejestracji",
      description: "Przyczyna jest w logach serwera.",
    },
  },
};
