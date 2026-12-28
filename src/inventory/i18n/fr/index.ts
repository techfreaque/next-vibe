import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Stocks",
  shared: {
    search: "Rechercher",
    clearFilters: "Effacer les filtres",
    errors: {
      failedToRecordMovement: "Échec de l'enregistrement du mouvement de stock",
      failedToApplyMovement: "Échec de l'application du mouvement de stock",
    },
  },
  tags: {
    cancel: "Annuler",
    inventory: "Stocks",
    warehouse: "Entrepôt",
    stock: "Stock",
    transfer: "Transfert",
    create: "Créer",
    list: "Lister",
    get: "Consulter",
    update: "Modifier",
    adjust: "Ajuster",
    receive: "Réceptionner",
    issue: "Sortie",
    dispatch: "Expédier",
  },
  endpointCategories: {
    inventory: "Stocks",
    warehouses: "Entrepôts",
    stock: "Niveaux de stock",
    transfers: "Transferts",
  },
  enums: {
    stockStatus: {
      inStock: "En stock",
      low: "Stock bas",
      out: "En rupture",
    },
    movementType: {
      receipt: "Réception",
      issue: "Sortie",
      transferIn: "Transfert entrant",
      transferOut: "Transfert sortant",
      adjustment: "Ajustement",
      sale: "Vente",
      return: "Retour",
    },
    transferStatus: {
      draft: "Brouillon",
      inTransit: "En transit",
      received: "Réceptionné",
      cancelled: "Annulé",
    },
    valuationSkipReason: {
      missingAccounts:
        "Votre plan comptable n'a pas de compte de stock de marchandises ou de compte de contrepartie.",
      noValue: "Le mouvement n'a pas de valeur, il n'y a rien à comptabiliser.",
      noOpenPeriod: "Aucune période comptable ne couvre cette date.",
    },
    negativeStockPolicy: {
      block: "Bloquer le stock négatif",
      warn: "Autoriser avec avertissement",
      allow: "Autoriser le stock négatif",
    },
  },

  // Warehouse create
  warehouseCreate: {
    post: {
      title: "Créer un entrepôt",
      titleShort: "Nouvel entrepôt",
      description: "Enregistrer un nouvel entrepôt pour une entreprise.",
      widget: {
        openWarehouse: "Ouvrir l'entrepôt",
        createAnother: "En créer un autre",
        backToList: "Retour aux entrepôts",
        active: "Actif",
        inactive: "Inactif",
        default: "Par défaut",
      },
      companyId: {
        label: "Entreprise",
        description: "Entreprise à laquelle appartient cet entrepôt",
      },
      name: {
        label: "Nom de l'entrepôt",
        description: "Nom complet de l'entrepôt",
        placeholder: "Entrepôt principal",
      },
      code: {
        label: "Code",
        description: "Identifiant court (ex. WH-01)",
        placeholder: "WH-01",
      },
      address: {
        label: "Adresse",
        description: "Adresse physique de l'entrepôt",
        placeholder: "12 rue des Entrepôts",
      },
      isActive: {
        label: "Actif",
        description: "Indique si cet entrepôt est opérationnel",
      },
      isDefault: {
        label: "Entrepôt par défaut",
        description: "Définir comme entrepôt par défaut de cette entreprise",
      },
      negativeStockPolicy: {
        label: "Politique de stock négatif",
        description:
          "Comportement des ventes en caisse et sorties de stock en cas de stock insuffisant",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour créer des entrepôts",
        },
        forbidden: {
          title: "Droits admin requis",
          description: "Seuls les admins peuvent créer des entrepôts",
        },
        conflict: {
          title: "Code déjà utilisé",
          description: "Un entrepôt avec ce code existe déjà",
        },
        server: {
          title: "Erreur serveur",
          description: "Échec de la création de l'entrepôt. Réessayez.",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Introuvable",
          description: "Entreprise introuvable",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Entrepôt créé",
        description: "Entrepôt enregistré avec succès",
      },
      response: {
        id: "ID de l'entrepôt",
        name: "Nom de l'entrepôt",
        code: "Code",
        companyId: "ID de l'entreprise",
        isActive: "Actif",
        isDefault: "Par défaut",
        negativeStockPolicy: "Politique de stock négatif",
      },
    },
  },

  // Warehouse list
  warehouseList: {
    get: {
      title: "Entrepôts",
      titleShort: "Entrepôts",
      description: "Lister tous les entrepôts d'une entreprise.",
      widget: {
        subtitle:
          "Là où vit votre stock. Ouvrez-en un pour voir son stock et sa valeur.",
        status: "Statut",
        active: "Actif",
        inactive: "Inactif",
        default: "Par défaut",
        total: "entrepôts",
        createWarehouse: "Nouvel entrepôt",
        empty: "Aucun entrepôt pour l'instant.",
        emptyHint: "Créez votre premier entrepôt pour suivre vos stocks.",
        emptyIcon: "🏭",
        back: "Retour",
        loading: "Chargement des entrepôts…",
        load: "Charger",
        viewStock: "Voir le stock",
        selectCompany:
          "Saisissez un ID d'entreprise pour charger les entrepôts.",
      },
      search: {
        placeholder: "Rechercher par nom, code ou adresse",
        empty: "Aucun entrepôt ne correspond à la recherche.",
      },
      companyId: {
        label: "Entreprise",
        description: "Entreprise dont lister les entrepôts",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour lister les entrepôts",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à cette entreprise",
        },
        conflict: { title: "Conflit", description: "Conflit de données" },
        server: {
          title: "Erreur serveur",
          description: "Échec du chargement des entrepôts",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Introuvable",
          description: "Entreprise introuvable",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Entrepôts chargés",
        description: "Liste des entrepôts récupérée",
      },
      response: {
        id: "ID de l'entrepôt",
        name: "Nom",
        code: "Code",
        address: "Adresse",
        isActive: "Actif",
        isDefault: "Par défaut",
        createdAt: "Créé le",
      },
    },
  },

  // Warehouse get
  warehouseGet: {
    get: {
      title: "Consulter un entrepôt",
      titleShort: "Entrepôt",
      description: "Récupérer les détails d'un entrepôt.",
      widget: {
        companyName: "Entreprise",
        stockedProducts: "Produits en stock",
        companyInventory: "Inventaire de l’entreprise",
        missingValuation: "Coût manquant",
        details: "Détails de l’entrepôt",
        related: "Inventaire",
        backToList: "Retour aux entrepôts",
        back: "Retour",
        edit: "Modifier l'entrepôt",
        viewStock: "Voir le stock",
        select: "Choisir un entrepôt",
      },
      warehouseId: {
        label: "Entrepôt",
        description: "Entrepôt à consulter",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "ID d'entrepôt invalide",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour voir les entrepôts",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à cet entrepôt",
        },
        conflict: { title: "Conflit", description: "Conflit de données" },
        server: {
          title: "Erreur serveur",
          description: "Échec du chargement de l'entrepôt",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Entrepôt introuvable",
          description: "Cet entrepôt n'existe pas",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Entrepôt chargé",
        description: "Détails de l'entrepôt récupérés",
      },
      response: {
        id: "ID de l'entrepôt",
        companyId: "ID de l'entreprise",
        name: "Nom",
        code: "Code",
        address: "Adresse",
        isActive: "Actif",
        isDefault: "Par défaut",
        negativeStockPolicy: "Politique de stock négatif",
        createdAt: "Créé le",
        updatedAt: "Modifié le",
      },
    },
  },

  // Warehouse update
  warehouseUpdate: {
    patch: {
      title: "Modifier l'entrepôt",
      titleShort: "Modifier l'entrepôt",
      description: "Modifier les informations de l'entrepôt.",
      widget: {
        backToWarehouse: "Retour à l'entrepôt",
        active: "Actif",
        inactive: "Inactif",
      },
      warehouseId: {
        label: "Entrepôt",
        description: "Entrepôt à modifier",
      },
      name: {
        label: "Nom de l'entrepôt",
        description: "Nom complet de l'entrepôt",
        placeholder: "Entrepôt principal",
      },
      code: {
        label: "Code",
        description: "Identifiant court",
        placeholder: "WH-01",
      },
      address: {
        label: "Adresse",
        description: "Adresse physique",
        placeholder: "12 rue des Entrepôts",
      },
      isActive: {
        label: "Actif",
        description: "Indique si cet entrepôt est opérationnel",
      },
      isDefault: {
        label: "Entrepôt par défaut",
        description: "Définir comme entrepôt par défaut",
      },
      negativeStockPolicy: {
        label: "Politique de stock négatif",
        description:
          "Comportement des ventes en caisse et sorties de stock en cas de stock insuffisant",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour modifier des entrepôts",
        },
        forbidden: {
          title: "Droits admin requis",
          description: "Seuls les admins peuvent modifier des entrepôts",
        },
        conflict: {
          title: "Conflit de code",
          description: "Ce code d'entrepôt est déjà pris",
        },
        server: {
          title: "Erreur serveur",
          description: "Échec de la modification de l'entrepôt",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Entrepôt introuvable",
          description: "Cet entrepôt n'existe pas",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Entrepôt modifié",
        description: "Entrepôt modifié avec succès",
      },
      response: {
        id: "ID de l'entrepôt",
        name: "Nom",
        code: "Code",
        isActive: "Actif",
        isDefault: "Par défaut",
        negativeStockPolicy: "Politique de stock négatif",
      },
    },
  },

  // Stock list
  stockList: {
    get: {
      search: {
        label: "Rechercher",
        description: "Produit, référence, entrepôt ou coût unitaire",
        placeholder: "Produit, référence, entrepôt ou coût unitaire",
      },
      status: {
        label: "État du stock",
        description: "Afficher uniquement le stock dans cet état",
      },
      title: "Niveaux de stock",
      titleShort: "Niveaux de stock",
      description:
        "Voir les niveaux de stock d'un entrepôt, avec disponibilité et alertes de stock bas.",
      widget: {
        unnamedProduct: "Nom du produit indisponible",
        search: "Produit, référence, entrepôt ou coût unitaire",
        stockStatus: "État du stock",
        actions: "Actions",
        noMatches: "Aucun stock correspondant",
        loadMore: "Afficher la suite",

        back: "Retour",
        defaultLowStockRule: "Stock bas sous {{threshold}} unités disponibles",
        reorderPointRule:
          "Stock bas à {{threshold}} unités disponibles ou moins",
        stockValuePrecision:
          "La valeur du stock correspond à la quantité en stock × le coût unitaire non arrondi. Les coûts affichés sont arrondis à deux décimales.",
        lowStock: "Stock bas",
        available: "Disponible",
        onHand: "En stock",
        reserved: "Réservé",
        onOrder: "En commande",
        reorderPoint: "Seuil de réapprovisionnement",
        empty: "Aucun stock enregistré pour l'instant.",
        emptyHint:
          "Réceptionnez du stock dans un entrepôt pour voir les niveaux ici.",
        emptyIcon: "📦",
        loading: "Chargement des niveaux de stock…",
        filterProduct: "Filtrer par produit",
        load: "Charger",
        selectWarehouse:
          "Saisissez un ID d'entrepôt pour voir les niveaux de stock.",
        total: "articles",
        adjust: "Ajuster",
        transfer: "Transférer",
        outOfStock: "en rupture",
        belowReorderPoint: "sous le seuil de réapprovisionnement",
        bulletSeparator: "·",
        stockValue: "Valeur du stock",
        statusOk: "En stock",
      },
      warehouseId: {
        label: "Entrepôt",
        description: "Entrepôt dont consulter le stock",
      },
      productId: {
        label: "Produit",
        description: "Filtrer sur un produit précis (facultatif)",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour voir le stock",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à cet entrepôt",
        },
        conflict: { title: "Conflit", description: "Conflit de données" },
        server: {
          title: "Erreur serveur",
          description: "Échec du chargement des niveaux de stock",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Entrepôt introuvable",
          description: "Cet entrepôt n'existe pas",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Stock chargé",
        description: "Niveaux de stock récupérés",
      },
      response: {
        sku: "Référence",
        currency: "Devise",
        id: "ID du stock",
        warehouseId: "ID de l'entrepôt",
        warehouseName: "Entrepôt",
        productId: "ID du produit",
        productName: "Produit",
        quantityOnHand: "En stock",
        quantityReserved: "Réservé",
        quantityOnOrder: "En commande",
        quantityAvailable: "Disponible",
        reorderPoint: "Seuil de réappro.",
        reorderQuantity: "Qté de réappro.",
        unitCost: "Coût unitaire",
        isLowStock: "Stock bas",
        updatedAt: "Modifié le",
      },
    },
  },

  // Stock adjust
  valuation: {
    shortfallCatchUp:
      "Rattrapage du coût des unités sorties avant l'arrivée du stock",
    booked: "Comptabilisé au grand livre",
    notBooked: "Stock mis à jour, aucune écriture passée",
    openChart: "Ouvrir le plan comptable",
    fields: {
      counterAccountId: {
        label: "Compte de contrepartie",
        description:
          "Compte mouvementé en face du stock. Laissez vide pour utiliser le compte de coût des marchandises vendues.",
      },
      posted: "Comptabilisé",
      journalEntryId: "Écriture",
      reason: "Non comptabilisé car",
    },
    errors: {
      noPeriod:
        "Aucune période comptable ne couvre cette date. Créez d'abord la période, puis enregistrez le mouvement de stock.",
      periodClosed:
        "La période comptable de cette date est clôturée. Rouvrez-la ou choisissez une autre date.",
      invalidAccount:
        "Le compte de contrepartie n'appartient pas à cette société ou n'accepte pas d'écritures.",
      postingFailed:
        "La valeur du stock n'a pas pu être comptabilisée. Rien n'a été enregistré.",
      missingRate:
        "Aucun taux de change pour cette devise à cette date. Ajoutez un taux puis réessayez.",
    },
  },
  stockWrite: {
    onHandNow: "En stock maintenant :",
    viewStock: "Voir les niveaux de stock",
    again: "En saisir un autre",
  },
  stockAdjust: {
    post: {
      title: "Ajuster le stock",
      titleShort: "Ajuster le stock",
      description: "Corrigez la quantité réellement présente.",
      widget: {
        backToStock: "Retour au stock",
        reserved: "Réservé",
        preview: "Aperçu",
        quantityChange: "Variation de quantité",
        positiveHint: "Une quantité positive ajoute du stock",
        negativeHint: "Une quantité négative retire du stock",
      },
      warehouseId: {
        label: "Entrepôt",
        description: "Entrepôt dans lequel ajuster le stock",
      },
      productId: { label: "Produit", description: "Produit à ajuster" },
      quantity: {
        label: "En plus ou en moins",
        description: "5 en ajoute cinq, -5 en retire cinq.",
        placeholder: "10",
      },
      reason: {
        label: "Motif",
        description: "Raison de cet ajustement",
        placeholder: "Correction après inventaire physique",
      },
      unitCost: {
        label: "Coût unitaire",
        description: "Coût par unité (facultatif)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour ajuster le stock",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à cet entrepôt",
        },
        conflict: {
          title: "Stock insuffisant",
          description: "Stock disponible insuffisant pour cet ajustement",
        },
        server: {
          title: "Erreur serveur",
          description: "Échec de l'ajustement du stock",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Introuvable",
          description: "Entrepôt ou produit introuvable",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Stock ajusté",
        description: "Ajustement de stock enregistré",
      },
      response: {
        movementId: "ID du mouvement",
        productId: "ID du produit",
        warehouseId: "ID de l'entrepôt",
        quantityOnHand: "Nouveau stock",
        quantityAvailable: "Disponible",
      },
    },
  },

  // Stock receive
  stockReceive: {
    post: {
      title: "Réceptionner du stock",
      titleShort: "Réceptionner du stock",
      description:
        "De la marchandise est arrivée. Saisissez la quantité et le coût unitaire.",
      widget: {
        backToStock: "Retour au stock",
      },
      warehouseId: {
        label: "Entrepôt",
        description: "Entrepôt qui réceptionne le stock",
      },
      productId: {
        label: "Produit",
        description: "Produit réceptionné",
      },
      quantity: {
        label: "Quantité",
        description: "Nombre d'unités réceptionnées",
        placeholder: "100",
      },
      unitCost: {
        label: "Coût unitaire",
        description: "Coût par unité réceptionnée",
        placeholder: "0.00",
      },
      reference: {
        label: "Référence",
        description: "Numéro de bon de commande ou de bon de livraison",
        placeholder: "PO-2024-001",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour réceptionner du stock",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à cet entrepôt",
        },
        conflict: { title: "Conflit", description: "Conflit de données" },
        server: {
          title: "Erreur serveur",
          description: "Échec de la réception du stock",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Introuvable",
          description: "Entrepôt ou produit introuvable",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Stock réceptionné",
        description: "Réception de stock enregistrée",
      },
      response: {
        movementId: "ID du mouvement",
        productId: "ID du produit",
        warehouseId: "ID de l'entrepôt",
        quantityOnHand: "Nouveau stock",
        unitCost: "Nouveau coût unitaire",
      },
    },
  },

  // Stock issue
  stockIssue: {
    post: {
      title: "Sortir du stock",
      titleShort: "Sortir du stock",
      description:
        "Sortir du stock d'un entrepôt. Vérifie que la quantité disponible suffit.",
      widget: {
        backToStock: "Retour au stock",
      },
      warehouseId: {
        label: "Entrepôt",
        description: "Entrepôt d'où sort le stock",
      },
      productId: { label: "Produit", description: "Produit à sortir" },
      quantity: {
        label: "Quantité",
        description: "Nombre d'unités à sortir",
        placeholder: "10",
      },
      reference: {
        label: "Référence",
        description:
          "Ordre de fabrication, numéro de chantier ou autre référence",
        placeholder: "WO-2024-001",
      },
      unitCost: {
        label: "Coût unitaire",
        description: "Coût par unité (par défaut : coût moyen pondéré actuel)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour sortir du stock",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à cet entrepôt",
        },
        conflict: {
          title: "Stock insuffisant",
          description: "Stock disponible insuffisant pour cette sortie",
        },
        server: {
          title: "Erreur serveur",
          description: "Échec de la sortie de stock",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Introuvable",
          description: "Entrepôt ou produit introuvable",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Stock sorti",
        description: "Sortie de stock effectuée",
      },
      response: {
        movementId: "ID du mouvement",
        productId: "ID du produit",
        warehouseId: "ID de l'entrepôt",
        quantityOnHand: "Nouveau stock",
        quantityAvailable: "Disponible",
      },
    },
  },

  // Transfer create
  transferCreate: {
    post: {
      title: "Créer un transfert",
      titleShort: "Nouveau transfert",
      description:
        "Créer une demande de transfert entre entrepôts. Démarre au statut Brouillon.",
      widget: {
        itemsTitle: "Articles à déplacer",
        pickSource: "Choisissez l'entrepôt source pour voir son stock.",
        noStock: "Cet entrepôt n'a aucun stock à déplacer.",
        available: "{{quantity}} disponible(s)",
        itemsRequired: "Saisissez une quantité pour au moins un produit.",
        backToList: "Retour aux transferts",
        viewTransfer: "Voir le transfert",
        browseWarehouses: "Parcourir les entrepôts",
      },
      companyId: {
        label: "Entreprise",
        description: "Entreprise à laquelle appartient ce transfert",
      },
      fromWarehouseId: {
        label: "Entrepôt d'origine",
        description: "Entrepôt qui envoie le stock",
      },
      toWarehouseId: {
        label: "Entrepôt de destination",
        description: "Entrepôt qui reçoit le stock",
      },
      reference: {
        label: "Référence",
        description: "Numéro de référence du transfert",
        placeholder: "TR-2024-001",
      },
      notes: {
        label: "Notes",
        description: "Notes complémentaires sur ce transfert",
        placeholder: "Réassort saisonnier",
      },
      items: {
        label: "Articles",
        description: "Produits et quantités à transférer",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour créer des transferts",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à cette entreprise",
        },
        conflict: {
          invalidWarehouses:
            "Les deux entrepôts doivent être actifs et appartenir à cette entreprise.",
          invalidItems:
            "Chaque produit une seule fois, avec une quantité supérieure à zéro (4 décimales max).",
          title: "Même entrepôt",
          description:
            "Les entrepôts d'origine et de destination doivent être différents",
        },
        server: {
          title: "Erreur serveur",
          description: "Échec de la création du transfert",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Introuvable",
          description: "Entrepôt introuvable",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Transfert créé",
        description: "Brouillon de transfert créé",
      },
      response: {
        id: "ID du transfert",
        status: "Statut",
        reference: "Référence",
        fromWarehouseId: "Entrepôt d'origine",
        toWarehouseId: "Entrepôt de destination",
      },
    },
  },

  // Transfer list
  transferList: {
    get: {
      title: "Transferts",
      titleShort: "Transferts",
      description: "Lister les transferts entre entrepôts d'une entreprise.",
      widget: {
        back: "Retour",
        newTransfer: "Nouveau transfert",
        empty: "Aucun transfert pour l'instant.",
        emptyHint: "Créez un transfert pour déplacer du stock entre entrepôts.",
        emptyIcon: "🔄",
        loading: "Chargement des transferts…",
        load: "Charger",
        selectCompany:
          "Saisissez un ID d'entreprise pour charger les transferts.",
        total: "transferts",
        view: "Voir",
        draft: "Brouillon",
        inTransit: "En transit",
        viewTransfer: "Voir le transfert",
        tabAll: "Tous",
        tabDraft: "En attente",
        tabInTransit: "En transit",
        tabReceived: "Terminés",
        tabCancelled: "Annulés",
        arrowSeparator: "→",
      },
      search: {
        placeholder: "Rechercher par référence, nom ou code d’entrepôt",
        empty: "Aucun transfert ne correspond aux filtres.",
      },
      companyId: {
        label: "Entreprise",
        description: "Entreprise dont lister les transferts",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour lister les transferts",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à cette entreprise",
        },
        conflict: { title: "Conflit", description: "Conflit de données" },
        server: {
          title: "Erreur serveur",
          description: "Échec du chargement des transferts",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Introuvable",
          description: "Entreprise introuvable",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Transferts chargés",
        description: "Liste des transferts récupérée",
      },
      response: {
        id: "ID du transfert",
        fromWarehouseId: "ID de l'entrepôt d'origine",
        fromWarehouseName: "Origine",
        toWarehouseId: "ID de l'entrepôt de destination",
        toWarehouseName: "Destination",
        status: "Statut",
        reference: "Référence",
        createdAt: "Créé le",
        completedAt: "Terminé le",
      },
    },
  },

  // Transfer get
  transferGet: {
    get: {
      title: "Consulter un transfert",
      titleShort: "Transfert",
      description: "Récupérer un transfert avec toutes ses lignes.",
      widget: {
        cancel: "Annuler le transfert",
        retry: "Réessayer",
        noItems: "Ce transfert ne contient aucun article.",
        noItemsHint:
          "Ajoutez les produits à déplacer lors de la création du transfert. Sans articles, il ne peut pas être expédié.",
        receivedOf: "{{received}} sur {{requested}} reçus",
        newTransfer: "Nouveau transfert",
        back: "Retour",
        dispatch: "Expédier le transfert",
        receive: "Marquer comme réceptionné",
        status: "Statut",
        select: "Choisir un transfert",
      },
      transferId: {
        label: "Transfert",
        description: "Transfert à consulter",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "ID de transfert invalide",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour voir les transferts",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à ce transfert",
        },
        conflict: { title: "Conflit", description: "Conflit de données" },
        server: {
          title: "Erreur serveur",
          description: "Échec du chargement du transfert",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Transfert introuvable",
          description: "Ce transfert n'existe pas",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Transfert chargé",
        description: "Détails du transfert récupérés",
      },
      response: {
        id: "ID du transfert",
        companyId: "ID de l'entreprise",
        fromWarehouseId: "Entrepôt d'origine",
        fromWarehouseName: "Entrepôt d'origine",
        toWarehouseId: "Entrepôt de destination",
        toWarehouseName: "Entrepôt de destination",
        status: "Statut",
        reference: "Référence",
        notes: "Notes",
        createdAt: "Créé le",
        completedAt: "Terminé le",
        items: "Articles",
        itemId: "ID de l'article",
        productId: "ID du produit",
        productName: "Produit",
        quantityRequested: "Demandé",
        quantityReceived: "Réceptionné",
      },
    },
  },

  // Transfer dispatch
  transferCancel: {
    post: {
      title: "Annuler le transfert",
      titleShort: "Annuler le transfert",
      description:
        "Arrête ce transfert. Un transfert expédié remet son stock dans l'entrepôt source.",
      widget: {
        backToTransfer: "Retour au transfert",
      },
      transferId: {
        label: "Transfert",
        description: "Transfert à annuler",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Transfert invalide",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour annuler des transferts",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à ce transfert",
        },
        conflict: {
          title: "Annulation impossible",
          description:
            "Seuls les brouillons et transferts en transit peuvent être annulés",
        },
        server: {
          title: "Erreur serveur",
          description: "Impossible d'annuler le transfert",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Transfert introuvable",
          description: "Ce transfert n'existe pas",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Transfert annulé",
        description: "Plus rien de ce transfert n'est en transit.",
      },
      response: {
        id: "Transfert",
        status: "Statut",
      },
    },
  },
  transferDispatch: {
    post: {
      title: "Expédier le transfert",
      titleShort: "Expédier",
      description:
        "Passer le transfert en transit. Le stock quitte l'entrepôt d'origine.",
      widget: {
        backToTransfer: "Retour au transfert",
      },
      transferId: {
        label: "Transfert",
        description: "Transfert à expédier",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "ID de transfert invalide",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour expédier des transferts",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à ce transfert",
        },
        conflict: {
          insufficientStock:
            "Stock insuffisant dans l'entrepôt source pour au moins un article.",
          title: "Pas un brouillon",
          description:
            "Seuls les transferts en brouillon peuvent être expédiés",
        },
        server: {
          title: "Erreur serveur",
          description: "Échec de l'expédition du transfert",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Transfert introuvable",
          description: "Ce transfert n'existe pas",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Transfert expédié",
        description: "Le transfert est maintenant en transit",
      },
      response: {
        id: "ID du transfert",
        status: "Statut",
      },
    },
  },

  // Transfer receive
  transferReceive: {
    post: {
      title: "Réceptionner le transfert",
      titleShort: "Réceptionner le transfert",
      description:
        "Marquer le transfert comme réceptionné. Crée les mouvements de stock et met à jour les stocks des deux entrepôts.",
      widget: {
        backToTransfer: "Retour au transfert",
      },
      transferId: {
        label: "Transfert",
        description: "Transfert à réceptionner",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "ID de transfert invalide",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour réceptionner des transferts",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à ce transfert",
        },
        conflict: {
          title: "Pas en transit",
          description:
            "Seuls les transferts en transit peuvent être réceptionnés",
        },
        server: {
          title: "Erreur serveur",
          description: "Échec de la réception du transfert",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Transfert introuvable",
          description: "Ce transfert n'existe pas",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Transfert réceptionné",
        description: "Mouvements de stock créés et stocks mis à jour",
      },
      response: {
        id: "ID du transfert",
        status: "Statut",
        completedAt: "Terminé le",
      },
    },
  },

  // Inventory Dashboard
  dashboard: {
    get: {
      title: "Vue d'ensemble des stocks",
      titleShort: "Vue d'ensemble",
      description:
        "État des stocks en temps réel : santé du stock, transferts en cours et nombre d'entrepôts.",
      widget: {
        navStockLevelsHint:
          "Quantités, valeur et seuils de réapprovisionnement",
        noWarehousesHint:
          "Créez un entrepôt pour recevoir et déplacer du stock.",
        navTransfersHint: "En transit : {{count}}",
        navWarehousesHint: "Sites : {{count}}",
        noWarehouses: "Aucun entrepôt pour l'instant",
        kpiInStock: "En stock",
        kpiOutOfStock: "En rupture",
        kpiLowStock: "Stock bas",
        kpiWarehouses: "Entrepôts",
        attention: "Stocks à surveiller",
        noAttention: "Aucun article à réapprovisionner.",
        newPurchaseOrder: "Nouvelle commande",
        kpiTransfersInTransit: "Transferts en transit",
        alertOutOfStock: "{{count}} produit en rupture de stock",
        alertOutOfStockPlural: "{{count}} produits en rupture de stock",
        navStockLevels: "Niveaux de stock",
        navTransfers: "Transferts",
        navWarehouses: "Entrepôts",
        loading: "Chargement…",
        pendingTransfers: "{{count}} transfert en transit",
        pendingTransfersPlural: "{{count}} transferts en transit",
        openReorder: "À réapprovisionner",
      },
      companyId: {
        label: "Entreprise",
        description:
          "Entreprise dont afficher les statistiques de stock (facultatif)",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Vérifiez les champs obligatoires",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour voir la vue d'ensemble des stocks",
        },
        forbidden: {
          title: "Accès refusé",
          description: "Aucun accès à cette entreprise",
        },
        conflict: { title: "Conflit", description: "Conflit de données" },
        server: {
          title: "Erreur serveur",
          description: "Échec du chargement de la vue d'ensemble des stocks",
        },
        unknown: {
          title: "Erreur inconnue",
          description: "Une erreur inattendue s'est produite",
        },
        network: {
          title: "Erreur réseau",
          description: "Vérifiez votre connexion et réessayez",
        },
        notFound: {
          title: "Introuvable",
          description: "Entreprise introuvable",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Tableau de bord chargé",
        description: "Vue d'ensemble des stocks récupérée",
      },
      response: {
        inStockCount: "En stock",
        outOfStockCount: "En rupture",
        lowStockCount: "Stock bas",
        pendingTransferCount: "Transferts en cours",
        warehouseCount: "Entrepôts",
      },
    },
  },
};
