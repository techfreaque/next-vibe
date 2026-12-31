import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Upozornenia",
  description:
    "Čo práve nie je v poriadku, prečo a čo s tým. Vyriešené prípady tu zostávajú aj s priebehom.",
  empty: "Žiadne upozornenia",
  fields: {
    state: "Stav",
    kind: "Téma",
    id: "ID prípadu",
    limit: "Počet",
  },
  enums: {
    kind: {
      freePool: "Bezplatné kredity",
    },
    state: {
      open: "Otvorený",
      solved: "Vyriešený",
    },
    event: {
      opened: "Začiatok",
      worse: "Zhoršenie",
      newCause: "Nová príčina",
      solved: "Vyriešený",
    },
  },
  mail: {
    normal: "bežne: {{value}}",
    cause: "Najpravdepodobnejšia príčina",
    steps: "Čo robiť",
    done: "Už hotové: {{step}}",
    undo: "Ako to vrátiť: {{how}}",
    ifNothing: "Ak nikto nič neurobí",
    next: "Ďalší mail",
    nextOpen:
      "Len ak sa to zhorší, pribudne nová príčina alebo sa prípad vyrieši.",
    nextSolved: "Žiadny. Prípad je uzavretý.",
  },
  widget: {
    history: "Priebeh",
    details: "Podrobnosti",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Jeden z filtrov má hodnotu, ktorá neexistuje.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Upozornenia sa nepodarilo načítať. Skúste to znova.",
    },
    access: {
      title: "Bez prístupu",
      description: "Upozornenia vidia len správcovia.",
    },
    server: {
      title: "Upozornenia sa nenačítali",
      description: "Skúste to o chvíľu znova.",
    },
  },
};
