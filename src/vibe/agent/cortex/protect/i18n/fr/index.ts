import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Proteger un chemin Cortex",
    titleShort: "Proteger",
    dynamicTitle: "Proteger : {{path}}",
    description:
      "Definir la protection en ecriture IA pour un fichier ou dossier Cortex. Les chemins proteges bloquent les modifications IA ou demandent une confirmation dans le chat.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Mise a jour de la protection...",
      done: "Protection mise a jour",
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
          "Aucun autorise les modifications IA. Confirmer demande une validation dans le chat. Bloquer interdit toute modification IA.",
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
      none: "Non protege",
      confirm: "Confirmer dans le chat",
      block: "Bloque pour l'IA",
    },
    submitButton: {
      label: "Enregistrer la protection",
      loadingText: "Enregistrement...",
    },
    errors: {
      aiForbidden:
        "Les outils IA ne peuvent pas modifier la protection Cortex. Seul l'utilisateur peut la changer.",
      invalidPath:
        "Seuls les fichiers et dossiers sous /memories ou /documents peuvent etre proteges.",
      validation: {
        title: "Erreur de validation",
        description: "Chemin ou mode de protection invalide",
      },
      network: {
        title: "Erreur reseau",
        description: "Erreur reseau lors de la mise a jour de la protection",
      },
      unauthorized: {
        title: "Non autorise",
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
        description: "Impossible de mettre a jour la protection",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrees",
        description: "Vous avez des modifications non enregistrees",
      },
      conflict: {
        title: "Conflit",
        description: "Conflit lors de la mise a jour de la protection",
      },
    },
    success: {
      title: "Protection mise a jour",
      description:
        "La protection en ecriture IA a ete mise a jour pour ce chemin",
    },
  },
};
