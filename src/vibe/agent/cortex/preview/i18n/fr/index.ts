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
      path: {
        label: "Chemin",
        description:
          "Pour vérifier la suppression, saisis un chemin ou un lien Cortex, ou l’adresse du fichier enregistré.",
      },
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
      eligibility: { content: "Possibilité de suppression" },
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
    eligibility: {
      eligible: "Peut être déplacé dans la corbeille.",
      confirmationRequired: "Tu dois confirmer la suppression.",
      confirmationUnavailable:
        "La suppression exige une confirmation. Cet appel ne peut pas la demander.",
      blocked: "La protection bloque la suppression pour cet appel.",
      needsProposal: "L’assistant doit d’abord proposer cette suppression.",
    },
    protection: {
      confirm:
        "Les assistants ont besoin de ton accord pour supprimer {{path}}.",
      block: "Les assistants ne peuvent pas supprimer {{path}}.",
    },
    problems: {
      invalidPath:
        "Saisis un chemin Cortex valide ou une référence à une copie enregistrée.",
      root: "Ce dossier racine reste en place. Tu peux supprimer les éléments qu’il contient.",
      readOnly: "Cet emplacement est en lecture seule.",
      alreadyDeleted:
        "Cet élément est déjà dans la corbeille ou a été effacé définitivement.",
      ambiguousMedia:
        "Plusieurs fichiers Cortex pointent vers ce média. Indique le chemin exact de la copie à supprimer.",
      mount:
        "Vérifie cet élément là où il est stocké. Cet aperçu couvre les documents et les mémoires Cortex.",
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
