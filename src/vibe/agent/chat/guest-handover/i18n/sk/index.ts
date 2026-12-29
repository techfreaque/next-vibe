import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Údržba" },
  post: {
    title: "Presunúť obsah hostí do účtov",
    titleShort: "Obsah hostí",
    description:
      "Priradí výsledky z Create, chaty a priečinky vytvorené ako hosť k účtu, ktorý si tento návštevník založil. Návštevník s dvoma účtami ostane bez zmeny.",
    submit: "Spustiť",
    dryRun: "Skúšobný beh",
    dryRunHint: "Ukáže, čo by sa presunulo, a nič nezmení",
    undoKeys: "Vrátiť tieto položky",
    undoKeysHint:
      "Kľúče na vrátenie z predošlého behu. Vrátia sa hosťovi, nič iné sa nezmení.",
    found: "Nájdené",
    changed: "Zmenené",
    accounts: "Účty",
    rows: "Položky",
    nothing: "Nič neostalo",
    nothingHint: "Všetky položky hostí s jasným vlastníkom sú už v účtoch.",
    kindLabel: "Druh",
    kind: { studio: "Výsledok z Create", folder: "Priečinok", chat: "Chat" },
    undoKey: "Kľúč na vrátenie",
    account: "Účet",
    success: "Beh dokončený",
    errors: {
      validation: {
        title: "Skontroluj kľúče na vrátenie",
        description: "Aspoň jeden kľúč je neplatný.",
      },
      access: {
        title: "Bez prístupu",
        description: "Spustiť to môže len administrátor.",
      },
      server: {
        title: "Beh zlyhal",
        description: "Nič sa nezmenilo. Príčinu nájdeš v protokole chýb.",
      },
      network: {
        title: "Bez pripojenia",
        description: "Skontroluj pripojenie a spusti to znova.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Údaje ešte neboli odoslané.",
      },
    },
  },
};
