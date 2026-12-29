import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "IA",
      user: "Utilisateur",
      background: "Tâche en arrière-plan",
      sync: "Synchronisation",
    },
    operation: {
      edit: "Modification",
      write: "Modification",
      revert: "Annulation",
      restore: "Restauration",
      create: "Création",
      delete: "Suppression",
      move: "Déplacement",
      protect: "Protection",
      pin: "Devenu une règle",
      unpin: "N’est plus une règle",
    },
  },
  fields: {
    onlyChange: {
      label: "Une seule modification",
      description:
        "Le changeId à afficher. Laissez vide pour les dernières modifications",
    },
    changeId: {
      label: "Modification",
      description:
        "À laisser vide pour annuler la dernière modification de cette discussion. Pour les autres, le changeId fourni par cortex-changes",
    },
    limit: {
      label: "Nombre",
      description: "Nombre d'entrées à afficher, les plus récentes d'abord",
    },
    everything: {
      label: "Tout",
      description: "Supprimer définitivement tout le contenu de la corbeille",
    },
    path: {
      label: "Fichier",
      description:
        "Chemin du fichier Cortex, par ex. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Version",
      description: "revisionId d'une entrée de cortex-history",
    },
    beforeChange: {
      label: "Version d'avant ce changement",
      description:
        "Restaure le contenu juste avant ce changement plutôt que juste après",
    },
  },
  response: {
    title: { content: "Nom" },
    changeId: { content: "Modification" },
    chatTitle: { content: "Discussion" },
    taskName: { content: "Tâche" },
    fileCount: { content: "Fichiers" },
    previousPath: { content: "Avant" },
    reason: { content: "Raison" },
    undoId: { content: "Annuler cette annulation" },
    deletedAt: { content: "Supprimé" },
    deletedTotal: { text: "Dans la corbeille" },
    erased: { text: "Supprimés définitivement" },
    path: { content: "Fichier" },
    fileExists: { text: "Le fichier existe" },
    total: { text: "Versions" },
    revisions: { content: "Versions" },
    revisionId: { content: "Version" },
    createdAt: { content: "Modifié le" },
    source: { content: "Modifié par" },
    operation: { content: "Outil" },
    added: { content: "Lignes ajoutées" },
    removed: { content: "Lignes supprimées" },
    firstChange: { content: "Premiers mots modifiés" },
    size: { content: "Taille" },
    isCurrent: { text: "Version actuelle" },
    content: { content: "Contenu de cette version" },
    changeDiff: { content: "Ce que ce changement a fait" },
    currentDiff: { content: "Ce que la restauration changerait" },
    changed: { text: "Restauré" },
    newRevisionId: { content: "Version pour annuler" },
    updatedAt: { content: "Mis à jour" },
  },
  errors: {
    changeNotFound:
      "Cette modification n'est plus enregistrée. cortex-changes indique ce qui peut être annulé.",
    notInTrash: "Ce fichier n'est pas dans la corbeille.",
    chooseTrash:
      "Indiquez le revisionId d'un fichier supprimé, ou everything true pour vider la corbeille.",
    validation: {
      title: "Saisie invalide",
      description:
        "Indique un chemin de fichier Cortex ou un revisionId de cortex-history",
    },
    network: { title: "Hors ligne", description: "Serveur injoignable" },
    unauthorized: {
      title: "Non connecté",
      description: "Connecte-toi d'abord",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Tu ne peux pas modifier ce fichier",
    },
    notFound: {
      title: "Version introuvable",
      description: "Cette version n'est plus conservée",
    },
    revisionNotFound:
      "Cette version n'est plus conservée. Seuls les {{perFile}} derniers changements par fichier sont gardés. Appelle cortex-history pour voir ce qui reste.",
    server: {
      title: "Erreur serveur",
      description: "Impossible de charger l'historique",
    },
    unknown: { title: "Erreur", description: "Un problème est survenu" },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistre ou annule d'abord",
    },
    conflict: {
      title: "Conflit",
      description: "Le fichier a changé pendant la restauration. Réessaie.",
    },
  },
  list: {
    title: "Historique du fichier",
    titleShort: "Historique",
    description:
      "Liste les versions enregistrées d'un fichier Cortex, de la plus récente à la plus ancienne. Chaque entrée est un changement : quand il a eu lieu, qui l'a fait (IA ou utilisateur), avec quel outil (edit, write, revert, restore), combien de lignes ajoutées et supprimées, et s'il correspond au fichier actuel. cortex-revision affiche une version et son diff avec le fichier actuel, cortex-restore la remet en place. Les 100 derniers changements par fichier sont conservés.",
    dynamicTitle: "Historique de {{path}}",
    status: {
      loading: "Chargement de l'historique...",
      done: "Historique",
    },
    submitButton: {
      label: "Voir l'historique",
      loadingText: "Chargement...",
    },
    success: {
      title: "Historique chargé",
      description: "Versions enregistrées du fichier",
    },
  },
  view: {
    title: "Version du fichier",
    titleShort: "Version",
    description:
      "Affiche une version enregistrée d'un fichier Cortex : son contenu complet, ce que ce changement a fait (diff avant et après) et ce qui la sépare du fichier actuel (currentDiff correspond exactement à ce que cortex-restore appliquerait). Le revisionId vient de cortex-history.",
    dynamicTitle: "Version de {{path}}",
    status: {
      loading: "Chargement de la version...",
      done: "Version",
    },
    submitButton: {
      label: "Voir la version",
      loadingText: "Chargement...",
    },
    success: {
      title: "Version chargée",
      description: "Version enregistrée avec ses diffs",
    },
  },
  restore: {
    title: "Restaurer une version",
    titleShort: "Restaurer",
    description:
      "Remet en place une version enregistrée d'un fichier Cortex : le contenu juste après ce changement devient le contenu actuel. Avec beforeChange à true, c'est le contenu juste avant ce changement qui revient, ce qui annule ce changement et tout ce qui a suivi. Un fichier supprimé est recréé. La restauration est enregistrée comme nouvelle version, donc réversible : rappelle l'outil avec le newRevisionId renvoyé et beforeChange à true. Le revisionId vient de cortex-history.",
    dynamicTitle: "{{path}} restauré",
    status: {
      loading: "Restauration...",
      done: "Restauré",
    },
    submitButton: {
      label: "Restaurer",
      loadingText: "Restauration...",
    },
    success: {
      title: "Version restaurée",
      description: "Le fichier a retrouvé le contenu choisi",
    },
  },
  changes: {
    title: "Modifications récentes",
    titleShort: "Modifications",
    description:
      "Affiche ce qui a changé récemment dans les fichiers de l'utilisateur, du plus récent au plus ancien, une entrée par demande : tout ce que l'assistant a fait pour un message, avec la discussion et le sort de chaque fichier (créé, modifié, déplacé, supprimé). Pour annuler une demande entière, passez son changeId à cortex-undo. Pour les versions d'un seul fichier, utilisez cortex-history.",
    status: {
      loading: "Chargement des modifications...",
      done: "Modifications",
    },
    submitButton: {
      label: "Afficher les modifications",
      loadingText: "Chargement...",
    },
    success: {
      title: "Modifications chargées",
      description: "Ce qui a changé récemment",
    },
  },
  undo: {
    title: "Annuler une demande",
    titleShort: "Annuler",
    description:
      "Annule tout ce qu'une demande a changé dans les fichiers de l'utilisateur : les fichiers modifiés retrouvent leur texte, les fichiers supprimés reviennent, les fichiers déplacés reprennent leur place, les nouveaux vont à la corbeille. Un fichier modifié depuis reste tel quel et est cité avec la raison. La protection ne change pas. L'undoId renvoyé permet d'annuler l'annulation. Sans changeId, c'est la dernière modification de cette discussion ; pour les autres, le changeId vient de cortex-changes.",
    status: { loading: "Annulation...", done: "Annulé" },
    submitButton: { label: "Annuler la demande", loadingText: "Annulation..." },
    success: { title: "Annulé", description: "Les fichiers sont comme avant" },
    changedSince:
      "Le fichier a été modifié depuis, il reste donc tel quel. cortex-history permet de rétablir une version précise.",
  },
  trash: {
    title: "Corbeille",
    titleShort: "Corbeille",
    description:
      "Affiche les fichiers supprimés de l'utilisateur, du plus récent au plus ancien. Leur texte reste ici tant que l'utilisateur ne les supprime pas définitivement. Pour en récupérer un, appelez cortex-restore avec son revisionId et beforeChange true.",
    status: { loading: "Chargement de la corbeille...", done: "Corbeille" },
    submitButton: {
      label: "Afficher la corbeille",
      loadingText: "Chargement...",
    },
    success: { title: "Corbeille chargée", description: "Fichiers supprimés" },
  },
  trashDelete: {
    title: "Supprimer définitivement",
    titleShort: "Supprimer définitivement",
    description:
      "Supprime définitivement un fichier de la corbeille, ou tout son contenu, avec toutes les versions enregistrées. C'est irréversible.",
    status: { loading: "Suppression...", done: "Supprimé définitivement" },
    submitButton: {
      label: "Supprimer définitivement",
      loadingText: "Suppression...",
    },
    success: {
      title: "Supprimé définitivement",
      description: "Les fichiers et leurs versions n'existent plus",
    },
  },
  widget: {
    askedUndo: "Ces fichiers redeviennent comme avant.",
    noChangesTitle: "Aucune modification pour l'instant",
    noChangesMessage:
      "Dès que vous ou l'assistant modifiez un fichier, cela apparaît ici.",
    oneChange: "Modifié hors discussion",
    moreFiles: "et {{count}} de plus",
    undoChange: "Annuler ces modifications",
    undoFiles: "Annuler dans les {{count}} fichiers",
    undoUndo: "Rétablir les modifications",
    undoneFiles: "De nouveau comme avant",
    nothingToUndo: "Rien à annuler. Les fichiers sont déjà comme avant.",
    leftFiles: "Laissés tels quels",
    confirmUndoTitle: "Annuler tout ce que cette demande a changé ?",
    confirmUndoDescription:
      "Tous les fichiers concernés redeviennent comme avant. Ceux qui ont changé depuis restent tels quels. Vous pourrez aussi revenir sur cette annulation.",
    cancel: "Retour",
    deleteForGood: "Supprimer définitivement",
    emptyTrash: "Vider la corbeille",
    confirmEraseTitle: "Supprimer ce fichier définitivement ?",
    confirmEraseDescription:
      "{{path}} et toutes ses versions disparaîtront. Aucun retour possible.",
    confirmEmptyTitle: "Vider la corbeille ?",
    confirmEmptyDescription:
      "Tous les fichiers supprimés et leurs versions disparaîtront. Aucun retour possible.",
    trashEmptyTitle: "La corbeille est vide",
    trashEmptyMessage:
      "Les fichiers supprimés restent ici jusqu'à ce que vous les supprimiez définitivement.",
    versionTitle: "Version du {{date}}",
    emptyTitle: "Aucune version enregistrée",
    emptyMessage:
      "Chaque modification de ce fichier apparaît ici. Les {{perFile}} dernières par fichier sont conservées.",
    fileGone: "Ce fichier n'existe plus. Restaurer une version le recrée.",
    current: "Actuelle",
    renamed: "Changement de nom",
    byAi: "Modifié par l'IA",
    byUser: "Modifié par vous",
    byBackground: "Modifié par votre IA de sa propre initiative",
    earlierChanges: "Modifications antérieures de ce fichier : {{count}}",
    bySync: "Synchronisé depuis un autre appareil",
    view: "Voir",
    restore: "Restaurer",
    restoreBefore: "Restaurer la version d'avant ce changement",
    restoring: "Restauration...",
    restored: "Restauré. L'ancien contenu est gardé comme nouvelle version.",
    alreadyCurrent:
      "Rien à restaurer. Le fichier a déjà exactement ce contenu.",
    undo: "Annuler la restauration",
    undone: "Restauration annulée.",
    sameAsCurrent: "Cette version est identique au fichier actuel.",
    showContent: "Afficher le contenu",
    hideContent: "Masquer le contenu",
    emptyContent: "Fichier vide",
    confirmTitle: "Restaurer cette version ?",
    confirmDescription:
      "{{path}} reprend le contenu du {{date}}. Le contenu actuel est gardé comme version, tu peux donc revenir en arrière.",
    confirmBeforeTitle: "Restaurer la version d'avant ce changement ?",
    confirmBeforeDescription:
      "{{path}} revient à son état juste avant le changement du {{date}}. Le contenu actuel est gardé comme version, tu peux donc revenir en arrière.",
    confirmCancel: "Garder le fichier actuel",
    confirmProceed: "Restaurer",
    failedTitle: "{{name}} : le chargement a échoué",
    failedText: "Vos fichiers ne sont pas concernés.",
    retry: "Réessayer",
  },
};
