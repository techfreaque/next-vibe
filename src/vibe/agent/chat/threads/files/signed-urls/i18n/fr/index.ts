import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    files: "Fichiers",
  },
  post: {
    title: "Liens de fichiers signés",
    description:
      "Liens de courte durée vers les fichiers du chat, pour les lecteurs et téléchargements qui ne transmettent pas ta connexion.",
    container: {
      title: "Liens de fichiers signés",
      description:
        "Liens de courte durée vers les fichiers du chat, pour les lecteurs et téléchargements qui ne transmettent pas ta connexion.",
    },
    paths: {
      label: "Chemins des fichiers",
      description:
        "Chemins de stockage des fichiers du chat affichés sur la page.",
    },
    response: {
      urls: "Liens signés",
    },
    success: {
      title: "Liens prêts",
      description: "Chaque lien reste valable une heure.",
    },
    errors: {
      validation: {
        title: "Requête invalide",
        description: "Envoie entre 1 et 50 chemins de fichiers.",
      },
      network: {
        title: "Connexion perdue",
        description: "Vérifie ta connexion et réessaie.",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Recharge la page et réessaie.",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Tu ne peux pas ouvrir ces fichiers.",
      },
      notFound: {
        title: "Introuvable",
        description: "Ces fichiers n'existent plus.",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de créer les liens. Réessaie.",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Un problème est survenu. Réessaie.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistre d'abord tes modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "Recharge la page et réessaie.",
      },
    },
  },
};
