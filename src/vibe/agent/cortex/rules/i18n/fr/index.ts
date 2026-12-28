import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Règles actives",
    titleShort: "Règles actives",
    description:
      "Les fichiers épinglés qu’une conversation a vraiment chargés, d’après l’enregistrement de son dernier message. Sans conversation : ce que chargera le prochain message.",
    tags: { cortex: "Cortex" },
    status: { loading: "Vérification des règles...", done: "Règles vérifiées" },
    fields: {
      threadId: {
        label: "Conversation",
        description:
          "ID de la conversation. Laisse vide pour voir ce que charge une nouvelle conversation.",
      },
    },
    state: {
      sent: "Ces règles faisaient partie de la requête.",
      next: "Rien n’est encore enregistré pour cette conversation. Voici ce que chargera le prochain message.",
      upcoming: "Voici ce que chargera le prochain message.",
      changed:
        "Tes fichiers épinglés ont changé depuis. Le prochain message utilisera le nouvel état.",
      none: "Aucune règle. Épingle un fichier dans Cortex pour le charger dans chaque conversation.",
      ruleChanged: "Modifié depuis",
    },
    response: {
      recordedAt: { content: "Enregistré le" },
      fromRecord: { text: "D’après l’enregistrement" },
      changed: { text: "Modifié depuis" },
      note: { content: "Remarque" },
      path: { content: "Fichier" },
      fits: { text: "Chargé en entier" },
      chars: { content: "Caractères" },
    },
    submitButton: {
      label: "Afficher",
      loadingText: "Vérification des règles...",
    },
    errors: {
      validation: {
        title: "Conversation non valide",
        description: "Ce n’est pas un ID de conversation",
      },
      network: {
        title: "Pas de connexion",
        description: "Vérifie ta connexion et réessaie",
      },
      unauthorized: {
        title: "Connecte-toi d’abord",
        description: "Connecte-toi pour voir tes règles",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu ne peux pas voir ces règles",
      },
      notFound: {
        title: "Introuvable",
        description: "Cette conversation n’existe pas",
      },
      server: {
        title: "Non chargé",
        description: "Le serveur n’a pas pu charger les règles",
      },
      unknown: {
        title: "Non chargé",
        description: "Une erreur inattendue s’est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistre ou annule d’abord tes modifications",
      },
      conflict: {
        title: "Conflit",
        description: "Réessaie",
      },
    },
    success: {
      title: "Règles chargées",
      description: "Voici les règles de cette conversation",
    },
  },
};
