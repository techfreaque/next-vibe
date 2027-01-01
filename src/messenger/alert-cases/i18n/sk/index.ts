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
      payment: "Platby a podvody",
      provider: "Poskytovatelia AI",
      finance: "Tržby a marža",
      system: "Aplikácia a servery",
      signups: "Registrácie a zneužitie",
      model: "Modely AI",
      apiAccess: "Zablokované účty API",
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
    note: "Poznámka",
    normal: "bežne: {{value}}",
    cause: "Najpravdepodobnejšia príčina",
    causeCounted: "Príčina",
    steps: "Čo robiť",
    done: "Už hotové: {{step}}",
    undo: "Ako to vrátiť: {{how}}",
    ifNothing: "Ak nikto nič neurobí",
    next: "Ďalší mail",
    nextOpen:
      "Len ak sa to zhorší, pribudne nová príčina alebo sa prípad vyrieši.",
    nextSolved: "Žiadny. Prípad je uzavretý.",
  },
  close: {
    title: "Uzavrieť upozornenie",
    description:
      "Ukončí otvorené upozornenie, keď padlo rozhodnutie a nič ďalšie netreba robiť. Poznámka zostane v histórii a pôjde s posledným mailom.",
    note: "Ako znie rozhodnutie?",
    notePlaceholder: "Overené: skutočný človek, platby zostávajú.",
    submit: "Uzavrieť upozornenie",
    done: "Upozornenie je uzavreté",
    gone: "Toto upozornenie neexistuje alebo je už uzavreté.",
  },
  check: {
    title: "Skontrolovať otvorené upozornenia",
    description:
      "Uzavrie vybavené upozornenia a odošle maily, ktoré nemohli odísť.",
    closed: "Uzavreté",
    waiting: "Čakajúce maily",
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
