import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Chranit cestu Cortex",
    titleShort: "Ochrana",
    dynamicTitle: "Ochrana: {{path}}",
    description:
      "Nastav ochranu proti zápisu AI pre subor alebo priecinok Cortex. Chranene cesty blokuju upravy AI alebo vyzaduju potvrdenie v chate.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Aktualizuje sa ochrana...",
      done: "Ochrana aktualizovaná",
    },
    fields: {
      path: {
        label: "Cesta",
        description:
          "Cesta k suboru alebo priecinku Cortex (v /memories alebo /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Rezim ochrany",
        description:
          "Vyberte „Nechránené“, ak chcete povoliť úpravy AI, „Potvrdiť“, ak ich chcete schvaľovať v chate, alebo „Zamknuté“, ak im chcete zabrániť.",
      },
    },
    response: {
      path: {
        content: "Cesta",
      },
      protectionMode: {
        text: "Ochrana",
      },
    },
    modes: {
      none: "Nechránené",
      confirm: "Potvrdiť",
      block: "Zamknuté",
    },
    submitButton: {
      label: "Uložiť ochranu",
      loadingText: "Ukladá sa...",
    },
    errors: {
      invalidPath:
        "Chrániť možno len súbory a priečinky v /memories alebo /documents.",
      validation: {
        title: "Chyba validácie",
        description: "Neplatná cesta alebo režim ochrany",
      },
      network: {
        title: "Chyba siete",
        description: "Chyba siete pri aktualizácii ochrany",
      },
      unauthorized: {
        title: "Neautorizované",
        description: "Prihláste sa na zmenu ochrany Cortex",
      },
      forbidden: {
        title: "Zakázané",
        description: "Pre túto cestu nemôžete zmeniť ochranu",
      },
      notFound: {
        title: "Nenájdené",
        description: "Cesta nebola nájdená",
      },
      server: {
        title: "Chyba servera",
        description: "Nepodarilo sa aktualizovať ochranu",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt pri aktualizácii ochrany",
      },
    },
    success: {
      title: "Ochrana aktualizovaná",
      description: "Ochrana proti zápisu AI bola pre túto cestu aktualizovaná",
    },
  },
};
