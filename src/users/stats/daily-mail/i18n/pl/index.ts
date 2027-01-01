import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Codzienny mail o rejestracjach",
  titleShort: "Mail o rejestracjach",
  description:
    "Pokazuje nowe konta z jednego dnia według źródła i kraju i może wysłać je zespołowi. Działa samo każdej nocy.",
  day: {
    label: "Dzień (UTC)",
    description: "Puste pole oznacza wczoraj.",
  },
  send: {
    label: "Wyślij mail",
    description: "Bez tego zobaczysz tylko liczby.",
  },
  submit: "Pokaż dzień",
  sent: "Mail wysłany",
  notSent: "Mail nie został wysłany",
  subject: "{{day}}: {{accounts}}, dzień wcześniej {{before}}",
  subjectAutomated:
    "{{day}}: {{accounts}}, w tym założone przez programy: {{automated}}, dzień wcześniej {{before}}",
  accounts: {
    one: "nowe konta: {{count}}",
    many: "nowe konta: {{count}}",
  },
  compare:
    "dzień wcześniej {{before}}, w poprzednim tygodniu {{average}} dziennie",
  figures: {
    accounts: "Nowe konta",
    automated: "Założone przez programy",
    verified: "E-mail potwierdzony",
  },
  sources: "Według źródła, bez programów",
  countries: "Według kraju, bez programów",
  columns: {
    name: "Nazwa",
    before: "Dzień wcześniej",
    average: "Dziennie w poprzednim tygodniu",
  },
  others: "{{count}} innych",
  open: "Otwórz raport o rejestracjach",
  success: {
    title: "Dzień wczytany",
    description: "Liczby z tego dnia są gotowe.",
  },
  errors: {
    failed: {
      title: "Nie udało się",
      description: "Przyczynę znajdziesz w logach serwera.",
    },
  },
};
