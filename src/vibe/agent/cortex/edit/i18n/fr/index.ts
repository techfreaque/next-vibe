import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Modifier un fichier",
    titleShort: "Modifier le fichier",
    description:
      "Modifiez une partie d'un fichier existant. Indiquez toujours path. Pour remplacer un texte, fournissez find et replace ensemble. Pour remplacer des lignes, fournissez startLine, endLine et newContent. Utilisez cortex-write pour créer ou remplacer un fichier entier.",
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
          "Texte exact de ce fichier, copié tel que cortex-read l’affiche. Les aperçus de fichiers dans vos instructions sont raccourcis et reliés par ·, ils ne correspondent donc jamais. Chaque occurrence est remplacée (pas besoin de replace_all)",
      },
      replace: {
        label: "Remplacer",
        description: "Texte de remplacement",
      },
      startLine: {
        label: "De la ligne",
        description:
          "Première ligne à remplacer. Envoyez toujours endLine avec elle ; le même numéro remplace une seule ligne.",
      },
      endLine: {
        label: "À la ligne",
        description:
          "Dernière ligne à remplacer, incluse. Obligatoire avec startLine ; le même numéro que startLine remplace une ligne.",
      },
      newContent: {
        label: "Nouveau contenu",
        description:
          "Texte qui remplacera les lignes choisies. Fournissez startLine et endLine avec newContent. Pour remplacer le fichier entier, utilisez cortex-write.",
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
          "Aucun fichier nommé {{name}} dans {{roots}}. Pour le créer, appelle {{writeTool}} avec le chemin {{path}}. Pour trouver un fichier existant, appelle {{listTool}}.",
        existingFiles:
          "Les fichiers ci-dessous existent déjà dans ce dossier. Pour modifier l’un d’eux, copie son chemin exact.\n{{files}}",
        findPath:
          "Fichier introuvable. Cherche-le avec {{listTool}}, puis réessaie avec le chemin complet.",
        candidates:
          "Aucun fichier à {{path}}. Fichiers nommés {{name}} : {{candidates}}. Modifie à nouveau avec le chemin complet du fichier voulu.",
      },
      findNotFoundClosest:
        "Texte introuvable : « {{snippet}} » dans {{path}}. Lignes les plus proches du fichier :\n{{closest}}\nRéessaie avec le texte exact de ces lignes, ou remplace-les avec startLine {{startLine}} et endLine {{endLine}}.",
      findNotFound:
        'Texte introuvable : "{{snippet}}" dans {{path}}. Lisez le fichier avec cortex-read, puis réessayez avec le texte exact.',
      lineRangeOutOfBounds:
        "La plage de lignes {{startLine}}-{{endLine}} est hors limites. Le fichier compte {{lineCount}} lignes.",
      missingEditStrategy:
        "Fournissez soit find + replace, soit startLine + endLine + newContent. Reçu : {{provided}}. Pour remplacer le fichier entier, utilisez {{writeTool}}.",
      noParamsProvided: "rien",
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
