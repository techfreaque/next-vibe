import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Service",
      physical: "Marchandise",
      digital: "Numérique",
    },
  },
  variants: {
    title: "Tailles et prix",
    add: "Ajouter des tailles",
    name: "Taille",
    price: "Prix par article",
    addMore: "Ajouter une autre taille",
    remove: "Retirer la taille",
    single: "Utiliser un seul prix",
    nameError: "Donnez un nom différent à chaque taille.",
    priceError: "Saisissez un prix supérieur ou égal à zéro.",
    saved:
      "{{count}} tailles enregistrées, chacune avec son prix de vente. Vous pouvez maintenant renseigner le stock de chaque taille.",
  },
  tags: {
    products: "Produits",
    catalog: "Catalogue",
    create: "Créer",
  },
  opening: {
    piece: "pièce",
    quantity: "Stock initial",
    warehouse: "Entrepôt du stock initial",
    more: "Autres informations",
    saved: "{{quantity}} en stock. Le produit est enregistré.",
    viewStock: "Voir le stock",
    warehouseError:
      "Le stock initial doit être rattaché à un entrepôt actif de votre entreprise.",
    quantityError:
      "Saisissez une quantité positive ou nulle avec quatre décimales au maximum.",
    priceHint: "Par pièce, hors taxes",
    nameExample: "p. ex. Tasse en céramique",
  },
  post: {
    title: "Nouveau produit",
    titleShort: "Nouveau produit",
    description: "Ajoutez un produit ou un service à votre catalogue.",
    name: {
      label: "Nom du produit",
      description: "Nom du produit ou du service",
      placeholder: "Pack conception web",
    },
    productDescription: {
      label: "Description",
      description: "Brève description du contenu du produit ou du service",
      placeholder: "Conception complète d'un site web, jusqu'à 5 pages",
    },
    sku: {
      label: "Référence",
      description: "Votre propre code pour ce produit",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "Le numéro du code-barres de l’article (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "Type de produit",
      description: "Service, bien physique ou article numérique",
      placeholder: "Sélectionner un type",
    },
    unit: {
      label: "Unité",
      description: "Ce que couvre le prix : heure, pièce, licence",
      placeholder: "heure",
    },
    basePrice: {
      label: "Prix net",
      description: "Hors TVA, par unité",
      placeholder: "150.00",
    },
    currency: {
      label: "Devise",
      description: "Code devise ISO à 3 lettres",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "TVA",
      description:
        "Reprise sur les nouveaux devis et factures. En décimal : 0,19 pour 19 %",
      placeholder: "0.19",
    },
    companyId: {
      label: "Entreprise",
      description: "Associer ce produit à une entreprise",
    },
    categoryId: {
      label: "Catégorie",
      description: "Regroupe vos produits dans les listes",
    },
    imageUrl: {
      label: "URL de l'image",
      description: "URL d'une image du produit",
      placeholder: "https://example.com/product.jpg",
    },
    isSubscription: {
      label: "Produit sur abonnement",
      description: "Facturer les clients de façon récurrente",
    },
    billingInterval: {
      label: "Périodicité de facturation",
      description: "Fréquence de facturation des clients",
      placeholder: "Sélectionner la périodicité",
      monthly: "Mensuel",
      yearly: "Annuel",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Vérifiez les champs du formulaire et réessayez",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous pour créer un produit",
      },
      forbidden: {
        title: "Interdit",
        description: "Vous n'avez pas l'autorisation de créer ce produit",
      },
      conflict: {
        title: "Existe déjà",
        description: "Un produit avec ce SKU existe déjà",
      },
      server: {
        title: "Erreur serveur",
        description: "Un problème est survenu de notre côté. Réessayez.",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue est survenue",
      },
      network: {
        title: "Erreur réseau",
        description: "Vérifiez votre connexion et réessayez",
      },
      notFound: {
        title: "Introuvable",
        description: "Ressource introuvable",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Produit créé",
      description: "Votre produit est maintenant dans le catalogue.",
    },
    response: {
      id: "ID du produit",
      name: "Nom du produit",
    },
    widget: {
      save: "Enregistrer le produit",
      otherRate: "Autre taux",
      viewProduct: "Voir le produit",
      backToList: "Retour aux produits",
      back: "Retour",
    },
  },
};
