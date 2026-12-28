import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Aktívne pravidlá",
    titleShort: "Aktívne pravidlá",
    description:
      "Ktoré pripnuté súbory konverzácia naozaj načítala, podľa záznamu jej poslednej správy. Bez konverzácie: čo načíta ďalšia správa.",
    tags: { cortex: "Cortex" },
    status: {
      loading: "Kontrolujú sa pravidlá...",
      done: "Pravidlá skontrolované",
    },
    fields: {
      threadId: {
        label: "Konverzácia",
        description:
          "ID konverzácie. Nechaj prázdne, ak chceš vidieť, čo načíta nová konverzácia.",
      },
    },
    state: {
      sent: "Tieto pravidlá boli súčasťou požiadavky.",
      next: "Pre túto konverzáciu ešte nie je nič zaznamenané. Toto načíta ďalšia správa.",
      upcoming: "Toto načíta ďalšia správa.",
      changed:
        "Pripnuté súbory sa odvtedy zmenili. Ďalšia správa použije nový stav.",
      none: "Žiadne pravidlá. Pripni súbor v Cortexe, aby sa načítal do každej konverzácie.",
      ruleChanged: "Odvtedy zmenené",
    },
    response: {
      recordedAt: { content: "Zaznamenané" },
      fromRecord: { text: "Zo záznamu" },
      changed: { text: "Odvtedy zmenené" },
      note: { content: "Poznámka" },
      path: { content: "Súbor" },
      fits: { text: "Načítaný celý" },
      chars: { content: "Znaky" },
    },
    submitButton: {
      label: "Zobraziť",
      loadingText: "Kontrolujú sa pravidlá...",
    },
    errors: {
      validation: {
        title: "Neplatná konverzácia",
        description: "Toto nie je ID konverzácie",
      },
      network: {
        title: "Bez pripojenia",
        description: "Skontroluj pripojenie a skús to znova",
      },
      unauthorized: {
        title: "Najprv sa prihlás",
        description: "Prihlás sa, ak chceš vidieť svoje pravidlá",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Tieto pravidlá nemôžeš vidieť",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Táto konverzácia neexistuje",
      },
      server: {
        title: "Nenačítané",
        description: "Server nedokázal načítať pravidlá",
      },
      unknown: {
        title: "Nenačítané",
        description: "Nastala neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Skús to znova",
      },
    },
    success: {
      title: "Pravidlá načítané",
      description: "Toto sú pravidlá tejto konverzácie",
    },
  },
};
