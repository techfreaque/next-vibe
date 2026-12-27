import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Náhľad zmeny súboru",
    titleShort: "Náhľad",
    description:
      "Ukáže, čo by úprava, nový text, vymazanie alebo presun zmenili v súbore Cortexu. Nič nemení.",
    tags: { cortex: "Cortex" },
    status: { loading: "Načítavam náhľad...", done: "Náhľad je pripravený" },
    fields: {
      change: { label: "Zmena" },
      path: { label: "Cesta" },
      to: { label: "Nová cesta" },
      find: { label: "Text na nahradenie" },
      replace: { label: "Nový text" },
      replaceAll: { label: "Zmeniť všade" },
      content: { label: "Nový text súboru" },
      recursive: { label: "Vrátane obsahu priečinka" },
      instanceId: { label: "Inštancia" },
      threadId: { label: "Chat" },
    },
    response: {
      path: { content: "Cesta" },
      files: { content: "Súbory" },
      fileCount: { content: "Počet súborov" },
      isNew: { content: "Nový súbor" },
      diff: { content: "Zmeny" },
      instance: { content: "Inštancia" },
      problem: { content: "Prečo by sa nič nezmenilo" },
    },
    modes: {
      edit: "Úprava",
      write: "Zápis",
      delete: "Vymazanie",
      move: "Presun",
    },
    submit: "Ukázať náhľad",
    widget: {
      onInstance: "Na {{instance}}",
      newFile: "Nový súbor",
      unchanged: "Text zostáva, ako je.",
      deleteCount: "Súbory, ktoré sa vymažú: {{count}}",
      moveCount: "Súbory, ktoré sa presunú: {{count}}",
      showAll: "Zobraziť všetko ({{count}})",
      showLess: "Zobraziť menej",
      more: "Mimo zoznamu zostáva: {{count}}.",
      adjust: "Upraviť",
      hide: "Skryť polia",
      failed: "Náhľad sa nepodarilo načítať. Polia nižšie ukazujú, o čo išlo.",
    },
    problems: {
      unreachable:
        "Súbor je na {{instance}} a táto inštancia neposlala jeho obsah. Zmenu tu nevidno. Ak ju schválite, tam sa aj tak vykoná.",
      missing: "Tento súbor neexistuje. Schválenie nič nezmení.",
      noMatch: "Text na nahradenie v súbore nie je. Schválenie nič nezmení.",
      notUnique:
        "Text, ktorý sa má nahradiť, je v súbore viackrát. Schválenie nič nezmení.",
      needsRecursive:
        "Je to priečinok a jeho obsah nie je zahrnutý. Schválenie nič nevymaže.",
      targetTaken: "Na novom mieste už niečo je. Schválenie nič nepresunie.",
    },
    errors: {
      validation: {
        title: "Chyba validácie",
        description: "Náhľad sa nepodarilo načítať.",
      },
      network: {
        title: "Chyba siete",
        description: "Náhľad sa nepodarilo načítať.",
      },
      unauthorized: {
        title: "Neautorizované",
        description: "Náhľad sa nepodarilo načítať.",
      },
      forbidden: {
        title: "Zakázané",
        description: "Náhľad sa nepodarilo načítať.",
      },
      notFound: {
        title: "Nenájdené",
        description: "Náhľad sa nepodarilo načítať.",
      },
      server: {
        title: "Chyba servera",
        description: "Náhľad sa nepodarilo načítať.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Náhľad sa nepodarilo načítať.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Náhľad sa nepodarilo načítať.",
      },
      conflict: {
        title: "Konflikt",
        description: "Náhľad sa nepodarilo načítať.",
      },
    },
    success: { title: "Náhľad je pripravený", description: "Nič sa nezmenilo" },
  },
};
