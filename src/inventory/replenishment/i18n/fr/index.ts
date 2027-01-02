import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "stock",
    replenishment: "réapprovisionnement",
    reorderRule: "seuil de commande",
  },
  fields: {
    companyId: {
      label: "Société",
      description: "La société dont vous réapprovisionnez le stock.",
      placeholder: "Choisir une société",
    },
    warehouseId: {
      label: "Entrepôt",
      description: "L'entrepôt pour lequel la marchandise est commandée.",
      placeholder: "Choisir un entrepôt",
    },
    productId: {
      label: "Produit",
      description: "Le produit concerné par la règle.",
      placeholder: "Choisir un produit",
    },
    vendorId: {
      label: "Fournisseur",
      description: "N'afficher que les produits commandés chez ce fournisseur.",
      placeholder: "Choisir un fournisseur",
    },
    noVendor: {
      label: "Sans fournisseur",
      description:
        "N'afficher que les produits sans tarif fournisseur valable.",
    },
    search: {
      label: "Rechercher",
      description: "Nom du produit, SKU ou entrepôt.",
      placeholder: "Rechercher un produit",
    },
    reorderPoint: {
      label: "Stock minimum",
      description:
        "Recommander dès que le stock prévisionnel (en stock moins réservé plus en commande) passe sous ce seuil. Vide : la règle est supprimée.",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "Quantité à commander",
      description:
        "Quantité commandée au minimum. Si l'écart avec le stock minimum est plus grand, le réapprovisionnement commande davantage.",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "Lignes à commander",
      description:
        "Les lignes du rapport à commander. Vide : toutes les lignes qui ont un fournisseur.",
    },
  },
  response: {
    id: "ID",
    productName: "Produit",
    sku: "SKU",
    warehouseName: "Entrepôt",
    onHand: "En stock",
    reserved: "Réservé",
    onOrder: "Commandé ou en route",
    projected: "Après les livraisons",
    reorderPoint: "Minimum",
    reorderQuantity: "Qté à commander",
    suggestedQuantity: "À commander",
    vendorName: "Fournisseur",
    unitPrice: "Prix unitaire",
    currency: "Devise",
    leadTimeDays: "Délai (jours)",
    expectedDate: "Arrivée prévue",
    noVendor: "Sans fournisseur",
    canWrite: "Modifiable",
    hasRule: "Règle définie",
  },
  report: {
    title: "À réapprovisionner",
    titleShort: "À réapprovisionner",
    description: "Produits sous leur minimum, combien commander et à qui.",
    success: {
      title: "Réapprovisionnement chargé",
      description: "Ces produits sont à commander.",
    },
    widget: {
      configuredQuantity: "Quantité de commande prévue : {{quantity}}",
      orderAll: "Tout commander",
      order: "Commander",
      empty:
        "Rien à recommander. Tous les produits avec une règle sont au-dessus de leur minimum.",
      noVendor: "Sans fournisseur",
      noCompany: "Vous n'êtes encore membre d'aucune société.",
      onOrderNote:
        "Cette liste concerne les produits avec un seuil minimum. Les commandes ouvertes, les brouillons et les transferts en cours sont pris en compte.",
      presetNoVendor: "Sans fournisseur",
      rules: "Règles de réapprovisionnement",
      vendorPrices: "Tarifs fournisseurs",
      leadTime: "{{days}} jours",
      addPrice: "Ajouter un prix fournisseur",
    },
  },
  order: {
    title: "Commander ces produits",
    titleShort: "Commander",
    description:
      "Vous obtenez un brouillon de commande par fournisseur et entrepôt.",
    consequence:
      "Les brouillons ne sont pas envoyés. Vérifiez-les et envoyez-les depuis les Achats.",
    success: {
      title: "Brouillons de commande créés",
      description: "Étape suivante : vérifier et envoyer depuis les Achats.",
    },
    response: {
      orders: "Brouillons de commande d'achat",
      poId: "Commande d'achat",
      poNumber: "N° de commande",
      vendorName: "Fournisseur",
      warehouseName: "Entrepôt",
      lineCount: "produits",
      total: "Total",
      currency: "Devise",
      withoutVendor: "Non commandé : pas de fournisseur",
    },
    widget: {
      net: "{{amount}} HT",
      gross: "{{amount}} TTC",
      createdOne: "Un brouillon de commande est prêt",
      created: "Brouillons de commande créés : {{count}}",
      none: "Rien à commander. Tous les produits avec une règle sont couverts.",
      open: "Ouvrir",
      skipped: "Ignorés, ajoutez d'abord un tarif fournisseur :",
      submit: "Créer les brouillons de commande",
      submitOne: "Créer le brouillon de commande",
      products: {
        one: "{{count}} produit",
        few: "{{count}} produits",
        many: "{{count}} produits",
        other: "{{count}} produits",
      },
    },
  },
  reorderRuleList: {
    title: "Règles de réapprovisionnement",
    titleShort: "Règles de réappro",
    description:
      "Stock minimum et quantité à commander par produit et par entrepôt. Le réapprovisionnement propose les commandes à partir de ces règles.",
    success: {
      title: "Règles chargées",
      description: "Les règles de réapprovisionnement sont à jour.",
    },
    widget: {
      add: "Ajouter une règle",
      edit: "Modifier",
      remove: "Supprimer",
      empty:
        "Aucune règle pour l'instant. Ajoutez-en une pour que le réapprovisionnement sache quand commander.",
      noCompany: "Vous n'êtes encore membre d'aucune société.",
      below: "Sous le minimum",
    },
  },
  reorderRuleSet: {
    title: "Définir la règle de réapprovisionnement",
    titleShort: "Règle de réappro",
    description:
      "Fixez le stock minimum et la quantité à commander d'un produit dans un entrepôt.",
    success: {
      title: "Règle enregistrée",
      description:
        "Le réapprovisionnement applique le nouveau minimum et la nouvelle quantité à commander.",
    },
  },
  widget: {
    back: "Retour",
    cancel: "Annuler",
    save: "Enregistrer la règle",
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Un ou plusieurs champs sont manquants ou invalides.",
    },
    network: {
      title: "Problème de connexion",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer le réapprovisionnement.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Il vous faut un accès en écriture au stock de cette société.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Cet enregistrement n'existe pas ou appartient à une autre société.",
    },
    server: {
      title: "Erreur serveur",
      description: "La requête a échoué. Réessayez.",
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
        "Les données ont changé entre-temps. Rechargez la page et réessayez.",
    },
    noVendor:
      "Pas de tarif fournisseur pour : {{products}}. Ajoutez d'abord un tarif fournisseur, puis relancez la commande.",
    warehouseNotFound:
      "Cet entrepôt n'existe pas, est inactif ou appartient à une autre société.",
    productNotFound:
      "Ce produit n'existe pas ou appartient à une autre société.",
    invalidRule: "Une quantité à commander exige un stock minimum.",
    noCompany: "Vous n'êtes encore membre d'aucune société.",
    orderFailed:
      "Impossible de créer le brouillon de commande pour {{vendor}} : {{reason}}",
  },
};
