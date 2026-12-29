import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Trancher sur une info venue d'ailleurs",
    titleShort: "Info venue d'ailleurs",
    description:
      "Reprends dans tes notes ce que disait un mail, une page ou une réponse, ou retire-le.",
    tags: { cortex: "Cortex" },
    status: { loading: "Enregistrement...", done: "Enregistré" },
    fields: {
      id: { label: "Ligne" },
      choice: { label: "Que faire" },
    },
    choices: { fact: "C'est exact", deleted: "Retirer", open: "Annuler" },
    buttons: {
      keep: "Toujours vrai",
      outdated: "Ce n'est plus vrai, retirer",
      adopt: "Ajouter à mes notes",
      discard: "Écarter",
    },
    response: { state: { content: "Décision" } },
    states: { fact: "C'est dans vos notes", deleted: "Retiré" },
    gone: "Cette ligne n'existe plus.",
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Ton choix n'a pas pu être enregistré.",
      },
      network: {
        title: "Erreur réseau",
        description: "Ton choix n'a pas pu être enregistré.",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Ton choix n'a pas pu être enregistré.",
      },
      forbidden: {
        title: "Interdit",
        description: "Ton choix n'a pas pu être enregistré.",
      },
      notFound: {
        title: "Introuvable",
        description: "Ton choix n'a pas pu être enregistré.",
      },
      server: {
        title: "Erreur serveur",
        description: "Ton choix n'a pas pu être enregistré.",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Ton choix n'a pas pu être enregistré.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Ton choix n'a pas pu être enregistré.",
      },
      conflict: {
        title: "Conflit",
        description: "Ton choix n'a pas pu être enregistré.",
      },
    },
    success: {
      title: "Enregistré",
      description:
        "Reprends dans tes notes ce que disait un mail, une page ou une réponse, ou retire-le.",
    },
  },
};
