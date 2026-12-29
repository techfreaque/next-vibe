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
