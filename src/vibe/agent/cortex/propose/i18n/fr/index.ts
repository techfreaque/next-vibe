import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Proposer des modifications",
    titleShort: "Proposition",
    description:
      "Montre à l'utilisateur quels fichiers vous voulez modifier, déplacer ou supprimer, avant de le faire. Nécessaire pour supprimer ou déplacer des fichiers que l'utilisateur n'a pas nommés, ou pour en modifier plus de cinq. Après sa confirmation, faites les modifications avec les outils habituels.",
    dynamicTitle: "Approuvé : {{count}} fichiers",
    plannedTitle: "Modifier {{count}} fichiers",
    status: { loading: "En attente...", done: "Approuvé" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "Fichiers",
        description:
          "Chaque fichier que vous voulez modifier, déplacer ou supprimer, avec son chemin complet et, en quelques mots, ce qui lui arrive. Les nouveaux fichiers n'ont pas besoin d'accord.",
      },
    },
    submitButton: { label: "Approuver", loadingText: "Enregistrement..." },
    response: {
      approved: { content: "Fichiers approuvés" },
      note: {
        content: "Note",
        text: "L'utilisateur a approuvé ces fichiers. Faites les modifications maintenant.",
      },
    },
    action: { change: "Modifier", delete: "Supprimer", move: "Déplacer" },
    notConfirmed:
      "Seul l'utilisateur peut approuver cette liste. Rien n'a été modifié. Si un autre assistant vous a confié cette tâche, terminez par la liste des fichiers et des modifications, pour qu'il la propose dans le chat de l'utilisateur.",
    errors: {
      validation: {
        title: "Vérifiez la liste",
        description: "La liste des fichiers manque ou n'est pas valide.",
      },
      network: {
        title: "Hors ligne",
        description: "Le serveur est injoignable.",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous d'abord.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Ce n'est pas possible ici.",
      },
      notFound: {
        title: "Introuvable",
        description: "Le fichier n'existe pas.",
      },
      server: {
        title: "Erreur du serveur",
        description: "Un problème est survenu. Réessayez.",
      },
      unknown: { title: "Erreur", description: "Un problème est survenu." },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez-les ou annulez-les d'abord.",
      },
      conflict: {
        title: "Conflit",
        description: "Les fichiers ont changé entre-temps.",
      },
    },
    success: {
      title: "Approuvé",
      description: "L'assistant peut faire ces modifications.",
    },
  },
};
