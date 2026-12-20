import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Canon narratif",
    description:
      "Consultez le canon actuel, les récits clôturés et les modifications du projet.",
  },
  post: {
    title: "Proposer la clôture d’un récit",
    description:
      "Enregistre un résumé lié à sa source et soumet les changements à validation.",
  },
  patch: {
    title: "Examiner les changements du canon",
    description:
      "Applique les changements sélectionnés ou annule un lot depuis l’historique.",
  },
  fields: {
    folder: "Dossier du projet",
    page: "Page",
    thread: "Récit d’origine",
    message: "Message source",
    detail: "Niveau de détail",
    retention: "Conservation du résumé",
    summary: "Résumé du récit",
    changes: "Changements proposés",
    decision: "Décision de validation",
    story: "Fiche du récit",
    events: "Historique du canon",
    entries: "Canon actuel",
    sources: "Récits d’origine",
  },
  ui: {
    labelWithDetail: "{{label}} · {{detail}}",
    next: "Page suivante",
    previous: "Page précédente",
    close: "Clôturer un récit",
    source: "Ouvrir le récit d’origine",
    selectSource: "Choisir un récit",
    key: "Entrée du canon",
    afterInput: "Nouveau texte du canon",
    remove: "Retirer du canon",
    add: "Ajouter un changement",
    discard: "Retirer le changement",
    save: "Enregistrer la proposition",
    apply: "Appliquer les changements sélectionnés",
    finish: "Terminer la validation",
    undo: "Annuler ces changements",
    confirmUndo: "Confirmer l’annulation",
    back: "Retour",
    pending: "En attente de validation",
    reviewed: "Examiné",
    reversal: "Annulation",
    emptyStories: "Aucun récit clôturé pour le moment.",
    emptyEntries: "Aucune entrée dans le canon.",
    emptyEvents: "Aucun changement pour le moment.",
    before: "Avant",
    after: "Après",
    none: "Aucune entrée",
    summaryDiscarded: "Résumé supprimé après validation.",
    loading: "Chargement du canon narratif…",
    selectChanges: "Sélectionnez les changements que vous souhaitez appliquer.",
    publish:
      "Les changements seront visibles par les personnes ayant accès au projet.",
    stories: "Récits clôturés",
    saved: "Canon narratif mis à jour.",
  },
  kind: {
    character: "Personnage",
    relationship: "Relation",
    world: "Univers",
    timeline: "Chronologie",
  },
  detail: {
    brief: "Bref",
    detailed: "Détaillé",
  },
  retention: {
    keep: "Conserver le résumé",
    reviewOnly: "Supprimer le résumé après validation",
  },
  errors: {
    missing: "Projet ou fiche introuvable.",
    source:
      "Choisissez l’un de vos récits du projet contenant une réponse écrite.",
    denied: "Seuls les responsables du projet peuvent modifier le canon.",
    invalid: "Vérifiez la longueur du résumé, les noms et la sélection.",
    conflict: "Le canon ou la validation a changé. Rouvrez la fiche.",
    failed: "Impossible d’enregistrer ou de charger le canon narratif.",
  },
};
