import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Système",

  enums: {
    level: {
      error: "Erreur",
      warn: "Avertissement",
    },
  },

  post: {
    title: "Signaler une erreur client",
    titleShort: "Journaliser l'erreur",
    description:
      "Enregistrer une erreur ou un avertissement côté client dans le journal d'erreurs",
    tags: {
      monitoring: "Surveillance",
    },
    fields: {
      level: {
        label: "Niveau",
        description: "Niveau de log : error ou warn",
      },
      message: {
        label: "Message",
        description: "Message d'erreur",
        placeholder: "Une erreur s'est produite",
      },
      metadata: {
        label: "Métadonnées",
        description: "Contexte structuré supplémentaire",
      },
    },
    response: {
      ok: {
        title: "Accepté",
      },
      notice: {
        title: "Message pour la personne",
      },
      noticeClose: {
        title: "Texte du bouton de fermeture",
      },
    },
    changedFile: {
      text: "Quelque chose sur votre réseau a modifié un fichier de cette page, et une partie ne fonctionne donc pas. Il peut s’agir d’un filtre de contenu, d’un antivirus, d’un VPN ou d’un bloqueur de publicité. Désactivez-le pour ce site ou changez de réseau, puis rechargez la page.",
      close: "Fermer",
    },
    success: {
      title: "Enregistré",
      description: "Erreur client enregistrée",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Requête invalide",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Accès refusé",
      },
      notFound: {
        title: "Introuvable",
        description: "Ressource introuvable",
      },
      network: {
        title: "Erreur réseau",
        description: "Une erreur réseau s'est produite",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible d'enregistrer le journal d'erreurs",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        titleChanges: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit de données s'est produit",
      },
    },
  },
};
