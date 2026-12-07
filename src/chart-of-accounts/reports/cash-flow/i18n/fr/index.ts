import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Tableau des Flux de Trésorerie",
  titleShort: "Flux de Trésorerie",
  description:
    "Tableau des flux de trésorerie selon la méthode indirecte rapprochant la trésorerie d'ouverture et de clôture à partir des écritures comptabilisées.",
  companyId: {
    label: "Entreprise",
    description:
      "Entreprise dont le tableau des flux de trésorerie est calculé",
    placeholder: "Sélectionner une entreprise",
  },
  from: {
    label: "Date de début",
    description: "Premier jour de la période de reporting",
    placeholder: "AAAA-MM-JJ",
  },
  to: {
    label: "Date de fin",
    description: "Dernier jour de la période de reporting",
    placeholder: "AAAA-MM-JJ",
  },
  currency: {
    label: "Devise",
    placeholder: "Automatique",
  },
  response: {
    company: "Entreprise",
    currency: "Devise",
    from: "Date de début",
    to: "Date de fin",
    accountId: "ID de compte",
    code: "Code",
    name: "Compte",
    subtype: "Sous-type",
    amount: "Impact trésorerie",
    openingBalance: "Solde d'ouverture",
    closingBalance: "Solde de clôture",
    openingCash: "Trésorerie d'ouverture",
    closingCash: "Trésorerie de clôture",
    netChangeInCash: "Variation nette de trésorerie",
    netIncome: "Résultat net de la période",
    totalRevenue: "Produits totaux",
    totalExpenses: "Charges totales",
    operatingNonCash: "Ajustements sans effet de trésorerie",
    totalNonCashAdjustments: "Total ajustements sans trésorerie",
    operatingWorkingCapital: "Variation du besoin en fonds de roulement",
    totalWorkingCapitalChanges: "Total variation du BFR",
    operatingCashFlow: "Flux net de trésorerie d'exploitation",
    investing: "Activités d'investissement",
    investingCashFlow: "Flux net de trésorerie d'investissement",
    financing: "Activités de financement",
    financingCashFlow: "Flux net de trésorerie de financement",
    unclassified: "Mouvements de bilan non classés",
    unclassifiedCashFlow: "Total mouvements non classés",
    cashSummary: "Détail de la trésorerie et équivalents",
    computedClosingCash: "Trésorerie de clôture calculée",
    difference: "Écart de rapprochement",
    reconciles: "Rapproché",
  },
  widget: {
    selectCompany:
      "Sélectionnez une entreprise pour afficher son tableau des flux de trésorerie.",
    back: "Retour",
    switchReport: "Changer de rapport",
    navProfitLoss: "Compte de Résultat",
    navBalanceSheet: "Bilan",
    navTrialBalance: "Balance Générale",
    navPostingReview: "Revue des Écritures",
    periodRange: "{{from}} au {{to}}",
    reconciled: "Rapproché",
    reconciledDetail:
      "La trésorerie d'ouverture plus les flux d'exploitation, d'investissement et de financement égale exactement la trésorerie de clôture.",
    discrepancy: "Écart : {{amount}}",
    discrepancyDetail:
      "La trésorerie de clôture calculée diffère du grand livre de {{amount}}. Vérifiez les écritures dans la Revue des Écritures.",
    operatingSection: "Activités d'exploitation (méthode indirecte)",
    nonCashSubheading:
      "Ajustements sans trésorerie (dotations aux amortissements)",
    workingCapitalSubheading: "Variations du besoin en fonds de roulement",
    investingSection: "Activités d'investissement",
    financingSection: "Activités de financement",
    unclassifiedSection: "Mouvements de bilan non classés",
    unclassifiedHint:
      "{{count}} compte(s) de bilan utilisent un sous-type générique et figurent ici afin que rien ne soit omis du rapprochement.",
    cashSummarySection: "Rapprochement de la trésorerie et équivalents",
    noMovements:
      "Aucun mouvement dans cette section sur la période sélectionnée.",
    noCashAccounts:
      "Aucun solde de caisse ou de banque sur la période sélectionnée.",
    colAccount: "Compte",
    colSubtype: "Sous-type",
    colOpening: "Ouverture",
    colClosing: "Clôture",
    colCashEffect: "Impact trésorerie",
    colPeriodChange: "Variation",
    drillHint:
      "Cliquez sur une ligne de compte pour ouvrir son grand livre sur cette période.",
    managementNoticeTitle: "Rapport comptable de gestion",
    managementNoticeBody:
      "Tableau des flux de trésorerie par méthode indirecte calculé à partir des écritures comptabilisées pour revue de gestion. Ce rapport ne constitue pas une déclaration légale certifiée.",
    downloadCsv: "Télécharger CSV",
    copyCsv: "Copier CSV",
    copiedCsv: "CSV copié",
    copyFailed: "Impossible de copier le CSV. Veuillez réessayer.",
    sectionCol: "Section",
    summarySection: "Rapprochement trésorerie",
  },
  tags: {
    ledger: "Grand Livre",
    reports: "Rapports",
    cashFlow: "Flux de Trésorerie",
  },
  errors: {
    unauthorized: {
      title: "Non autorisé",
      description:
        "Authentification requise pour afficher le tableau des flux de trésorerie.",
    },
    validation: {
      title: "Paramètres invalides",
      description:
        "Vérifiez l'entreprise sélectionnée, la période et le filtre de devise.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation d'afficher les rapports de cette entreprise.",
    },
    server: {
      title: "Impossible de calculer les flux de trésorerie",
      description:
        "Une erreur inattendue est survenue lors du calcul du tableau des flux de trésorerie.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inconnue est survenue.",
    },
    conflict: {
      title: "Devises mixtes dans le grand livre",
      description:
        "Les écritures couvrent plusieurs devises sans conversion complète en devise fonctionnelle. Sélectionnez un filtre de devise précis.",
    },
    network: {
      title: "Erreur réseau",
      description:
        "Impossible de joindre le serveur. Vérifiez votre connexion.",
    },
    notFound: {
      title: "Entreprise introuvable",
      description: "L'entreprise demandée est introuvable.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Il existe des modifications non enregistrées.",
    },
  },
  success: {
    title: "Tableau des flux de trésorerie prêt",
    description:
      "Tableau des flux de trésorerie calculé à partir des écritures comptabilisées.",
  },
};
