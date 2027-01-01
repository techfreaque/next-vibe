import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    wave: {
      subject: "Automatyczne rejestracje {{day}}: {{count}}",
      summary:
        "Skrypt założył {{day}} {{count}} kont. Tego dnia było {{all}} rejestracji, zwykle jest {{normal}}.",
      ifNothing:
        "Nic więcej się nie stanie. Konta mają jedną wspólną pulę, a zakupy działają.",
    },
    limits: {
      subject: "Limity darmowych kredytów: {{count}} trafień w godzinę",
      summary:
        "W ciągu godziny {{count}} prób z {{networks}} sieci trafiło na nasze limity darmowych kredytów. Limity wytrzymały.",
      ifNothing:
        "Nic się nie psuje. Każdy może się dalej rejestrować i kupować.",
    },
  },
  cause: {
    unopened:
      "Ktoś zamawiał kody rejestracji, choć nasza aplikacja ani razu nie działała w przeglądarce. Tak robi tylko skrypt.",
    pattern: "Konta powstały w krótkim czasie w ten sam sposób: {{label}}",
    limits: "Najczęściej: {{limit}} ({{network}}).",
  },
  limit: {
    accounts: "za dużo kont w jednej sieci",
    signups: "za dużo rejestracji w jednej sieci",
    hosting: "za dużo kont u jednego hostera",
    visitors: "za dużo gości na jednym adresie",
    related: "powiązani goście mają jedną wspólną pulę",
  },
  steps: {
    shared: {
      title: "Konta mają jedną wspólną darmową pulę",
      effect:
        "Nie mogą mnożyć darmowych kredytów. Kupione kredyty zostają przy każdym koncie i nikt nie jest zablokowany.",
    },
    look: {
      title: "Sprawdź, czy są wśród nich prawdziwi ludzie",
      effect:
        "Pokazuje falę i to, ile jej kont jest naprawdę używanych. Niczego nie zmienia.",
      link: "Otwórz fale",
    },
    undo: {
      title: "Zwolnij falę, jeśli to prawdziwi ludzie",
      effect:
        "Każde konto odzyska własną darmową pulę, a reguła na stałe zostawi tę falę w spokoju.",
      link: "Otwórz zwolnienie",
    },
    report: {
      title: "Zobacz sieci",
      effect:
        "Sprawdź, czy nie ma wśród nich szkoły lub firmy. Niczego nie zmienia.",
      link: "Otwórz raport",
    },
  },
  figures: {
    accounts: "Konta",
    credits: "Zużyte darmowe kredyty",
    cost: "Koszt dla nas",
    signups: "Rejestracje tego dnia",
    signals: "Próby",
    networks: "Sieci",
    wave: "Fala",
  },
  tables: {
    networks: "Sieci",
    limit: "Limit",
    count: "Próby",
  },
  over: {
    subject: "Rozwiązane: {{subject}}",
    wave: "Nowe konta już nie dochodzą. Konta w fali: {{count}}, zużyte darmowe kredyty: {{credits}}, nasz koszt: {{cost}}.",
    limits: "Próby ustały. Nie trzeba już nic robić.",
  },
};
