import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vérifier un nom public",
  titleShort: "Nom public",
  description:
    "Vérifiez si un nom public est libre. S’il est pris, vous recevez des noms libres qui s’en approchent.",
  tag: "compte",
  fields: {
    name: {
      label: "Nom public",
      description: "Le nom que les autres verront.",
      placeholder: "ex. alex_builds",
    },
    taken: "Déjà pris",
    suggestions: "Noms libres",
  },
  notice: {
    taken:
      "Ce nom est déjà pris. Choisissez-en un libre ou saisissez-en un autre.",
    takenNumbered:
      "Ce nom est déjà pris. Choisissez-en un libre, sinon nous ajoutons un numéro au vôtre.",
    takenOnSave: "Ce nom public est déjà pris. Choisissez-en un autre.",
  },
  errors: {
    validation: {
      title: "Erreur de validation",
      description: "Paramètres de requête invalides",
    },
    unauthorized: {
      title: "Non autorisé",
      description: "Authentification requise",
    },
    server: {
      title: "Erreur serveur",
      description: "Une erreur interne du serveur s'est produite",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inconnue s'est produite",
    },
    network: {
      title: "Erreur réseau",
      description: "Une erreur réseau s'est produite",
    },
    forbidden: {
      title: "Accès interdit",
      description: "Accès refusé",
    },
    notFound: {
      title: "Introuvable",
      description: "Ressource introuvable",
    },
    conflict: {
      title: "Conflit",
      description: "Un conflit de données s'est produit",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Les modifications n'ont pas été enregistrées",
    },
  },
  success: {
    title: "Vérifié",
    description: "Le nom a été vérifié",
  },
};
