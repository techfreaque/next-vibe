import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title:
      "Utiliser un fichier de la mémoire comme règle dans chaque discussion",
    titleShort: "Épingler",
    dynamicTitle: "Utiliser {{path}} comme règle dans chaque discussion",
    unpinTitle: "Cesser d’utiliser {{path}} comme règle dans chaque discussion",
    description:
      "Charge un fichier de mémoire comme règle dans chaque conversation, ou arrête de le faire. Aucune ligne d’en-tête à écrire dans le fichier.",
    tags: { cortex: "Cortex" },
    status: { loading: "Enregistrement...", done: "Enregistré" },
    fields: {
      path: {
        label: "Fichier",
        description: "Fichier dans /memories",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "Charger dans chaque conversation",
        description:
          "Activé : le fichier sert de règle dans chaque conversation. Désactivé : il reste enregistré, mais n’est plus une règle.",
      },
    },
    response: {
      path: { content: "Fichier" },
      pinned: { text: "Épinglé" },
      pinFits: { text: "Tient dans le prompt" },
      note: { content: "Note sur l’épinglage" },
    },
    submitButton: {
      label: "Enregistrer",
      loadingText: "Enregistrement...",
    },
    errors: {
      invalidPath: "Seuls les fichiers dans /memories peuvent être épinglés.",
      validation: {
        title: "Fichier non valide",
        description: "Ce chemin ne peut pas être épinglé",
      },
      network: {
        title: "Pas de connexion",
        description:
          "La modification n’a pas été enregistrée. Vérifie ta connexion.",
      },
      unauthorized: {
        title: "Connecte-toi d’abord",
        description: "Connecte-toi pour modifier tes règles",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu ne peux pas modifier ce fichier",
      },
      notFound: {
        title: "Fichier introuvable",
        description: "Aucun fichier à cet emplacement",
      },
      server: {
        title: "Non enregistré",
        description: "Le serveur n’a pas pu enregistrer la modification",
      },
      unknown: {
        title: "Non enregistré",
        description: "Une erreur inattendue s’est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistre ou annule d’abord tes modifications",
      },
      conflict: {
        title: "Conflit",
        description: "Le fichier a changé au même moment. Réessaie.",
      },
    },
    success: {
      title: "Enregistré",
      description: "La modification s’applique dès le prochain message",
    },
  },
};
