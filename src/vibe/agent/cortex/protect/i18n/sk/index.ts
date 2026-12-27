import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Chranit cestu Cortex",
    titleShort: "Ochrana",
    dynamicTitle: "Ochrana: {{path}}",
    description:
      "Nastav ochranu proti zapisu AI pre subor alebo priecinok Cortex. Chranene cesty blokuju upravy AI alebo vyzaduju potvrdenie v chate.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Aktualizuje sa ochrana...",
      done: "Ochrana aktualizovana",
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
          "Ziadna povoluje upravy AI. Potvrdenie vyzaduje schvalenie v chate. Blokovat zakazuje vsetky upravy AI.",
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
      none: "Nechranene",
      confirm: "Potvrdit v chate",
      block: "Blokovane pre AI",
    },
    submitButton: {
      label: "Ulozit ochranu",
      loadingText: "Uklada sa...",
    },
    errors: {
      aiForbidden:
        "Nastroje AI nemozu menit ochranu Cortex. Moze ju zmenit iba pouzivatel.",
      invalidPath:
        "Chranit mozno len subory a priecinky v /memories alebo /documents.",
      validation: {
        title: "Chyba validacie",
        description: "Neplatna cesta alebo rezim ochrany",
      },
      network: {
        title: "Chyba siete",
        description: "Chyba siete pri aktualizacii ochrany",
      },
      unauthorized: {
        title: "Neautorizovane",
        description: "Prihlaste sa na zmenu ochrany Cortex",
      },
      forbidden: {
        title: "Zakazane",
        description: "Pre tuto cestu nemozete zmenit ochranu",
      },
      notFound: {
        title: "Nenajdene",
        description: "Cesta nebola najdena",
      },
      server: {
        title: "Chyba servera",
        description: "Nepodarilo sa aktualizovat ochranu",
      },
      unknown: {
        title: "Neznama chyba",
        description: "Vyskytla sa neocakavana chyba",
      },
      unsavedChanges: {
        title: "Neulozene zmeny",
        description: "Mate neulozene zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt pri aktualizacii ochrany",
      },
    },
    success: {
      title: "Ochrana aktualizovana",
      description: "Ochrana proti zapisu AI bola pre tuto cestu aktualizovana",
    },
  },
};
