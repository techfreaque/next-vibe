import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ventes",
  tags: {
    sales: "ventes",
    pricelist: "liste de prix",
  },
  fields: {
    companyId: {
      label: "Entreprise",
      description: "L'entreprise à laquelle appartient cette liste de prix.",
      placeholder: "Choisir une entreprise",
    },
    pricelistId: {
      label: "Liste de prix",
      description: "La liste de prix à ouvrir ou à modifier.",
    },
    itemId: {
      label: "Règle de prix",
      description: "La règle de prix à supprimer.",
    },
    name: {
      label: "Nom",
      description: "Par exemple Grossistes ou Clients VIP.",
      placeholder: "Grossistes",
    },
    currency: {
      label: "Devise",
      description:
        "S'applique uniquement aux devis, commandes et factures dans cette devise.",
      placeholder: "EUR",
    },
    isDefault: {
      label: "Liste par défaut de l'entreprise",
      description:
        "Utilisée pour les clients sans liste de prix attitrée. Une seule par devise.",
    },
    productId: {
      label: "Produit",
      description: "Laissez vide pour appliquer la règle à tous les produits.",
      placeholder: "Tous les produits",
    },
    minQuantity: {
      label: "À partir de",
      description: "La règle s'applique à partir de cette quantité par ligne.",
      placeholder: "1",
    },
    fixedPrice: {
      label: "Prix unitaire fixe",
      description:
        "Prix HT à l'unité. Indiquez ce prix ou une remise, pas les deux.",
      placeholder: "80,00",
    },
    discountPercent: {
      label: "Remise sur le prix catalogue (%)",
      description: "Pourcentage déduit du prix catalogue du produit.",
      placeholder: "10",
    },
    validFrom: {
      label: "Valable à partir du",
      description:
        "Premier jour d'application. Sans date, la règle s'applique tout de suite.",
      placeholder: "Choisir une date",
    },
    validTo: {
      label: "Valable jusqu'au",
      description:
        "Dernier jour d'application. Sans date, la règle reste valable sans limite.",
      placeholder: "Choisir une date",
    },
    sortOrder: {
      label: "Ordre",
      description:
        "Départage les règles équivalentes : la plus petite valeur passe en premier.",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "Nom",
    currency: "Devise",
    isDefault: "Par défaut",
    isActive: "Active",
    itemCount: "Règles",
    canWrite: "Modifiable",
    items: "Règles de prix",
    product: "Produit",
    allProducts: "Tous les produits",
    minQuantity: "À partir de",
    price: "Prix",
    validity: "Validité",
    always: "Permanente",
  },
  prices: {
    title: "Ce que paie un client",
    titleShort: "Vérifier un prix",
    description:
      "Le prix d'une ligne de devis, commande ou facture, avec la liste de prix du client et les remises sur quantité.",
    customer: "Client",
    customerHint: "Vide = le prix sans client.",
    items: "Produits",
    itemsHint: "Produit et quantité de chaque ligne.",
    quantity: "Quantité",
    none: "Aucun prix",
  },
  list: {
    title: "Listes de prix",
    titleShort: "Listes de prix",
    description:
      "Prix clients et tarifs dégressifs. Chaque nouvelle ligne de devis, de commande ou de facture reprend le prix de la liste du client.",
    success: {
      title: "Listes de prix chargées",
      description: "Voici les listes de prix de l'entreprise.",
    },
    widget: {
      add: "Nouvelle liste de prix",
      empty:
        "Aucune liste de prix pour l'instant. Les lignes reprennent le prix catalogue du produit.",
      defaultBadge: "Par défaut",
    },
  },
  get: {
    title: "Liste de prix",
    titleShort: "Liste de prix",
    description: "Les règles de prix d'une liste.",
    success: {
      title: "Liste de prix chargée",
      description: "Voici la liste de prix et ses règles.",
    },
    widget: {
      addItem: "Ajouter une règle de prix",
      edit: "Modifier",
      archive: "Archiver",
      remove: "Supprimer",
      noItems: "Aucune règle de prix pour l'instant.",
      discount: "{{percent}} % de remise sur le prix catalogue",
      fromTo: "du {{from}} au {{to}}",
      from: "à partir du {{date}}",
      until: "jusqu'au {{date}}",
      archived: "Archivée",
    },
  },
  create: {
    title: "Nouvelle liste de prix",
    titleShort: "Nouvelle liste",
    description:
      "Donnez-lui un nom et choisissez la devise. Les règles de prix viennent ensuite.",
    success: {
      title: "Liste de prix créée",
      description:
        "Ajoutez des règles de prix, puis attribuez la liste à vos clients.",
    },
    widget: {
      openPricelist: "Ouvrir la liste de prix",
    },
  },
  update: {
    title: "Modifier la liste de prix",
    titleShort: "Modifier",
    description:
      "Renommez-la ou faites-en la liste par défaut de l'entreprise.",
    success: {
      title: "Liste de prix enregistrée",
      description: "Les nouvelles lignes utilisent la liste modifiée.",
    },
  },
  archive: {
    title: "Archiver la liste de prix",
    titleShort: "Archiver",
    description: "Cette liste ne servira plus pour les nouvelles lignes.",
    success: {
      title: "Liste de prix archivée",
      description:
        "Les nouvelles lignes reprennent le prix catalogue ou la liste par défaut de l'entreprise.",
    },
    widget: {
      consequence:
        "Les devis, commandes et factures existants gardent leurs prix. Les clients rattachés à cette liste passent sur la liste par défaut de l'entreprise.",
    },
  },
  itemAdd: {
    title: "Ajouter une règle de prix",
    titleShort: "Ajouter une règle",
    description:
      "Un prix fixe ou une remise sur le prix catalogue, pour un produit ou pour tous.",
    success: {
      title: "Règle de prix ajoutée",
      description: "Elle s'applique dès maintenant aux nouvelles lignes.",
    },
  },
  itemRemove: {
    title: "Supprimer la règle de prix",
    titleShort: "Supprimer la règle",
    description: "Retirer cette règle de la liste de prix.",
    success: {
      title: "Règle de prix supprimée",
      description: "Les documents existants gardent leurs prix.",
    },
    widget: {
      consequence:
        "Les devis, commandes et factures existants gardent leurs prix.",
    },
  },
  widget: {
    back: "Retour",
    cancel: "Annuler",
    create: "Créer",
    save: "Enregistrer",
  },
  errors: {
    noCompany: "Vous n'êtes encore membre d'aucune entreprise.",
    pricelistNotFound:
      "Cette liste de prix n'existe pas dans cette entreprise.",
    itemNotFound: "Cette règle de prix n'existe pas dans cette liste.",
    priceOrDiscount:
      "Indiquez soit un prix fixe, soit une remise, mais pas les deux.",
    validity: "La date de fin ne peut pas précéder la date de début.",
    productNotFound: "Ce produit n'existe pas dans cette entreprise.",
    archived: "Une liste de prix archivée ne peut plus être modifiée.",
    invalidCurrency: "Cette devise n'est pas prise en charge.",
    validation: {
      title: "Vérifiez votre saisie",
      description:
        "Certaines valeurs manquent ou sortent des limites autorisées.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer les listes de prix.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Votre rôle dans cette entreprise ne permet pas de modifier les listes de prix.",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette liste de prix n'existe pas dans cette entreprise.",
    },
    server: {
      title: "Erreur serveur",
      description: "La liste de prix n'a pas pu être traitée.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Conflit",
      description:
        "La liste de prix a été modifiée entre-temps. Rechargez la page et réessayez.",
    },
  },
};
