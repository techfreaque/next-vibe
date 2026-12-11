import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Produits",
  tags: {
    products: "produits",
    admin: "admin",
  },
  post: {
    title: "Reporter les offres et packs dans le catalogue",
    titleShort: "Synchro des offres",
    description:
      "Inscrit chaque offre et chaque pack de crédits de la grille tarifaire dans le catalogue produits, avec un prix par devise. Les articles retirés sont désactivés. S'exécute chaque jour.",
    response: {
      companies: "Entreprises",
      created: "Produits créés",
      updated: "Produits mis à jour",
      prices: "Prix écrits",
      deactivated: "Désactivés",
    },
    widget: {
      hint: "S'exécute seul chaque jour. Lancement manuel sans risque : les lignes sont rapprochées par SKU, jamais dupliquées.",
      submit: "Synchroniser",
      summary:
        "{{companies}} entreprises, {{created}} créés, {{updated}} mis à jour, {{prices}} prix, {{deactivated}} désactivés",
    },
  },
  catalog: {
    monthly: "{{name}} (mensuel)",
    yearly: "{{name}} (annuel)",
    oneTime: "{{name}}",
    descMonthly: "{{credits}} crédits par mois, facturation mensuelle.",
    descYearly: "{{credits}} crédits par mois, facturation annuelle.",
    descOneTime: "{{credits}} crédits, recharge unique réservée aux abonnés.",
  },
  task: {
    description:
      "Aligne le catalogue produits sur les prix des offres et des packs",
  },
  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez la requête",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous en tant qu'admin",
    },
    forbidden: {
      title: "Réservé aux admins",
      description: "Seuls les admins peuvent synchroniser le catalogue",
    },
    notFound: {
      title: "Introuvable",
      description: "Ressource introuvable",
    },
    conflict: {
      title: "Conflit",
      description: "Les données ont changé, relancez",
    },
    server: {
      title: "Erreur serveur",
      description: "Le catalogue n'a pas pu être synchronisé",
    },
    network: {
      title: "Erreur réseau",
      description: "La requête n'a pas atteint le serveur",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Un problème inattendu est survenu",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord",
    },
  },
  success: {
    title: "Synchronisé",
    description: "Le catalogue des offres est à jour",
  },
};
