import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Annuler une modification de fichier",
    titleShort: "Annuler la modif",
    description:
      "Annule un cortex-edit ou un cortex-write : le fichier retrouve la version d'avant cette modification. Passe la revisionId renvoyée par cette modification. Si le fichier a encore changé depuis, l'appel s'arrête sur un conflit ; mets force à true pour restaurer quand même l'ancienne version et abandonner les changements suivants.",
    dynamicTitle: "{{path}} restauré",
    status: {
      loading: "Annulation...",
      done: "Annulé",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "Révision",
        description: "revisionId renvoyée par cortex-edit ou cortex-write",
      },
      force: {
        label: "Écraser les changements suivants",
        description:
          "Restaurer l'ancienne version même si le fichier a changé après cette modification",
      },
    },
    submitButton: {
      label: "Annuler",
      loadingText: "Annulation...",
    },
    response: {
      path: { content: "Chemin" },
      changed: { text: "Restauré" },
      forced: { text: "Changements suivants écrasés" },
      size: { text: "Taille" },
      updatedAt: { content: "Mis à jour" },
      newRevisionId: { content: "Révision pour revenir en arrière" },
      diff: { content: "Ce qui a changé" },
    },
    errors: {
      validation: {
        title: "Saisie invalide",
        description: "Indique une revisionId issue d'une modification",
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
        title: "Révision introuvable",
        description: "L'historique de cette modification n'est plus conservé",
      },
      revisionNotFound:
        "L'historique de cette modification n'est plus conservé. Seules les {{perFile}} dernières modifications de chaque fichier sont gardées.",
      server: { title: "Erreur serveur", description: "L'annulation a échoué" },
      unknown: { title: "Erreur", description: "Un problème est survenu" },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistre ou abandonne d'abord",
      },
      conflict: {
        title: "Fichier modifié entre-temps",
        description: "Le fichier a changé après cette modification",
      },
      changedSince:
        "{{path}} a changé après cette modification. Annuler maintenant supprime aussi ces changements. Relance avec force: true pour restaurer quand même l'ancienne version.",
      fileGone:
        "{{path}} a été supprimé ou déplacé après cette modification. Relance avec force: true pour le recréer avec l'ancien contenu.",
    },
    success: {
      title: "Annulé",
      description: "Le fichier a retrouvé sa version d'avant",
    },
    widget: {
      showAll: "Afficher tout le diff ({{count}})",
      showLess: "Réduire",
      truncated: "Diff raccourci. Le reste est dans le fichier.",
      noLineChanges: "Aucune ligne modifiée",
      revert: "Annuler cette modification",
      reverting: "Annulation...",
      reverted: "C'est annulé. Le fichier a retrouvé sa version d'avant.",
      revertedForced:
        "C'est annulé. L'ancienne version a remplacé les changements suivants.",
      alreadyReverted:
        "Rien à annuler. Le fichier est déjà dans sa version d'avant.",
      conflictTitle: "Le fichier a changé depuis",
      conflictDescription:
        "Restaurer l'ancienne version efface aussi tout ce qui a été modifié ensuite.",
      restoreAnyway: "Restaurer quand même l'ancienne version",
      confirmTitle: "Écraser les changements suivants ?",
      confirmDescription:
        "{{path}} revient à son état d'avant cette modification. Tout ce qui a changé ensuite est perdu, sauf si tu annules cette restauration.",
      confirmCancel: "Garder le fichier actuel",
      confirmProceed: "Restaurer quand même",
      undoRevert: "Annuler la restauration",
      cliHint: "Annuler : vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
