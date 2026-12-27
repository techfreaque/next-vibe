import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Voir une modification avant de l'appliquer",
    titleShort: "Aperçu",
    description:
      "Montre ce qu'une modification, une réécriture, une suppression ou un déplacement changerait dans un fichier Cortex. Ne change rien.",
    tags: { cortex: "Cortex" },
    status: { loading: "Chargement de l'aperçu...", done: "Aperçu prêt" },
    fields: {
      change: { label: "Modification" },
      path: { label: "Chemin" },
      to: { label: "Nouveau chemin" },
      find: { label: "Texte à remplacer" },
      replace: { label: "Nouveau texte" },
      replaceAll: { label: "Modifier partout" },
      content: { label: "Nouveau texte du fichier" },
      recursive: { label: "Inclure le contenu du dossier" },
      instanceId: { label: "Instance" },
      threadId: { label: "Discussion" },
    },
    response: {
      path: { content: "Chemin" },
      files: { content: "Fichiers" },
      fileCount: { content: "Nombre de fichiers" },
      isNew: { content: "Nouveau fichier" },
      diff: { content: "Changements" },
      instance: { content: "Instance" },
      problem: { content: "Pourquoi rien ne changerait" },
    },
    modes: {
      edit: "Modifier",
      write: "Écrire",
      delete: "Supprimer",
      move: "Déplacer",
    },
    submit: "Afficher l'aperçu",
    widget: {
      onInstance: "Sur {{instance}}",
      newFile: "Nouveau fichier",
      unchanged: "Le texte reste tel quel.",
      deleteCount: "Fichiers qui seront supprimés : {{count}}",
      moveCount: "Fichiers qui seront déplacés : {{count}}",
      showAll: "Tout afficher ({{count}})",
      showLess: "Afficher moins",
      more: "{{count}} autres ne figurent pas ici.",
      adjust: "Ajuster",
      hide: "Masquer les champs",
      failed:
        "Impossible de charger l'aperçu. Les champs ci-dessous montrent ce qui a été demandé.",
    },
    problems: {
      unreachable:
        "Le fichier se trouve sur {{instance}}, et cette instance n'a pas transmis son contenu. La modification n'est pas visible ici. Si vous approuvez, elle sera tout de même faite là-bas.",
      missing: "Ce fichier n'existe pas. Si vous approuvez, rien ne change.",
      noMatch:
        "Le texte à remplacer ne figure pas dans le fichier. Si vous approuvez, rien ne change.",
      notUnique:
        "Le texte à remplacer figure plusieurs fois dans le fichier. Si vous approuvez, rien ne change.",
      needsRecursive:
        "C'est un dossier, et son contenu n'est pas inclus. Si vous approuvez, rien n'est supprimé.",
      targetTaken:
        "Le nouvel emplacement est déjà pris. Si vous approuvez, rien n'est déplacé.",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Impossible de charger l'aperçu.",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de charger l'aperçu.",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Impossible de charger l'aperçu.",
      },
      forbidden: {
        title: "Interdit",
        description: "Impossible de charger l'aperçu.",
      },
      notFound: {
        title: "Introuvable",
        description: "Impossible de charger l'aperçu.",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de charger l'aperçu.",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Impossible de charger l'aperçu.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Impossible de charger l'aperçu.",
      },
      conflict: {
        title: "Conflit",
        description: "Impossible de charger l'aperçu.",
      },
    },
    success: { title: "Aperçu prêt", description: "Rien n'a été modifié" },
  },
};
