import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Upraviť súbor",
    titleShort: "Upraviť súbor",
    description:
      "Zmení časť existujúceho súboru: find je text, ktorý tam je teraz, replace je text, ktorý ho nahradí. Na vytvorenie alebo úplné prepísanie súboru použi cortex-write.",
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
          "Presný text z tohto súboru, skopírovaný tak, ako ho ukazuje cortex-read, a taký dlhý, aby sedel len na jednom mieste. Náhľady súborov v tvojich pokynoch sú skrátené a spojené znakom ·, takže sa nikdy nezhodujú",
      },
      replace: {
        label: "Nahradiť",
        description:
          "Text, ktorý tam bude potom. Prázdny text úsek vymaže. Ak chceš niečo vložiť, zopakuj text z find a pridaj k nemu nový",
      },
      replaceAll: {
        label: "Zmeniť všade",
        description:
          "Len keď sa má text zmeniť všade, napríklad meno. Inak sa text, ktorý je v súbore viackrát, odmietne a ukážu sa jeho miesta",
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
          "Nič sa nezmenilo: {{path}} neexistuje a v {{roots}} sa žiadny súbor nevolá {{name}}.\n\nAk ho chceš vytvoriť, zavolaj {{writeTool}} s touto cestou a celým obsahom. Existujúci súbor nájdeš cez {{listTool}}.",
        existingFiles:
          "Existujúce súbory v blízkych priečinkoch. Ak chcete niektorý upraviť, skopírujte jeho presnú cestu.\n{{files}}",
        findPath:
          "Nič sa nezmenilo: súbor neexistuje.\n\nVyhľadaj ho pomocou {{listTool}} a skús to znova s celou cestou.",
        candidates:
          "Nič sa nezmenilo: {{path}} neexistuje.\n\nSúbory s rovnakým názvom inde: {{candidates}}. Ak myslíš jeden z nich, uprav ho s celou cestou. Ak chceš vytvoriť {{path}}, zavolaj {{writeTool}} s celým obsahom.",
      },
      findNotFoundFile:
        "Text sa nenašiel: „{{snippet}}“ v {{path}}. Nič sa nezmenilo. V súbore je teraz:\n{{text}}\nSkopíruj odtiaľto do find text, ktorý chceš zmeniť.",
      findNotFoundClosest:
        "Text sa nenašiel: „{{snippet}}“ v {{path}}. Nič sa nezmenilo. Najpodobnejšie miesto v súbore:\n{{closest}}\nSkopíruj odtiaľto do find text, ktorý chceš zmeniť.",
      findMany:
        "Počet výskytov tohto textu v {{path}}: {{count}}. Nič sa nezmenilo. Skopíruj do find viac textu okolo správneho miesta, aby sedel len tam, alebo pošli replaceAll true a zmenia sa všetky. Miesta:\n{{places}}",
      tooLarge:
        "{{path}} je na úpravu tu príliš veľký. Nič sa nezmenilo. Zmeň ho príkazom, napríklad sed.",
      notText:
        "{{path}} nie je text v UTF-8 a úprava by ho poškodila. Nič sa nezmenilo. Zmeň ho príkazom.",
      findNotFound:
        "Text „{{snippet}}“ sa v {{path}} nenašiel. Nič sa nezmenilo. Načítaj súbor cez cortex-read a skús znova s presným textom.",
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
