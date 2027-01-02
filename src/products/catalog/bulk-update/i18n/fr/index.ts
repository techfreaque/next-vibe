import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  group: {
    title: "Modifier les prix d’un groupe",
    category: "Groupe de produits",
    percent: "Variation du prix",
    hint: "Saisissez 5 pour augmenter les prix de 5 %. Ajoutez un signe moins pour les baisser.",
    apply: "Modifier les prix de vente",
    saved: "Prix de {{count}} produits modifiés de {{change}}.",
    view: "Voir les produits de ce groupe",
    categoryError:
      "Choisissez un groupe qui contient des produits de cette entreprise.",
    percentError:
      "Saisissez un pourcentage supérieur à −100 et inférieur ou égal à 1 000, différent de zéro.",
    scope:
      "Les prix de vente du groupe changent. Les documents précédents gardent leurs prix et les règles de tarif continuent de s’appliquer.",
    preview: "Vérifie les nouveaux prix",
    before: "Prix actuel",
    after: "Nouveau prix",
    example: "{{before}} → {{after}}",
  },
  tags: {
    products: "produits",
  },
  enums: {
    productType: {
      service: "Service",
      physical: "Marchandise",
      digital: "Numérique",
    },
  },
  title: "Modifier les produits sélectionnés",
  titleShort: "Modifier des produits",
  description:
    "Définissez un champ sur plusieurs produits à la fois : type, catégorie, actif, unité, devise ou taux de TVA.",
  success: {
    title: "Produits mis à jour",
    description: "Chaque produit sélectionné indique s'il a changé.",
  },
  fields: {
    ids: "Produits",
    type: "Type",
    categoryId: "Catégorie",
    isActive: "Actif",
    isActiveHint:
      "Les produits inactifs restent sur les anciens documents mais n'apparaissent plus sur les nouveaux.",
    unit: "Unité",
    unitPlaceholder: "p. ex. pièce, heure, kg",
    currency: "Devise",
    defaultTaxRate: "Taux de TVA par défaut",
    defaultTaxRateHint: "En fraction : 0,2 correspond à 20 %.",
  },
  response: {
    updated: "Modifiés",
    failed: "Non modifiés",
    results: "Résultat par produit",
  },
  errors: {
    noChange: "Choisissez un champ à modifier.",
    validation: {
      title: "Vérifiez la valeur",
      description: "La valeur manque ou n'a pas le bon format.",
    },
    network: {
      title: "Pas de connexion",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connectez-vous",
      description: "Les produits appartiennent à un compte.",
    },
    forbidden: {
      title: "Non autorisé",
      description:
        "Modifier les produits de l'entreprise demande des droits d'administrateur.",
    },
    notFound: {
      title: "Introuvable",
      description: "Certains produits n'existent pas.",
    },
    server: {
      title: "Erreur serveur",
      description: "Un problème est survenu de notre côté. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Réessayez ou rechargez la page.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Une autre modification est passée avant. Rechargez et réessayez.",
    },
  },
};
