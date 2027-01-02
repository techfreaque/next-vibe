import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  delete: {
    title: "Supprimer",
    titleShort: "Supprimer le fichier",
    description:
      "Met un fichier ou un dossier à la corbeille, d'où il peut être récupéré. Les skills et les fichiers d'une machine connectée sont supprimés définitivement.",
    dynamicTitle: "{{path}} supprimé",
    plannedTitle: "Supprimer {{path}}",
    status: {
      loading: "Suppression...",
      done: "Supprimé",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Chemin",
        description:
          "Chemin Cortex exact. Avec cortex-preview et change=delete, vérifie d’abord un chemin, un lien Cortex ou une adresse de média.",
      },
      recursive: {
        label: "Inclure le contenu",
        description: "Supprimer aussi tout ce qu'il contient",
      },
    },
    submitButton: {
      preview: "Vérifier la suppression",
      label: "Supprimer",
      loadingText: "Suppression...",
    },
    response: {
      path: { content: "Chemin" },
      usedIn: { content: "Encore lié dans" },
      nodesDeleted: { text: "Supprimés" },
    },
    errors: {
      invalidPath:
        "Ce chemin est invalide. Utilisez {{listTool}} pour trouver le chemin exact de l’élément à supprimer.",
      recursiveRequired:
        "Supprimer un dossier implique de supprimer son contenu. Réglez recursive sur true uniquement si vous souhaitez tout supprimer dans ce dossier.",
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez le chemin",
      },
      network: { title: "Hors ligne", description: "Serveur injoignable" },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous d'abord",
      },
      rootFolder:
        "{{path}} est un dossier racine et reste en place. Supprime les fichiers et dossiers qu'il contient : {{listTool}} te les affiche.",
      readOnly:
        "{{path}} est en lecture seule et ne peut pas être supprimé. Seuls les fichiers et dossiers de tes souvenirs et documents peuvent l'être.",
      forbidden: {
        title: "Accès refusé",
        description: "Impossible de supprimer ceci",
      },
      notFoundAt:
        "Il n'y a rien à ce chemin. Listez son dossier avec cortex-list et reprenez un chemin du résultat.",
      notFoundSimilar:
        "Il n'y a rien à l'emplacement {{path}}. Chemins similaires : {{paths}}",
      notFound: { title: "Introuvable", description: "Rien à ce chemin" },
      server: {
        title: "Erreur serveur",
        description: "Quelque chose a planté",
      },
      unknown: { title: "Erreur", description: "Une erreur s'est produite" },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez ou annulez d'abord",
      },
      conflict: {
        title: "Dossier non vide",
        description:
          "Le dossier contient des éléments : utilisez Inclure le contenu",
      },
    },
    success: {
      title: "Supprimé",
      description: "Dans la corbeille",
    },
  },
};
