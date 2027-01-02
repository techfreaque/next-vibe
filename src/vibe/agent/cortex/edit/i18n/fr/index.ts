import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Modifier un fichier",
    titleShort: "Modifier le fichier",
    description:
      "Modifie une partie d'un fichier existant : find est le texte présent, replace celui qui prend sa place. Utilisez cortex-write pour créer ou remplacer un fichier entier.",
    dynamicTitle: "{{path}} modifié",
    plannedTitle: "Modifier {{path}}",
    status: {
      loading: "Modification...",
      done: "Modifié",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Chemin",
        description: "Fichier à modifier",
      },
      find: {
        label: "Rechercher",
        description:
          "Texte exact de ce fichier, copié tel que cortex-read l’affiche, et assez long pour ne correspondre qu’à un seul endroit. Les aperçus de fichiers dans vos instructions sont raccourcis et reliés par ·, ils ne correspondent donc jamais",
      },
      replace: {
        label: "Remplacer",
        description:
          "Le texte qui prend sa place. Vide, il supprime le passage. Pour insérer quelque chose, répétez le texte de find et ajoutez-y le nouveau",
      },
      replaceAll: {
        label: "Modifier partout",
        description:
          "Seulement si le texte doit changer partout où il figure, un nom par exemple. Sinon, un texte présent plusieurs fois est refusé et les endroits sont affichés",
      },
    },
    submitButton: {
      label: "Appliquer",
      loadingText: "Application...",
    },
    response: {
      path: { content: "Chemin" },
      size: { text: "Taille" },
      replacements: { text: "Modifications" },
      updatedAt: { content: "Mis à jour" },
      revisionId: { content: "Révision" },
      diff: { content: "Modifications" },
      pinned: { text: "Épinglé" },
      pinFits: { text: "Tient dans le prompt" },
      note: { content: "Note sur l’épinglage" },
    },
    errors: {
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez le chemin et la recherche/remplacement",
      },
      network: { title: "Hors ligne", description: "Serveur injoignable" },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous d'abord",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Impossible de modifier ceci",
      },
      notFound: {
        title: "Introuvable",
        description: "Le fichier n'existe pas",
        noSuchName:
          "Rien n'a été modifié : {{path}} n'existe pas et aucun fichier de {{roots}} ne s'appelle {{name}}.\n\nPour le créer, appelle {{writeTool}} avec ce chemin et le contenu complet. Pour trouver un fichier existant, appelle {{listTool}}.",
        existingFiles:
          "Fichiers existants dans les dossiers voisins. Pour en modifier un, copiez son chemin exact.\n{{files}}",
        findPath:
          "Rien n'a été modifié : le fichier n'existe pas.\n\nCherche-le avec {{listTool}}, puis réessaie avec le chemin complet.",
        candidates:
          "Rien n'a été modifié : {{path}} n'existe pas.\n\nFichiers du même nom ailleurs : {{candidates}}. Si tu penses à l'un d'eux, modifie-le avec son chemin complet. Pour créer {{path}}, appelle {{writeTool}} avec le contenu complet.",
      },
      findNotFoundFile:
        "Texte introuvable : « {{snippet}} » dans {{path}}. Rien n'a été modifié. Contenu actuel du fichier :\n{{text}}\nCopiez d'ici dans find le texte à modifier.",
      findNotFoundClosest:
        "Texte introuvable : « {{snippet}} » dans {{path}}. Rien n'a été modifié. Le passage le plus proche du fichier :\n{{closest}}\nCopiez d'ici dans find le texte à modifier.",
      findMany:
        "Ce texte figure {{count}} fois dans {{path}}. Rien n'a été modifié. Copiez dans find davantage de texte autour du bon endroit pour qu'il ne corresponde que là, ou envoyez replaceAll true pour tout modifier. Les endroits :\n{{places}}",
      tooLarge:
        "{{path}} est trop volumineux pour être modifié ici. Rien n’a été changé. Modifiez-le avec une commande, par exemple sed.",
      notText:
        "{{path}} n’est pas du texte UTF-8 et une modification l’abîmerait. Rien n’a été changé. Modifiez-le avec une commande.",
      findNotFound:
        'Texte introuvable : "{{snippet}}" dans {{path}}. Rien n\'a été modifié. Lisez le fichier avec cortex-read, puis réessayez avec le texte exact.',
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
        title: "Conflit",
        description: "Le fichier a changé pendant la modification",
      },
    },
    success: {
      title: "Modifié",
      description: "Modifications enregistrées",
    },
  },
};
