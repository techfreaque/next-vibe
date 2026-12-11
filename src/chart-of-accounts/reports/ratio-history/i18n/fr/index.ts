import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    periodKind: {
      year: "Années",
      quarter: "Trimestres",
      month: "Mois",
    },
    direction: {
      improving: "En amélioration",
      worsening: "En dégradation",
      stable: "Stable",
      unknown: "Historique insuffisant",
    },
  },
  tags: {
    ratios: "ratios financiers",
    reports: "rapports",
  },
  ratios: {
    currentRatio: "Ratio de liquidité générale",
    quickRatio: "Ratio de liquidité réduite",
    cashRatio: "Ratio de liquidité immédiate",
    grossMargin: "Taux de marge brute",
    operatingMargin: "Marge d'exploitation",
    netMargin: "Marge nette",
    roa: "Rentabilité économique (ROA)",
    roe: "Rentabilité financière (ROE)",
    debtRatio: "Taux d'endettement",
    equityRatio: "Ratio d'autonomie financière",
    debtToEquity: "Dettes sur capitaux propres",
    interestCoverage: "Couverture des intérêts",
    assetTurnover: "Rotation de l'actif",
    dso: "Délai de paiement clients (DSO)",
    dpo: "Délai de paiement fournisseurs (DPO)",
    dio: "Durée de rotation des stocks (DIO)",
  },
  amounts: {
    revenue: "Chiffre d'affaires",
    netProfit: "Résultat net",
    totalAssets: "Total du bilan",
    totalEquity: "Capitaux propres",
    cash: "Caisse et banque",
  },
  history: {
    title: "Historique des ratios",
    titleShort: "Historique des ratios",
    description:
      "Vos principaux ratios financiers par année, trimestre ou mois, côte à côte : variation par rapport à la période précédente, moyenne et tendance. Les périodes enregistrées montrent ce qui était publié à l'époque.",
    success: "Historique des ratios chargé",
    show: "Comparer",
    saveSnapshot: "Enregistrer les périodes closes",
    toDate: "(à date)",
    savedValue: "enregistré : {{value}}",
    empty: "Aucune écriture sur ces périodes",
    emptyMessage:
      "Choisissez plus de périodes ou un type de période plus long.",
    formulaTitle: "Formules, version {{version}}",
    disclaimer:
      "Les ratios sont tirés directement des écritures comptabilisées, avec les mêmes formules que l'analyse financière. Ce sont des indicateurs de gestion, pas des comptes audités.",
    errors: {
      mixedCurrencies:
        "La comptabilité mélange des devises sans montants dans la devise de l'entreprise : les ratios ne sont pas comparables.",
    },
  },
  snapshot: {
    title: "Enregistrer les ratios",
    titleShort: "Enregistrer",
    description:
      "Fige les ratios de chaque période close avec la version de formules utilisée. Les écritures passées plus tard sur ces périodes apparaissent alors comme un écart.",
    success: "Ratios enregistrés",
    submit: "Enregistrer",
    result: "Enregistrés : {{saved}}. Déjà enregistrés : {{kept}}.",
    errors: {
      nothingComplete:
        "Aucune période close avec des écritures à enregistrer pour l'instant.",
    },
  },
  fields: {
    companyId: "Entreprise",
    periodKind: "Comparer par",
    periods: "Périodes",
    periodsHint:
      "Nombre de périodes affichées, période en cours comprise (2 à 12).",
    currency: "Devise",
    formulaVersion: "Version des formules",
    columns: "Périodes",
    ratios: "Ratios",
    amounts: "Chiffres de base",
    ratio: "Ratio",
    amount: "Montant",
    change: "Variation sur la période précédente",
    average: "Moyenne",
    trend: "Tendance",
    overwrite: "Remplacer les valeurs enregistrées",
    overwriteHint: "Écrase les valeurs enregistrées avec les chiffres actuels.",
    saved: "Enregistrés",
    kept: "Conservés",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certains champs manquent ou ne sont pas valides.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour continuer.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Pour enregistrer les ratios, il faut des droits de comptable, d'administrateur ou de propriétaire dans cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette entreprise n'existe pas.",
    },
    server: {
      title: "Un problème est survenu",
      description: "Les ratios n'ont pas pu être calculés. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue s'est produite. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Certaines modifications ne sont pas encore enregistrées.",
    },
    conflict: {
      title: "Impossible pour le moment",
      description: "Les données ont changé. Rechargez puis réessayez.",
    },
  },
};
