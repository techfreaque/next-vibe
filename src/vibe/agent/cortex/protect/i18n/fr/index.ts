import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Protéger un chemin Cortex",
    titleShort: "Protéger",
    dynamicTitle: "Protéger : {{path}}",
    description:
      "Définir la protection en écriture IA pour un fichier ou dossier Cortex. Les chemins protégés bloquent les modifications IA ou demandent une confirmation dans le chat.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Mise à jour de la protection...",
      done: "Protection mise à jour",
    },
    fields: {
      path: {
        label: "Chemin",
        description:
          "Chemin de fichier ou dossier Cortex (sous /memories ou /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Mode de protection",
        description:
          "Choisissez « Non protégé » pour autoriser les modifications par l’IA, « Confirmer » pour les valider dans le chat ou « Verrouillé » pour les empêcher.",
      },
    },
    response: {
      path: {
        content: "Chemin",
      },
      protectionMode: {
        text: "Protection",
      },
    },
    modes: {
      none: "Non protégé",
      confirm: "Confirmer",
      block: "Verrouillé",
    },
    submitButton: {
      label: "Enregistrer la protection",
      loadingText: "Enregistrement...",
    },
    errors: {
      invalidPath:
        "Seuls les fichiers et dossiers sous /memories ou /documents peuvent être protégés.",
      validation: {
        title: "Erreur de validation",
        description: "Chemin ou mode de protection invalide",
      },
      network: {
        title: "Erreur réseau",
        description: "Erreur réseau lors de la mise à jour de la protection",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Connectez-vous pour modifier la protection Cortex",
      },
      forbidden: {
        title: "Interdit",
        description: "Vous ne pouvez pas modifier la protection sur ce chemin",
      },
      notFound: {
        title: "Introuvable",
        description: "Chemin introuvable",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de mettre à jour la protection",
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
        description: "Conflit lors de la mise à jour de la protection",
      },
    },
    success: {
      title: "Protection mise à jour",
      description:
        "La protection en écriture IA a été mise à jour pour ce chemin",
    },
  },
};
