import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Inventaire",
  tags: {
    inventory: "inventaire",
    digital: "stock numérique",
  },
  get: {
    title: "Stock numérique",
    titleShort: "Stock numérique",
    description:
      "Le crédit prépayé chez chaque fournisseur d'IA, compté comme du stock : solde, valeur, seuil de réapprovisionnement, recharges et consommation de chaque mois. Plus les offres et packs que vous vendez, avec les unités vendues.",
    success: "Stock numérique chargé",
    back: "Retour",
    pickCompany: "Choisissez une entreprise pour voir son stock numérique.",
    walletsSection: "Crédit disponible chez les fournisseurs",
    walletsHint:
      "Les soldes viennent des relevés horaires des fournisseurs. Seuil = niveau d'alerte de solde bas.",
    walletsEmpty:
      "Aucun compte fournisseur pour cette entreprise. Ils apparaissent dès qu'un fournisseur lui est rattaché dans Finance.",
    movementsSection: "Mouvements par mois",
    movementsHint:
      "Les mois mesurés additionnent les relevés horaires et finissent sur le solde compté. Les mois estimés reprennent les recharges des factures et des lignes bancaires. Le premier relevé fait office d'inventaire : la consommation absente de notre journal est répartie sur ces mois selon leurs recharges.",
    allProviders: "Tous les fournisseurs",
    productsSection: "Produits numériques",
    productsHint:
      "Les articles numériques du catalogue. Les offres et packs de crédits y sont inscrits depuis la grille tarifaire. Les unités vendues comptent les lignes de factures payées de l'année.",
    productsEmpty: "Aucun produit numérique au catalogue de cette entreprise.",
    tieHint:
      "Le crédit disponible vaut {{value}}. Le compte de charges constatées d'avance affiche {{ledger}} : {{gap}} de crédit disponible figure encore en charges.",
    tieOk:
      "Le compte de charges constatées d'avance correspond au crédit disponible.",
    autoTopUp: "Recharge automatique",
    retired: "Retiré",
    noValue: "Crédits d'abonnement, sans valeur monétaire",
    creditsUnit: "crédits",
  },
  fields: {
    companyId: "Entreprise",
    year: "Année",
    currency: "Devise",
    walletValue: "Crédit disponible",
    prepaidLedgerBalance: "Avance en comptabilité",
    unbookedPrepaid: "Pas encore comptabilisé",
    lowCount: "Bas ou vides",
    wallets: "Comptes",
    movements: "Mouvements",
    products: "Produits",
    provider: "Fournisseur",
    balance: "Solde",
    value: "Valeur",
    reorderPoint: "Seuil",
    status: "Statut",
    lastReading: "Dernier relevé",
    receipts: "Recharges",
    issues: "Consommation",
    month: "Mois",
    opening: "Ouverture",
    adjustments: "Écart d'inventaire",
    closing: "Clôture",
    closingValue: "Valeur de clôture",
    basis: "Source",
    product: "Produit",
    sku: "SKU",
    interval: "Facturation",
    prices: "Prix",
    unitsSold: "Unités vendues",
    revenue: "Facturé",
    lastSold: "Dernière vente",
  },
  status: {
    ok: "En stock",
    low: "Bas",
    out: "Vide",
    unknown: "Aucun relevé",
  },
  basis: {
    measured: "Mesuré",
    estimated: "Estimé",
  },
  interval: {
    MONTHLY: "Mensuel",
    YEARLY: "Annuel",
    oneTime: "Unique",
  },
  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez l'entreprise et l'année.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour voir le stock numérique.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Vous ne pouvez pas voir le stock de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette entreprise n'existe pas ou est inactive.",
    },
    conflict: {
      title: "Conflit",
      description: "Les données ont changé, rechargez.",
    },
    server: {
      title: "Erreur serveur",
      description: "Le stock numérique n'a pas pu être calculé.",
    },
    network: {
      title: "Erreur réseau",
      description: "La requête n'a pas atteint le serveur.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Un problème inattendu est survenu.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord.",
    },
  },
};
