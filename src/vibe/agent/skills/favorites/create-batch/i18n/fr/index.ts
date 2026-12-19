import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favoris",
  },
  post: {
    title: "Ajouter des favoris",
    titleShort: "Ajouter",
    description: "Ajoute plusieurs favoris en une seule requête",
    favorites: {
      label: "Favoris",
      description:
        "Une entrée par favori : ID de skill ou skill__variante, avec choix de modèles facultatif",
    },
    errors: {
      validation: {
        title: "Requête invalide",
        description: "Vérifie les favoris et réessaie",
      },
      network: {
        title: "Erreur de connexion",
        description: "Tes favoris n'ont pas été ajoutés. Réessaie",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour ajouter des favoris",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Tu ne peux pas ajouter ces favoris",
      },
      notFound: {
        title: "Skill introuvable",
        description: "L'un de ces skills n'existe plus",
      },
      server: {
        title: "Un problème est survenu",
        description: "Tes favoris n'ont pas été ajoutés. Réessaie",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Un imprévu s'est produit. Réessaie",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Tes modifications ne sont pas encore enregistrées",
      },
      conflict: {
        title: "Déjà ajoutés",
        description: "Ces favoris ont changé. Recharge et réessaie",
      },
    },
    widget: {
      submit: "Ajouter les favoris",
      summary: "{{created}} ajoutés, {{failed}} non ajoutés",
      created: "Ajoutés",
      failed: "Non ajoutés",
    },
    success: {
      title: "Favoris ajoutés",
      description: "Tes favoris t'attendent dans le sélecteur",
    },
  },
};
