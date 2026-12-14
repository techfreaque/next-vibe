import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    realtime: "Temps réel",
  },
  wsTicket: {
    post: {
      title: "Ticket WebSocket",
      titleShort: "Ticket WS",
      description:
        "Délivre un ticket à usage unique, valable 60 secondes, qui permet à ce navigateur d'ouvrir sa connexion temps réel quand sa requête n'envoie aucun cookie.",
      reason: {
        label: "Motif",
        description: "Pourquoi la page demande un ticket",
      },
      ticket: {
        label: "Ticket",
        description: "Jeton à usage unique pour l'URL du socket",
      },
      expiresInSeconds: {
        label: "Valable (secondes)",
        description: "Secondes avant l'expiration du ticket",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "La requête est invalide",
        },
        unauthorized: {
          title: "Non autorisé",
          description: "Authentification requise",
        },
        internal: {
          title: "Erreur de ticket",
          description: "Le ticket n'a pas pu être délivré",
        },
        forbidden: {
          title: "Interdit",
          description: "Vous ne pouvez pas demander de ticket",
        },
        notFound: {
          title: "Introuvable",
          description: "Introuvable",
        },
        network: {
          title: "Erreur réseau",
          description: "Le point d'accès des tickets est injoignable",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        unsaved: {
          title: "Modifications non enregistrées",
          description: "Des modifications ne sont pas enregistrées",
        },
        conflict: {
          title: "Conflit",
          description: "Conflit détecté",
        },
      },
      success: {
        title: "Ticket délivré",
        description: "Le ticket du socket est prêt pour une connexion",
      },
    },
  },
};
