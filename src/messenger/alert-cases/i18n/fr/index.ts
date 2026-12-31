import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Alertes",
  description:
    "Ce qui ne va pas en ce moment, pourquoi, et quoi faire. Les cas résolus restent ici avec leur historique.",
  empty: "Aucune alerte",
  fields: {
    state: "État",
    kind: "Sujet",
    id: "ID du cas",
    limit: "Nombre",
  },
  enums: {
    kind: {
      freePool: "Crédits gratuits",
    },
    state: {
      open: "En cours",
      solved: "Résolu",
    },
    event: {
      opened: "Début",
      worse: "Aggravation",
      newCause: "Nouvelle cause",
      solved: "Résolu",
    },
  },
  mail: {
    normal: "d’habitude : {{value}}",
    cause: "Cause la plus probable",
    steps: "Que faire",
    done: "Déjà fait : {{step}}",
    undo: "Pour annuler : {{how}}",
    ifNothing: "Si personne ne fait rien",
    next: "Prochain mail",
    nextOpen:
      "Seulement si la situation empire, si une nouvelle cause apparaît ou si le cas est résolu.",
    nextSolved: "Aucun. Le cas est clos.",
  },
  widget: {
    history: "Historique",
    details: "Détails",
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Un des filtres a une valeur qui n’existe pas.",
    },
    network: {
      title: "Pas de connexion",
      description: "Impossible de charger les alertes. Réessayez.",
    },
    access: {
      title: "Accès refusé",
      description: "Seuls les administrateurs voient les alertes.",
    },
    server: {
      title: "Alertes non chargées",
      description: "Réessayez dans un instant.",
    },
  },
};
