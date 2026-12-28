import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    setup: "Nastavenie",
  },
  get: {
    title: "Tvoj programovací agent",
    description:
      "Nastav si programovacieho agenta, ktorý beží na tvojom predplatnom Claude, ChatGPT alebo Gemini.",
    intro:
      "Využi predplatné, ktoré už platíš. Agent pracuje v priečinku tvojho projektu a jeho odpovede nestoja žiadne kredity.",
  },
  post: {
    title: "Uložiť agenta",
    description:
      "Uloží agenta na vlastnom predplatnom medzi obľúbené ako Vibe Coder.",
    saved: "Agent uložený",
  },
  fields: {
    provider: {
      label: "Tvoje predplatné",
      description: "Predplatné, na ktorom agent beží.",
    },
    cwd: {
      label: "Priečinok projektu",
      description:
        "Celá cesta k priečinku na tomto počítači, v ktorom agent pracuje.",
    },
    sandbox: {
      label: "Čo smie robiť?",
      description: "Koľko smie agent na tomto počítači zmeniť.",
    },
    effort: {
      label: "Úsilie pri premýšľaní",
      description:
        "Čím vyššie, tým dlhšie premýšľa a rýchlejšie míňa predplatné. Predvolené stačí na väčšinu úloh.",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro alebo Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus alebo Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro alebo Ultra",
    },
  },
  access: {
    "read-only": {
      label: "Iba čítať",
      description: "Číta tvoje súbory a odpovedá. Nič nemení.",
    },
    "workspace-write": {
      label: "Upravovať tento projekt",
      description: "Upravuje iba súbory v priečinku projektu.",
    },
    "danger-full-access": {
      label: "Plný prístup",
      description:
        "Môže zmeniť každý súbor a spustiť každý príkaz na tomto počítači.",
    },
  },
  effort: {
    auto: "Predvolené",
    low: "Nízke",
    medium: "Stredné",
    high: "Vysoké",
    xhigh: "Veľmi vysoké",
    max: "Maximálne",
    ultra: "Ultra",
  },
  state: {
    signedInAs: "Prihlásené ako {{email}}",
    signedIn: "Prihlásené",
    signedOut: "Neprihlásené",
    notInstalled: "Nenainštalované",
  },
  setup: {
    installHint:
      "{{name}} na tomto počítači ešte nie je. Nainštaluj ho a otvor túto stránku znova.",
    install: "Nainštalovať {{name}}",
    signIn: "Prihlásiť sa",
    signInHint: "Prihlás sa účtom s {{plan}}. Trvá to asi minútu.",
    save: "Uložiť a používať",
    saving: "Ukladá sa…",
    ready: "{{name}} je pripravený a vybraný pre tvoj ďalší čet.",
    startChat: "Začať čet",
    edit: "Zmeniť nastavenia",
  },
  errors: {
    validation: {
      title: "Neplatná požiadavka",
      description: "Skontroluj priečinok a úroveň prístupu.",
    },
    network: {
      title: "Chyba pripojenia",
      description: "Nič sa neuložilo. Skontroluj pripojenie a skús to znova.",
    },
    unauthorized: {
      title: "Prihlás sa",
      description: "Prihlás sa a nastav si agenta.",
    },
    forbidden: {
      title: "Bez oprávnenia",
      description: "Agenta môžu nastaviť iba správcovia.",
    },
    notFound: {
      title: "Agent sa nenašiel",
      description: "Tento agent už neexistuje. Nastav ho znova.",
    },
    server: {
      title: "Niečo sa pokazilo",
      description: "Nič sa neuložilo. Skús to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Nič sa neuložilo. Skús to znova.",
    },
    unsaved: {
      title: "Neuložené zmeny",
      description: "Tvoje zmeny ešte nie sú uložené.",
    },
    conflict: {
      title: "Agent sa zmenil",
      description: "Agenta niekto zmenil inde. Obnov stránku a skús to znova.",
    },
    folderMissing:
      "Priečinok {{folder}} na tomto počítači neexistuje. Skontroluj cestu.",
    access:
      "{{name}} sa na tomto počítači nedá takto obmedziť. Vyber inú úroveň prístupu.",
  },
};
