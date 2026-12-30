import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    streaming: "Streaming",
  },
  get: {
    title: "Reprendre la reponse incognito",
    titleShort: "Reprendre",
    description:
      "Recuperer les messages incognito termines pendant la deconnexion",
    container: {
      title: "Livraison en attente",
      description: "Verifier une reponse incognito non livree sur ce fil",
    },
    threadId: {
      label: "ID du fil",
      description: "ID du fil incognito a reprendre",
    },
    onlySettled: {
      label: "Réponse terminée uniquement",
      description:
        "Tant que la réponse est en cours, renvoyer son état sans les messages",
    },
    response: {
      deliveryId: "ID de livraison",
      streamingState: "Etat du stream",
      messages: "Messages livres",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Donnees de reprise invalides",
      },
      network: {
        title: "Erreur reseau",
        description: "Impossible de se connecter au serveur",
      },
      unauthorized: {
        title: "Non autorise",
        description: "Authentification requise pour reprendre une reponse",
      },
      forbidden: {
        title: "Interdit",
        description: "Vous ne pouvez reprendre que vos propres fils incognito",
      },
      notFound: {
        title: "Introuvable",
        description: "Aucune livraison en attente trouvee",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de recuperer la livraison en attente",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue est survenue",
      },
      unsavedChanges: {
        title: "Modifications non enregistrees",
        description: "Vous avez des modifications non enregistrees",
      },
      conflict: {
        title: "Conflit",
        description: "Conflit lors de la reprise",
      },
    },
    success: {
      title: "Livraison recuperee",
      description: "Etat de la reponse incognito recupere",
    },
  },
  post: {
    title: "Confirmer la reponse incognito",
    titleShort: "Confirmer",
    description:
      "Confirmer la reception d'une reponse incognito et la supprimer du serveur",
    container: {
      title: "Confirmer la livraison",
      description:
        "Effacer une reponse incognito livree apres sauvegarde locale",
    },
    threadId: {
      label: "ID du fil",
      description: "ID du fil incognito",
    },
    deliveryId: {
      label: "ID de livraison",
      description: "ID de livraison optionnel a confirmer",
    },
    response: {
      acknowledged: "Si une livraison en attente a ete effacee",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Donnees de confirmation invalides",
      },
      network: {
        title: "Erreur reseau",
        description: "Impossible de se connecter au serveur",
      },
      unauthorized: {
        title: "Non autorise",
        description: "Authentification requise pour confirmer la livraison",
      },
      forbidden: {
        title: "Interdit",
        description:
          "Vous ne pouvez confirmer que vos propres livraisons incognito",
      },
      notFound: {
        title: "Introuvable",
        description: "Aucune livraison en attente trouvee",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de confirmer la livraison",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue est survenue",
      },
      unsavedChanges: {
        title: "Modifications non enregistrees",
        description: "Vous avez des modifications non enregistrees",
      },
      conflict: {
        title: "Conflit",
        description: "Conflit lors de la confirmation",
      },
    },
    success: {
      title: "Livraison confirmee",
      description: "Reception de la reponse incognito confirmee",
    },
  },
};
