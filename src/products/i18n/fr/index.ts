import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  catalogUnits: {
    piece: "pièce",
    box: "boîte",
    hour: "heure",
    pack: "lot",
    license: "licence",
    month: "mois",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "Position",
    section: "Lot",
    unit: "Unité",
    noUnit: "Sans unité",
    shape: "Positions, unités et lots",
    units: {
      H87: "pce",
      HUR: "h",
      DAY: "jour",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "jeu",
      LS: "forfait",
      C62: "unité",
    },
    counted: {
      DAY: { one: "jour", few: "jours", many: "jours", other: "jours" },
      HUR: { one: "h", few: "h", many: "h", other: "h" },
      SET: { one: "jeu", few: "jeux", many: "jeux", other: "jeux" },
      C62: { one: "unité", few: "unités", many: "unités", other: "unités" },
    },
    searchProduct: "Nom ou référence",
    noProduct: "Aucun produit trouvé.",
    supplierPrice: "Prix fournisseur",
    supplierPricesOnSave: "Les prix fournisseur s'ajoutent à l'enregistrement",
    item: "Article ou prestation",
    itemExample: "De quoi s'agit-il ?",
    quantity: "Quantité",
    unitPrice: "Prix par unité hors taxes",
    discount: "Remise %",
    taxRate: "TVA",
    otherRate: "Autre taux",
    total: "Total",
    net: "HT",
    add: "Ajouter une ligne",
    remove: "Supprimer la ligne",
    empty:
      "Aucune ligne pour l'instant. Vous pourrez aussi en ajouter plus tard.",
    invalid: {
      description: "Indiquez de quoi il s’agit.",
      quantity: "La quantité doit être supérieure à 0.",
      unitPrice: "Indiquez le prix.",
      discount: "Vérifiez la remise.",
      taxRate: "Vérifiez le taux de TVA.",
    },
    pick: "Choisir un produit",
    linked: "Issu de la liste des produits",
    unlink: "Dissocier",
    listPrice: "Prix catalogue",
    noListPrice: "Pas encore de prix catalogue : saisissez un prix",
    pricesLoading: "Chargement des prix…",
    pricesOnSave: "Les prix catalogue s'ajoutent à l'enregistrement",
  },

  // Product category
  category: "Produits",

  // Enums
  enums: {
    productType: {
      service: "Service",
      physical: "Marchandise",
      digital: "Numérique",
    },
  },

  // Product summary (single source of truth)
  summary:
    "Nous proposons une formule gratuite (sans compte : {{freeCredits}} crédits/mois, avec un compte gratuit : {{freeCreditsSignedIn}}, compte + newsletter : {{freeCreditsMax}}) et quatre formules mensuelles : {{subPrice}} pour {{subCredits}} crédits, {{plusPrice}} pour {{plusCredits}}, {{proPrice}} pour {{proCredits}} et {{ultraPrice}} pour {{ultraCredits}}. Les abonnés rechargent quand ils veulent avec des packs de crédits ({{packPrice}} pour {{packCredits}} crédits) qui n'expirent jamais.",

  // Free tier product
  free: {
    name: "Formule gratuite",
    description: "Commencez avec des crédits gratuits, sans carte bancaire",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "{{subCredits}} crédits par mois, {{modelCount}} modèles de chat inclus",
    longDescription:
      "Abonnement mensuel avec {{subCredits}} crédits pour les {{modelCount}} modèles de chat",
    price: "Tarif de l'abonnement mensuel",
    cta: "S'abonner",
    features: {
      credits: "{{subCredits}} crédits par mois",
      allModels: "Les {{modelCount}} modèles de chat",
      allFeatures: "Toutes les fonctionnalités incluses",
      cancel: "Résiliable à tout moment",
    },
  },

  // Higher subscription tiers (credits and prices come from config)
  subscriptionPlus: {
    name: "Plus",
  },
  subscriptionPro: {
    name: "Pro",
  },
  subscriptionUltra: {
    name: "Ultra",
  },

  // Credit pack product
  creditPack: {
    name: "Pack de crédits",
    description:
      "Réservé aux abonnements actifs. Les crédits des recharges n’expirent pas.",
    longDescription:
      "Plus assez de crédits avant le renouvellement ? Ajoutez un pack. Les packs s'ajoutent à vos crédits mensuels et n'expirent jamais.",
    features: {
      credits: "{{packCredits}} crédits par pack",
      allModels: "Les {{modelCount}} modèles de chat inclus",
      allFeatures: "Toutes les fonctionnalités incluses",
      multiple: "Achetez plusieurs packs",
      permanent: "Les crédits n'expirent jamais",
    },
  },

  // Large credit pack: retired, no longer sold. Shown only on past purchases.
  creditPackLarge: {
    name: "Grand pack de crédits (retiré)",
    description: "Plus en vente. Les crédits déjà achetés restent valables.",
  },
};
