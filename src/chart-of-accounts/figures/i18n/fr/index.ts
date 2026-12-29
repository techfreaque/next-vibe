import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
      resultByMonth: {
        label: "Produits et charges par mois",
        description: "Produits, charges et résultat comptabilisés par mois",
      },
      receivablesByAge: {
        label: "Factures ouvertes par ancienneté",
        description: "Ce que doivent les clients, par jours de retard",
        age: "Retard",
        amount: "Montant",
      },
      payablesByAge: {
        label: "Factures fournisseurs par ancienneté",
        description: "Factures approuvées non payées, par jours de retard",
      },
      cashIn30Days: {
        label: "Trésorerie dans 30 jours",
        description:
          "Caisse et banque aujourd’hui, plus les encaissements et paiements prévus",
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
        plan: "Prévu",
        actual: "Réalisé",
        difference: "Écart",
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
