import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Čet",
  tags: {
    messages: "Správy",
  },
  threadVote: {
    cast: "Hlasovať o vlákne",
    read: "Zobraziť hlasy za vlákno",
    up: "Hlasovať za vlákno",
    down: "Hlasovať proti vláknu",
    score: "Hlasy za vlákno",
    combinedScore: "Hlasy za vlákno + hlasy za správy",
    signIn: "Prihlás sa a hlasuj o vláknach",
    notFound: "Vlákno sa nenašlo",
  },
  post: {
    threadId: {
      label: "ID vlákna",
    },
    vote: {
      label: "Hlasovať",
      description: "Váš hlas: kladný, záporný alebo zrušený",
      options: {
        upvote: "Kladný hlas",
        downvote: "Záporný hlas",
        remove: "Zrušiť hlas",
      },
    },
    response: {
      upvotes: {
        content: "Kladné hlasy",
      },
      downvotes: {
        content: "Záporné hlasy",
      },
      userVote: {
        content: "Váš hlas",
      },
    },
    errors: {
      validation: {
        title: "Chyba overenia",
        description: "Zadané údaje hlasovania sú neplatné",
      },
      network: {
        title: "Chyba siete",
        description: "Nepodarilo sa pripojiť k serveru",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        incognitoNotAllowed: "Inkognito konverzácie nie sú dostupné na serveri",
      },
      notFound: {
        title: "Nenájdené",
      },
      server: {
        title: "Chyba servera",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
      conflict: {
        title: "Konflikt",
        description: "Pri hlasovaní došlo ku konfliktu",
      },
    },
    success: {
      title: "Hlas zaznamenaný",
      description: "Váš hlas sa zaznamenal",
    },
  },
};
