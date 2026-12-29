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
      path: {
        label: "Cesta",
        description:
          "Ak chceš skontrolovať odstránenie, zadaj cestu či odkaz Cortexu alebo adresu média uloženej kópie.",
      },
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
      eligibility: { content: "Možnosť odstránenia" },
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
    eligibility: {
      eligible: "Položku môžeš presunúť do koša.",
      confirmationRequired: "Odstránenie musíš potvrdiť.",
      confirmationUnavailable:
        "Odstránenie treba potvrdiť. Toto volanie si potvrdenie nevie vyžiadať.",
      blocked: "Ochrana pri tomto volaní bráni odstráneniu.",
      needsProposal: "Asistent musí najprv navrhnúť odstránenie.",
    },
    protection: {
      confirm: "Asistenti potrebujú tvoje potvrdenie na odstránenie {{path}}.",
      block: "Asistenti nemôžu odstrániť {{path}}.",
    },
    problems: {
      invalidPath: "Zadaj platnú cestu Cortexu alebo odkaz na uloženú kópiu.",
      root: "Tento hlavný priečinok zostane. Môžeš odstrániť jeho obsah.",
      readOnly: "Toto umiestnenie je len na čítanie.",
      alreadyDeleted:
        "Táto položka je už v koši alebo bola odstránená natrvalo.",
      ambiguousMedia:
        "Na toto médium odkazuje viacero súborov Cortexu. Zadaj presnú cestu kópie, ktorú chceš odstrániť.",
      mount:
        "Skontroluj položku tam, kde je uložená. Tento náhľad pokrýva dokumenty a spomienky Cortexu.",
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
