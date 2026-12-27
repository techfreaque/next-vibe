import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Upraviť súbor",
    titleShort: "Upraviť súbor",
    description:
      "Uprav časť existujúceho súboru. Vždy zadaj path. Pri výmene textu zadaj find a replace spolu. Ak nahrádzaš rozsah riadkov, zadaj startLine, endLine a newContent. Na vytvorenie alebo úplné prepísanie súboru použi cortex-write.",
    dynamicTitle: "Upravené: {{path}}",
    plannedTitle: "Upraviť {{path}}",
    status: {
      loading: "Upravuje sa…",
      done: "Upravené",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Cesta",
        description: "Cesta k súboru, ktorý chceš upraviť",
      },
      find: {
        label: "Nájsť",
        description:
          "Presný text z tohto súboru, skopírovaný tak, ako ho ukazuje cortex-read. Náhľady súborov v tvojich pokynoch sú skrátené a spojené znakom ·, takže sa nikdy nezhodujú. Nahradí sa každý výskyt (replace_all netreba)",
      },
      replace: {
        label: "Nahradiť",
        description: "Nový text, ktorý nahradí pôvodný",
      },
      startLine: {
        label: "Od riadka",
        description:
          "Prvý riadok na nahradenie. Vždy pošlite aj endLine; rovnaké číslo nahradí jeden riadok.",
      },
      endLine: {
        label: "Po riadok",
        description:
          "Posledný riadok na nahradenie, vrátane. Povinný so startLine; rovnaké číslo ako startLine nahradí jeden riadok.",
      },
      newContent: {
        label: "Nový obsah",
        description:
          "Text, ktorý nahradí vybraté riadky. Spolu s newContent zadaj startLine a endLine. Na prepísanie celého súboru použi cortex-write.",
      },
    },
    submitButton: {
      label: "Použiť",
      loadingText: "Zmeny sa ukladajú…",
    },
    response: {
      path: { content: "Cesta" },
      size: { text: "Veľkosť" },
      replacements: { text: "Zmeny" },
      updatedAt: { content: "Aktualizované" },
      revisionId: { content: "Revízia" },
      diff: { content: "Čo sa zmenilo" },
      pinned: { text: "Pripnuté" },
      pinFits: { text: "Zmestí sa do promptu" },
      note: { content: "Poznámka k pripnutiu" },
    },
    errors: {
      validation: {
        title: "Neplatný vstup",
        description: "Skontroluj cestu, hľadaný text a náhradu.",
      },
      network: { title: "Offline", description: "So serverom sa nedá spojiť" },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Najprv sa prihlás",
      },
      forbidden: {
        title: "Bez prístupu",
        description: "Túto položku nemôžeš upraviť",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Súbor neexistuje",
        noSuchName:
          "V {{roots}} nie je žiadny súbor s názvom {{name}}. Ak ho chceš vytvoriť, zavolaj {{writeTool}} s cestou {{path}}. Existujúci súbor nájdeš cez {{listTool}}.",
        existingFiles:
          "V tomto priečinku sú okrem iného súbory uvedené nižšie. Ak chceš niektorý upraviť, skopíruj jeho presnú cestu.\n{{files}}",
        findPath:
          "Súbor sa nenašiel. Vyhľadaj ho pomocou {{listTool}} a skús to znova s celou cestou.",
        candidates:
          "Na ceste {{path}} nie je žiadny súbor. Súbory s názvom {{name}}: {{candidates}}. Uprav znova s celou cestou k správnemu súboru.",
      },
      findNotFoundClosest:
        "Text sa nenašiel: „{{snippet}}“ v {{path}}. Najpodobnejšie riadky súboru:\n{{closest}}\nSkús to znova s presným textom z týchto riadkov alebo ich nahraď cez startLine {{startLine}} a endLine {{endLine}}.",
      findNotFound:
        "Text „{{snippet}}“ sa v {{path}} nenašiel. Načítaj súbor cez cortex-read a skús znova s presným textom.",
      lineRangeOutOfBounds:
        "Rozsah od riadka {{startLine}} po {{endLine}} je mimo súboru. Počet riadkov v súbore: {{lineCount}}.",
      missingEditStrategy:
        "Zadaj find a replace alebo startLine, endLine a newContent. Prijaté polia: {{provided}}. Na nahradenie celého súboru použi {{writeTool}}.",
      noParamsProvided: "nič",
      server: { title: "Chyba servera", description: "Niečo sa pokazilo." },
      unknown: { title: "Chyba", description: "Niečo sa pokazilo." },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Súbor sa počas úpravy zmenil.",
      },
    },
    success: {
      title: "Upravené",
      description: "Zmeny uložené",
    },
  },
};
