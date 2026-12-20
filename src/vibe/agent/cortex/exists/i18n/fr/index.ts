/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Vérifier les fichiers Cortex",
    description:
      "Vérifiez quels fichiers vous pouvez ouvrir à partir de ces chemins dans Cortex.",
    paths: "Chemins des fichiers",
    submit: "Vérifier les fichiers",
    available: "Disponible",
    unavailable: "Fichier indisponible",
    success: {
      title: "Vérification terminée",
      description: "Cortex a vérifié chaque chemin.",
    },
    errors: {
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez le chemin",
      },
      network: {
        title: "Hors ligne",
        description: "Serveur injoignable",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous d'abord",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous ne pouvez pas lire ceci",
      },
      notFound: {
        title: "Introuvable",
        description: "Rien à ce chemin",
      },
      server: {
        title: "Erreur serveur",
        description: "Quelque chose a planté",
      },
      unknown: {
        title: "Erreur",
        description: "Une erreur s'est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez ou annulez d'abord",
      },
      conflict: {
        title: "Conflit",
        description: "Versions différentes",
      },
    },
  },
};
