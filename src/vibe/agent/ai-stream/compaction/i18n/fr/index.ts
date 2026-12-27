import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Raccourcir la discussion",
  description: "Choisissez quoi faire avant de résumer les anciens messages.",
  fields: {
    threadId: "Identifiant de la discussion",
    id: "Identifiant de l’avis",
    save: "Enregistrer l’état du travail avant de raccourcir",
    sent: "Choix envoyé",
  },
  notice: {
    title: "Cette discussion va être raccourcie",
    body: "Les anciens messages seront remplacés par un résumé. Vous pouvez d’abord enregistrer l’état du travail dans Cortex.",
    threshold: "Seuil de raccourcissement : {{tokens}} jetons",
    change: "Modifier le seuil",
    save: "Enregistrer l’état d’abord",
    shorten: "Raccourcir maintenant",
    saveFailed:
      "Impossible d’enregistrer l’état du travail dans Cortex. La discussion est restée intacte.",
    chooseFailed: "Votre choix n’a pas pu être envoyé. Réessayez.",
  },
  tags: {
    chat: "Discussion",
  },
};
