import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    action: {
      status: "Pozrieť",
      count: "Spočítať",
      fill: "Doplniť",
      stop: "Zastaviť",
    },
  },
  post: {
    title: "Doplniť vyhľadávanie",
    titleShort: "Doplniť",
    description:
      "Nájde chaty, súbory, vyhľadávania a skilly, ktoré vyhľadávanie v Cortexe ešte nepozná, povie, koľko to bude stáť, a doplní ich.",
    status: { loading: "Prebieha...", done: "Hotovo" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "Najprv spočítaj. Na pozadí pribudne asi 100 záznamov za minútu, postup vidíš tu. Zastavený beh pokračuje tam, kde skončil.",
    },
    fields: {
      action: {
        label: "Čo urobiť",
        description:
          "Pozri posledný beh, spočítaj, čo chýba, doplň to alebo beh zastav.",
      },
      maxCostUsd: {
        label: "Limit nákladov v USD",
        description:
          "Beh sa zastaví skôr, než minie viac. Počíta sa aj to, čo už minul.",
      },
      force: {
        label: "Vytvoriť všetko odznova",
        description:
          "Najprv odstráni všetky vektory vyhľadávania a potom ich vypočíta znova. Len po zmene embeddingového modelu.",
      },
    },
    submitButton: { label: "Spustiť", loadingText: "Prebieha..." },
    state: {
      none: "Zatiaľ žiadny beh",
      running: "Prebieha",
      done: "Dokončené",
      stopped: "Zastavené. Spusti znova a bude pokračovať.",
      costLimit: "Zastavené na limite nákladov. Zvýš ho a bude pokračovať.",
    },
    response: {
      state: "Hotovo",
      filled: "Doplnené do vyhľadávania",
      counted: "Spočítané, nič sa nezmenilo",
      accounts: "Prečítané účty",
      accountsTotal: "Prečítané účty",
      chats: "Chaty",
      uploads: "Nahrané súbory",
      searches: "Webové vyhľadávania",
      gens: "Vygenerované médiá",
      skills: "Skilly",
      tasks: "Úlohy",
      vectors: "Záznamy bez vektora",
      copiedText: "Záznamy so skopírovaným textom",
      failed: "Zlyhalo",
      costUsd: "Minuté",
      estimatedUsd: "Odhadované náklady",
      limitUsd: "Limit",
    },
    errors: {
      validation: {
        title: "Neplatný vstup",
        description: "Neplatná požiadavka",
      },
      network: {
        title: "Offline",
        description: "So serverom sa nedá spojiť",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Najprv sa prihlás",
      },
      forbidden: {
        title: "Iba pre správcu",
        description: "Vyžaduje sa oprávnenie správcu",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Zdroj sa nenašiel.",
      },
      server: {
        title: "Chyba servera",
        description: "Služba na vytváranie embeddingov zlyhala",
      },
      unknown: {
        title: "Chyba",
        description: "Niečo sa pokazilo.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny.",
      },
      conflict: {
        title: "Už beží",
        description: "Dopĺňanie embeddingov už prebieha.",
      },
    },
    success: { title: "Hotovo", description: "Dokončené" },
  },
};
