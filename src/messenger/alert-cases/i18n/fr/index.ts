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
      payment: "Paiements et fraude",
      provider: "Fournisseurs d'IA",
      finance: "Ventes et marge",
      system: "Application et serveurs",
      signups: "Inscriptions et abus",
      model: "Modèles d'IA",
      apiAccess: "Comptes API bloqués",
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
    note: "Note",
    normal: "d’habitude : {{value}}",
    cause: "Cause la plus probable",
    causeCounted: "Cause",
    steps: "Que faire",
    done: "Déjà fait : {{step}}",
    undo: "Pour annuler : {{how}}",
    ifNothing: "Si personne ne fait rien",
    next: "Prochain mail",
    nextOpen:
      "Seulement si la situation empire, si une nouvelle cause apparaît ou si le cas est résolu.",
    nextSolved: "Aucun. Le cas est clos.",
  },
  close: {
    title: "Clore une alerte",
    description:
      "Met fin à une alerte quand tu as tranché et qu’il ne reste rien à faire. La note reste dans l’historique et part avec le dernier mail.",
    note: "Qu’as-tu décidé ?",
    notePlaceholder: "Vérifié : une vraie personne, on garde les paiements.",
    submit: "Clore l’alerte",
    done: "Alerte close",
    gone: "Cette alerte n’existe pas ou est déjà close.",
  },
  check: {
    title: "Vérifier les alertes ouvertes",
    description:
      "Clôt les alertes réglées et envoie les mails qui n’ont pas pu partir.",
    closed: "Closes",
    waiting: "Mails en attente",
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
