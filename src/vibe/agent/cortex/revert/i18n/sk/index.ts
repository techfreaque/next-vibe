import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Vrátiť zmenu súboru",
    titleShort: "Vrátiť zmenu",
    description:
      "Vráti jedno cortex-edit alebo cortex-write: súbor sa vráti do verzie tesne pred touto zmenou. Zadaj revisionId z výsledku tej úpravy. Ak sa súbor potom znova zmenil, volanie skončí konfliktom; nastav force na true, aby sa aj tak obnovila pôvodná verzia a neskoršie zmeny sa zahodili.",
    dynamicTitle: "{{path}} vrátený",
    status: {
      loading: "Vraciam...",
      done: "Vrátené",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "Revízia",
        description: "revisionId z výsledku cortex-edit alebo cortex-write",
      },
      force: {
        label: "Prepísať neskoršie zmeny",
        description:
          "Obnoviť pôvodnú verziu, aj keď sa súbor po tejto úprave zmenil",
      },
    },
    submitButton: {
      label: "Vrátiť",
      loadingText: "Vraciam...",
    },
    response: {
      path: { content: "Cesta" },
      changed: { text: "Obnovené" },
      forced: { text: "Neskoršie zmeny prepísané" },
      size: { text: "Veľkosť" },
      updatedAt: { content: "Aktualizované" },
      newRevisionId: { content: "Revízia na vrátenie" },
      diff: { content: "Čo sa zmenilo" },
    },
    errors: {
      validation: {
        title: "Neplatný vstup",
        description: "Zadaj revisionId z výsledku úpravy",
      },
      network: { title: "Offline", description: "Server je nedostupný" },
      unauthorized: { title: "Neprihlásený", description: "Najprv sa prihlás" },
      forbidden: {
        title: "Bez prístupu",
        description: "Tento súbor nemôžeš meniť",
      },
      notFound: {
        title: "Revízia sa nenašla",
        description: "História tejto zmeny už nie je uložená",
      },
      revisionNotFound:
        "História tejto zmeny už nie je uložená. Pre každý súbor držíme len posledných {{perFile}} zmien.",
      server: { title: "Chyba servera", description: "Vrátenie zlyhalo" },
      unknown: { title: "Chyba", description: "Niečo sa pokazilo" },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď",
      },
      conflict: {
        title: "Súbor sa medzitým zmenil",
        description: "Súbor sa po tejto úprave zmenil",
      },
      changedSince:
        "{{path}} sa po tejto úprave zmenil. Vrátenie teraz zahodí aj tieto neskoršie zmeny. Zavolaj znova s force: true, ak chceš pôvodnú verziu aj tak obnoviť.",
      fileGone:
        "{{path}} bol po tejto úprave zmazaný alebo presunutý. Zavolaj znova s force: true, aby sa znova vytvoril s pôvodným obsahom.",
    },
    success: {
      title: "Vrátené",
      description: "Súbor má znova verziu spred úpravy",
    },
    widget: {
      showAll: "Zobraziť celý diff ({{count}})",
      showLess: "Zobraziť menej",
      truncated: "Diff je skrátený. Zvyšok nájdeš v súbore.",
      noLineChanges: "Žiadne zmenené riadky",
      revert: "Vrátiť túto zmenu",
      reverting: "Vraciam...",
      reverted: "Hotovo. Súbor má znova verziu spred tejto zmeny.",
      revertedForced: "Hotovo. Pôvodná verzia nahradila neskoršie zmeny.",
      alreadyReverted:
        "Nie je čo vracať. Súbor už má verziu spred tejto zmeny.",
      conflictTitle: "Súbor sa po tejto úprave zmenil",
      conflictDescription:
        "Obnovenie pôvodnej verzie zahodí aj všetko, čo sa zmenilo potom.",
      restoreAnyway: "Aj tak obnoviť pôvodnú verziu",
      confirmTitle: "Prepísať neskoršie zmeny?",
      confirmDescription:
        "{{path}} sa vráti do stavu pred touto úpravou. Neskoršie zmeny sa stratia, pokiaľ toto obnovenie znova nevrátiš.",
      confirmCancel: "Ponechať aktuálny súbor",
      confirmProceed: "Aj tak obnoviť",
      undoRevert: "Vrátiť obnovenie",
      cliHint: "Vrátiť: vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
