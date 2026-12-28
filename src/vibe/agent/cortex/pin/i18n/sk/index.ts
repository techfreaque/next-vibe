import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Používať súbor z pamäte ako pravidlo v každom chate",
    titleShort: "Pripnúť",
    dynamicTitle: "Používať súbor {{path}} ako pravidlo v každom chate",
    unpinTitle: "Prestať používať súbor {{path}} ako pravidlo v každom chate",
    description:
      "Načíta súbor z pamäte ako pravidlo do každej konverzácie alebo to vypne. Do súboru netreba nič dopisovať.",
    tags: { cortex: "Cortex" },
    status: { loading: "Ukladá sa...", done: "Uložené" },
    fields: {
      path: {
        label: "Súbor",
        description: "Súbor v /memories",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "Načítať do každej konverzácie",
        description:
          "Zapnuté: súbor je pravidlom v každej konverzácii. Vypnuté: ostane uložený, ale už nie je pravidlom.",
      },
    },
    response: {
      path: { content: "Súbor" },
      pinned: { text: "Pripnuté" },
      pinFits: { text: "Zmestí sa do promptu" },
      note: { content: "Poznámka k pripnutiu" },
    },
    submitButton: {
      label: "Uložiť",
      loadingText: "Ukladá sa...",
    },
    errors: {
      invalidPath: "Pripnúť možno iba súbory v /memories.",
      validation: {
        title: "Neplatný súbor",
        description: "Túto cestu nemožno pripnúť",
      },
      network: {
        title: "Bez pripojenia",
        description: "Zmena sa neuložila. Skontroluj pripojenie.",
      },
      unauthorized: {
        title: "Najprv sa prihlás",
        description: "Prihlás sa, ak chceš zmeniť svoje pravidlá",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Tento súbor nemôžeš zmeniť",
      },
      notFound: {
        title: "Súbor sa nenašiel",
        description: "Na tejto ceste nie je žiadny súbor",
      },
      server: {
        title: "Neuložené",
        description: "Server nedokázal zmenu uložiť",
      },
      unknown: {
        title: "Neuložené",
        description: "Nastala neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Súbor sa zmenil v rovnakom čase. Skús to znova.",
      },
    },
    success: {
      title: "Uložené",
      description: "Zmena platí od ďalšej správy",
    },
  },
};
