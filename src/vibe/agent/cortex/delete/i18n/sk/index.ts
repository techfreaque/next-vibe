import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  delete: {
    title: "Odstrániť",
    titleShort: "Odstrániť súbor",
    description:
      "Presunie súbor alebo priečinok do koša, odkiaľ sa dá vrátiť. Skilly a súbory na pripojenom počítači zmiznú natrvalo.",
    dynamicTitle: "Odstránené: {{path}}",
    plannedTitle: "Odstrániť {{path}}",
    status: {
      loading: "Odstraňuje sa…",
      done: "Odstránené",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Cesta",
        description:
          "Presná cesta v Cortexe. Cestu, odkaz Cortexu alebo adresu média najprv skontroluj cez cortex-preview s change=delete.",
      },
      recursive: {
        label: "Odstrániť aj obsah",
        description: "Odstráni aj všetok obsah priečinka.",
      },
    },
    submitButton: {
      preview: "Skontrolovať odstránenie",
      label: "Odstrániť",
      loadingText: "Odstraňuje sa…",
    },
    response: {
      path: { content: "Cesta" },
      usedIn: { content: "Stále odkazované v" },
      nodesDeleted: { text: "Odstránené" },
    },
    errors: {
      invalidPath:
        "Táto cesta je neplatná. Pomocou {{listTool}} nájdi presnú cestu k položke, ktorú chceš odstrániť.",
      recursiveRequired:
        "Pri odstránení priečinka sa odstráni aj jeho obsah. Nastav recursive na true iba vtedy, ak chceš odstrániť všetko v priečinku.",
      validation: { title: "Neplatný vstup", description: "Skontroluj cestu." },
      network: { title: "Offline", description: "So serverom sa nedá spojiť" },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Najprv sa prihlás",
      },
      rootFolder:
        "{{path}} je hlavný priečinok a zostáva. Vymaž súbory a priečinky v ňom, {{listTool}} ti ich ukáže.",
      readOnly:
        "{{path}} je len na čítanie a nedá sa vymazať. Vymazať sa dajú len súbory a priečinky v tvojich spomienkach a dokumentoch.",
      forbidden: {
        title: "Bez prístupu",
        description: "Túto položku nemôžeš odstrániť.",
      },
      notFoundAt:
        "Na tejto ceste nič nie je. Vypíšte si priečinok cez cortex-list a použite cestu z výsledku.",
      notFoundSimilar: "Na ceste {{path}} nič nie je. Podobné cesty: {{paths}}",
      notFound: {
        title: "Nenašlo sa",
        description: "Na tejto ceste sa nič nenašlo.",
      },
      server: { title: "Chyba servera", description: "Niečo sa pokazilo." },
      unknown: { title: "Chyba", description: "Niečo sa pokazilo." },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny.",
      },
      conflict: {
        title: "Priečinok nie je prázdny",
        description:
          "Priečinok obsahuje položky. Ak ich chceš tiež odstrániť, použi možnosť Odstrániť aj obsah.",
      },
    },
    success: {
      title: "Odstránené",
      description: "Je v koši",
    },
  },
};
