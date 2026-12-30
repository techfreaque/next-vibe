import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Comptabilité",
    reports: "Rapports",
    planning: "Planification",
    forecast: "Prévision",
  },
  enums: {
    direction: {
      up: "En hausse",
      down: "En baisse",
      flat: "Stable",
    },
    method: {
      linear: "Droite de tendance",
      seasonal: "Droite de tendance avec saisonnalité",
      average: "Moyenne des derniers mois",
    },
  },
  trend: {
    title: "Évolution du chiffre d'affaires et des charges",
    titleShort: "Évolution",
    description:
      "Mois par mois, à partir de votre comptabilité : où vont le chiffre d'affaires, les charges et le résultat, par rapport au mois précédent et à l'année dernière, et quels comptes ont le plus bougé.",
    submit: "Afficher l'évolution",
    success: "Évolution calculée",
    partialMonth:
      "Le dernier mois n'est pas terminé. Ses montants augmenteront jusqu'à la fin du mois.",
    summaryTitle: "Tendance",
    perMonth: "mois",
    monthsTitle: "Mois par mois",
    noData: "Aucune écriture de produits ou de charges sur ces mois.",
    moversTitle:
      "Plus fortes variations : 3 derniers mois contre les 3 précédents",
    noMovers: "Pas assez de mois pour comparer, ou aucune variation.",
  },
  forecast: {
    title: "Prévision du chiffre d'affaires et des charges",
    titleShort: "Prévision",
    description:
      "Projette le chiffre d'affaires, les charges et le résultat des prochains mois à partir de votre historique comptabilisé et des factures récurrentes, avec une fourchette et un contrôle de la fiabilité de la méthode sur le passé.",
    submit: "Calculer la prévision",
    success: "Prévision calculée",
    draftNote:
      "Projection statistique fondée sur les mois comptabilisés. Ni un budget ni un engagement : servez-vous-en pour planifier, puis comparez avec le réel.",
    insufficientHistory:
      "Seulement {{count}} mois avec des écritures. Tant qu'il y en a moins de 6, la prévision utilise la moyenne des derniers mois.",
    contractedNote:
      "Sur {{count}} mois, les factures récurrentes déjà planifiées dépassent la tendance : ce sont elles qui fixent le chiffre d'affaires.",
    dimensionNote:
      "Filtré par axe analytique : les factures récurrentes ne sont pas prises en compte dans cette prévision.",
    monthsTitle: "Prévision par mois",
  },
  fields: {
    method: "Méthode",
    currencyPlaceholder: "Devise de l'entreprise",
    moreOptions: "Plus d'options",
    companyId: "Société",
    endMonth: "Dernier mois",
    endMonthHelp:
      "N'importe quel jour du dernier mois à afficher. Vide : mois en cours.",
    months: "Nombre de mois",
    monthsHelp: "De 3 à 36. Par défaut 12.",
    currency: "Devise",
    currencyHelp: "Laisser vide pour la devise de la société.",
    dimensionId: "Centre de coûts ou projet",
    dimensionHelp:
      "Uniquement les écritures affectées à cet axe, pondérées selon leur part.",
    historyMonths: "Mois d'historique",
    historyMonthsHelp:
      "De 6 à 60, jusqu'au dernier mois clos. Par défaut 24. La saisonnalité en exige 24.",
    horizonMonths: "Mois à venir",
    horizonMonthsHelp: "De 1 à 24. Par défaut 6.",
    reportCompanyName: "Société",
    reportCurrency: "Devise",
    fromMonth: "Du",
    toMonth: "Au",
    partialLastMonth: "Dernier mois en cours",
    revenue: "Chiffre d'affaires",
    expenses: "Charges",
    result: "Résultat",
    monthRows: "Mois",
    movers: "Plus fortes variations",
    metric: "Indicateur",
    direction: "Tendance",
    slopePerMonth: "Variation par mois",
    average: "Moyenne mensuelle",
    lastMonth: "Dernier mois",
    monthOverMonth: "par rapport au mois précédent",
    yearOverYear: "par rapport à l'an dernier",
    month: "Mois",
    movingAverage: "Moyenne sur 3 mois",
    margin: "Marge",
    code: "Numéro",
    name: "Compte",
    kind: "Type",
    prior: "3 mois précédents",
    recent: "3 derniers mois",
    change: "Variation",
    historyFrom: "Historique du",
    historyTo: "Historique au",
    bookedHistoryMonths: "Mois avec écritures",
    revenueMethod: "Méthode pour le chiffre d'affaires",
    expensesMethod: "Méthode pour les charges",
    revenueBacktestErrorPercent: "Écart rétrospectif sur le chiffre d'affaires",
    expensesBacktestErrorPercent: "Écart rétrospectif sur les charges",
    historyAverageRevenue: "Chiffre d'affaires moyen à ce jour",
    historyAverageExpenses: "Charges moyennes à ce jour",
    totalRevenue: "Chiffre d'affaires prévu",
    totalExpenses: "Charges prévues",
    totalResult: "Résultat prévu",
    contractedFloorMonths: "Mois fixés par les factures récurrentes",
    contractedIncluded: "Factures récurrentes incluses",
    forecastMonths: "Mois de prévision",
    backtest:
      "Écart moyen sur les 3 derniers mois connus (chiffre d'affaires / charges)",
    range: "Fourchette probable (80 %)",
    contractedRevenue: "Déjà planifié",
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Certaines valeurs manquent ou ne sont pas valides.",
    },
    network: {
      title: "Problème de connexion",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour utiliser les outils comptables.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette société ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description: "La société ou l'axe analytique n'existe pas ici.",
    },
    server: {
      title: "Erreur serveur",
      description: "Le calcul a échoué. Réessayez plus tard.",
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
      title: "Devises mélangées",
      description:
        "Écritures en plusieurs devises sans montant en devise de la société. Choisissez une devise.",
    },
    selectCompany: "Choisissez une société.",
  },
};
