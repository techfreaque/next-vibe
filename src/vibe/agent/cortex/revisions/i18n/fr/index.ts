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
      write: "Écriture",
      revert: "Annulation",
      restore: "Restauration",
      create: "Création",
      delete: "Suppression",
      move: "Déplacement",
      protect: "Protection",
      pin: "Épingler",
      unpin: "Désépingler",
    },
  },
  fields: {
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
      "Liste les versions enregistrées d'un fichier Cortex, de la plus récente à la plus ancienne. Chaque entrée est un changement : quand il a eu lieu, qui l'a fait (IA ou utilisateur), avec quel outil (edit, write, revert, restore), combien de lignes ajoutées et supprimées, et s'il correspond au fichier actuel. cortex-revision affiche une version et son diff avec le fichier actuel, cortex-restore la remet en place. Les 20 derniers changements par fichier sont conservés.",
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
  widget: {
    versionTitle: "Version du {{date}}",
    emptyTitle: "Aucune version enregistrée",
    emptyMessage:
      "Chaque modification de ce fichier apparaît ici. Les {{perFile}} dernières par fichier sont conservées.",
    fileGone: "Ce fichier n'existe plus. Restaurer une version le recrée.",
    current: "Actuelle",
    byAi: "Modifié par l'IA",
    byUser: "Modifié par toi",
    byBackground: "Modifié par une tâche en arrière-plan",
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
  },
};
