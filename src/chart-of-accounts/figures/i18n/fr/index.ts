import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    receivablesAgingTotal: "Total des créances ouvertes",
    cashDesks: "Espèces dans chaque caisse",
  },
  tags: {
    accounting: "Comptabilité",
  },
  get: {
    title: "Chiffres comptables",
    titleShort: "Chiffres",
    description:
      "Solde de caisse et banque, résultat et état des livres, en chiffres pour les tableaux de bord.",
    fields: {
      companyId: {
        label: "Entreprise",
        description: "Entreprise dont vous voulez charger le tableau de bord",
      },
      range: "Période",
      figures: "Seulement ces chiffres",
    },
    figures: {
      ratioHistory: {
        ratios: "Ratios financiers dans le temps",
        amounts: "Montants derrière les ratios financiers",
        periodKind: "Comparer par",
        periods: "Périodes",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "Devise",
        dimension: "Centre de coûts ou projet",
        revenue: "Chiffre d'affaires des derniers mois",
        expenses: "Dépenses des derniers mois",
        result: "Bénéfice des derniers mois",
        summary: "Où vont chiffre d'affaires, dépenses et bénéfice",
        monthly: "Chiffre d'affaires, dépenses et bénéfice par mois",
        movers:
          "Plus fortes variations : 3 derniers mois contre les 3 précédents",
      },
      cashBalance: {
        label: "Caisse et banques",
        description:
          "Solde comptabilisé ce jour de tous les comptes de caisse et de banque",
        lastPosted:
          "Dernière écriture banque/caisse comptabilisée le {{timestamp}}",
      },
      profit: {
        label: "Résultat",
        description:
          "Produits moins charges des écritures comptabilisées, jusqu’à aujourd’hui",
      },
      income: {
        label: "Produits",
        description: "Produits comptabilisés jusqu’à aujourd’hui",
      },
      costs: {
        label: "Charges",
        description: "Charges comptabilisées jusqu’à aujourd’hui",
      },
      topCosts: {
        label: "Où est passé l'argent ?",
        description:
          "Les plus grosses dépenses du mois, de la plus chère à la moins chère",
        name: "Type de dépense",
      },
      resultByMonth: {
        label: "Produits et charges par mois",
        description: "Produits, charges et résultat comptabilisés par mois",
      },
      receivablesByAge: {
        customer: "Créances ouvertes par client",
        label: "Factures ouvertes par ancienneté",
        description: "Ce que doivent les clients, par jours de retard",
        age: "Retard",
        amount: "Montant",
      },
      payablesByAge: {
        approved: "Factures approuvées et impayées",
        received: "Factures en attente d'approbation",
        disputed: "Factures contestées",
        label: "Factures fournisseurs par ancienneté",
        description: "Factures approuvées non payées, par jours de retard",
      },
      cashIn30Days: {
        label: "Trésorerie dans 30 jours",
        description:
          "Caisse et banque aujourd’hui, plus les encaissements et paiements prévus",
      },
      forecastDetails: {
        startingCash: "Trésorerie de départ",
        horizons: "Prévisions de trésorerie par horizon",
        buckets: "Flux de trésorerie par échéance",
        warnings: "Alertes de trésorerie",
      },
      cashForecast: {
        label: "Trésorerie prévue",
        description: "Caisse et banque aujourd’hui, dans 30, 60 et 90 jours",
        date: "Date",
        cash: "Trésorerie",
      },
      planAndActual: {
        label: "Prévu et réalisé",
        description: "Produits, charges et résultat du budget actif",
      },
      budgetVariance: {
        budget: "Budget",
        accounts: "Prévu et réel par compte",
        months: "Prévu et réel par mois",
        alerts: "Comptes qui s'écartent du plan",
      },
      cashFlow: {
        label: "Flux de trésorerie",
        description:
          "L'argent entré et sorti par l'activité, l'investissement et le financement",
        operating: "Activité courante",
        investing: "Investissements",
        financing: "Financement",
        other: "Non affecté",
        change: "Variation de trésorerie",
      },
      auditFindings: {
        label: "Anomalies à vérifier",
        description:
          "Écritures et paiements signalés que personne n'a encore vérifiés",
      },
      expensesToApprove: {
        label: "Notes de frais à valider",
        description: "Notes de frais qui attendent votre décision",
        link: "Notes de frais",
      },
      expensesToReimburse: {
        label: "Notes de frais à rembourser",
        description:
          "Notes comptabilisées que le salarié n'a pas encore touchées",
      },
      debtLeft: {
        label: "Dette restante",
        description:
          "Ce qui reste à rembourser sur les emprunts et crédits-bails, hors intérêts",
      },
      nextInstalments: {
        label: "Prochaines échéances",
        description: "La prochaine échéance de chaque emprunt et crédit-bail",
        loan: "Emprunt",
        due: "Échéance",
      },
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "Cycle de conversion de trésorerie (CCC)",
        financialLiquidity: "Liquidité & fonds de roulement",
        financialProfitability: "Rentabilité & marges",
        financialDebt: "Endettement & couverture",
        financialEfficiency: "Efficacité & cycle de conversion de trésorerie",
        financialDupont: "Décomposition DuPont ROE à 3 facteurs",
        financialVerticalPnl:
          "Analyse verticale — Compte de résultat (% du CA)",
        financialVerticalBalance:
          "Analyse verticale — Bilan (% du total actif)",
        financialRisk: "Scores préliminaires de santé et de risque",
      },
      quickRatio: {
        label: "Liquidité réduite",
        description:
          "Trésorerie et créances face aux dettes à court terme. Sous 1, c’est tendu",
      },
      grossMargin: {
        label: "Marge brute",
        description: "Part des ventes après le coût des marchandises",
      },
      netMargin: {
        label: "Marge nette",
        description: "Part des ventes qui reste en bénéfice",
      },
      equityRatio: {
        label: "Ratio de fonds propres",
        description: "Part des actifs qui appartient à l’entreprise",
      },
      books: {
        label: "État des livres",
        description:
          "La période ouverte aujourd’hui et les écritures à comptabiliser",
        currentPeriod: "Période en cours",
        noPeriod: "Aucune période ouverte",
        noPeriodHint:
          "Ouvrez une période comptable avant de comptabiliser des écritures.",
        reviewPeriods: "Vérifier et clôturer",
        drafts: "Écritures en brouillon",
      },
      openBankLines: {
        label: "Lignes bancaires ouvertes",
        description: "Opérations pas encore rattachées à une écriture",
      },
      cashDesks: {
        label: "Espèces en caisse",
        description: "Ce que contient chaque caisse selon le livre de caisse",
        desk: "Caisse",
      },
      ledgerForecast: {
        historyMonths: "Mois d'historique",
        horizonMonths: "Mois à venir",
        currency: "Devise",
        dimension: "Centre de coûts ou projet",
        revenue: "Chiffre d'affaires prévu",
        expenses: "Charges prévues",
        result: "Résultat prévu",
        months: "Prévision par mois",
        history: "Mois sur lesquels repose la prévision de bénéfice",
        notes: "Remarques sur la prévision de bénéfice",
      },
      resultForecast: {
        label: "Bénéfice prévu par mois",
        description:
          "Produits, charges et bénéfice des six prochains mois, d'après les mois comptabilisés",
      },
      breakEven: {
        status: "Seuil de rentabilité : état",
        summary: "Seuil de rentabilité et marge sur coûts variables",
        accounts: "Coûts fixes et variables par compte",
        unitsSold: "Unités vendues",
        label: "Ventes au point mort",
        description:
          "Ce qu'il faut vendre sur la période avant de gagner de l'argent",
      },
      safetyMargin: {
        label: "Marge de sécurité",
        description: "De combien les ventes peuvent baisser avant une perte",
      },
      resultByDimension: {
        label: "Bénéfice par centre de coûts",
        description: "Produits et charges par centre, service ou projet",
        name: "Centre de coûts",
      },
      openingCash: { label: "Trésorerie d'ouverture" },
      closingCash: { label: "Trésorerie de clôture" },
      equityIncome: { label: "Résultat net de la période" },
      capitalMovements: { label: "Mouvements de capital (net)" },
      dividends: { label: "Dividendes et distributions" },
      equity: {
        label: "Capitaux propres",
        description:
          "Ce qui appartient aux propriétaires en fin de période, par rapport au début",
      },
      currentRatio: {
        label: "Ratio de liquidité générale",
        description:
          "Actif à court terme, stocks compris, face aux dettes à court terme",
      },
      debtToEquity: {
        label: "Dette sur capitaux propres",
        description:
          "Ce que l'entreprise doit pour chaque unité de capital propre",
      },
      daysToCollect: {
        label: "Délai de paiement des clients (jours)",
        description: "Temps moyen entre la facture et l'encaissement",
      },
      returnOnEquity: {
        label: "Rentabilité des capitaux propres",
        description: "Bénéfice rapporté aux capitaux propres",
      },
      marginsByMonth: {
        label: "Marges par mois",
        description:
          "Marge brute, marge nette et part des capitaux propres sur douze mois",
        month: "Mois",
      },
      postingProblems: {
        label: "Écritures à corriger",
        description:
          "Pièces sans écriture et écritures qui ne correspondent pas à leur pièce",
        missingLines: "Lignes d’écriture manquantes",
        invalidLegs: "Lignes d’écriture incorrectes",
        invoiceLink: "Liens des factures clients",
        billLink: "Liens des factures fournisseurs",
      },
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Connexion requise",
      },
      validation: {
        title: "Erreur de validation",
        description: "Vérifiez vos saisies",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Aucun accès à cette entreprise",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de charger le tableau de bord",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      conflict: {
        title: "Conflit",
        description: "Conflit de données",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur",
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
      title: "Succès",
      description: "Données du tableau de bord chargées",
    },
  },
};
