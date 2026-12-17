import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Messages",
  },
  threadVote: {
    cast: "Voter sur la discussion",
    read: "Consulter les votes de la discussion",
    up: "Voter pour la discussion",
    down: "Voter contre la discussion",
    score: "Votes sur la discussion",
    combinedScore: "Votes sur la discussion + votes sur les messages",
    signIn: "Connectez-vous pour voter sur les discussions",
    notFound: "Discussion introuvable",
  },
  post: {
    threadId: {
      label: "ID du fil",
    },
    vote: {
      label: "Vote",
      description: "Votre vote : pour, contre, ou retrait",
      options: {
        upvote: "Vote positif",
        downvote: "Vote négatif",
        remove: "Retirer le vote",
      },
    },
    response: {
      upvotes: {
        content: "Votes positifs",
      },
      downvotes: {
        content: "Votes négatifs",
      },
      userVote: {
        content: "Votre vote",
      },
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Données de vote invalides",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de se connecter au serveur",
      },
      unauthorized: {
        title: "Non autorisé",
      },
      forbidden: {
        title: "Accès refusé",
        incognitoNotAllowed:
          "Les fils incognito ne sont pas accessibles sur le serveur",
      },
      notFound: {
        title: "Introuvable",
      },
      server: {
        title: "Erreur serveur",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
      conflict: {
        title: "Conflit",
        description: "Conflit de vote",
      },
    },
    success: {
      title: "Vote enregistré",
      description: "Votre vote a bien été enregistré",
    },
  },
};
