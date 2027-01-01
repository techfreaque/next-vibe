import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  margin: {
    title: "Valeur et marge",
    description:
      "Ce que valent les crédits utilisés, ce qu’ils coûtent et qui les a payés.",
  },
  get: {
    title: "Utilisation et coûts",
    titleShort: "Utilisation et coûts",
    description:
      "Qui utilise l’IA, avec quel modèle et pour quel coût, jour par jour.",
    tags: {
      usage: "consommation de crédits",
      margin: "marge",
    },
    fields: {
      actor: {
        label: "Consommateur",
        description: "Comptes, invités (sans compte) ou les deux",
      },
      creditKind: {
        label: "Crédits",
        description: "Quota mensuel gratuit, crédits de packs ou les deux",
      },
      model: {
        label: "Modèle",
        description: "Uniquement la dépense sur cet ID de modèle",
      },
      feature: {
        label: "Fonction",
        description:
          "Uniquement la dépense sur cette fonction (chat, Generate Image, ...)",
      },
      provider: {
        label: "Fournisseur",
        description:
          "Uniquement la consommation que ce fournisseur nous facture, par sa clé, comme openrouter",
      },
      person: {
        label: "Personne",
        description: "Uniquement ce que cette personne a utilisé",
      },
      peopleBy: {
        label: "Trier les personnes par",
        description: "La colonne qui ordonne la liste des personnes.",
      },
      peopleDescending: {
        label: "Du plus grand au plus petit",
        description: "Désactivé : la plus petite valeur d’abord.",
      },
      includeInternal: {
        label: "Inclure les comptes admin",
        description: "Compter aussi ce que les administrateurs utilisent",
      },
    },
    response: {
      personLimits: "Limites de la personne",
      window: "Période",
      appliedFilters: "Filtres appliqués",
      kpis: "Chiffres clés",
      spendByActor: "Dépense par consommateur",
      spendByKind: "Dépense par type de crédit",
      costVsSpend: "Valeur dépensée vs coût fournisseur",
      byModel: "Par modèle",
      byFeature: "Par fonction",
      byProvider: "Fournisseurs",
      featureLabels: "Noms des fonctionnalités",
      topSpenders: "Plus gros consommateurs",
    },
    errors: {
      validation: {
        title: "Filtres invalides",
        description: "Vérifiez la période et les filtres, puis réessayez.",
      },
      unauthorized: {
        title: "Connexion requise",
        description:
          "Connectez-vous en admin pour voir la consommation de crédits.",
      },
      forbidden: {
        title: "Réservé aux admins",
        description: "Seuls les admins voient la consommation de crédits.",
      },
      notFound: {
        title: "Aucun résultat",
        description: "Aucune donnée de consommation pour cette requête.",
      },
      server: {
        title: "Échec du rapport",
        description:
          "Impossible de générer le rapport de consommation. Réessayez.",
      },
      unknown: {
        title: "Erreur inattendue",
        description:
          "Un problème est survenu pendant le chargement du rapport.",
      },
      network: {
        title: "Erreur de connexion",
        description: "Le serveur est injoignable.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Appliquez ou annulez d'abord vos changements de filtres.",
      },
      conflict: {
        title: "Conflit de données",
        description:
          "Les données ont changé pendant le chargement. Actualisez le rapport.",
      },
    },
    success: {
      title: "Rapport prêt",
      description: "Consommation de crédits chargée",
    },
  },
  widget: {
    counted: "Sont comptés : {{groups}}",
    group: {
      admins: "Administrateurs",
      noAdmins: "sans les administrateurs",
    },
    extra: {
      creditsPurchased: "Crédits achetés",
      creditsUnused: "Crédits payants inutilisés",
      nothingRecorded: "Rien d’enregistré",
      paidShareHint2:
        "Packs achetés et abonnements, sur la consommation au financement connu ; {{missing}} sans origine",
      costedPct: "Coût connu %",
      paidShare: "Part payée",
      paidShareHint:
        "Consommation issue des packs achetés et abonnements ; valeur totale {{value}}",
      freeCostHint3:
        "Coût fournisseur de {{credits}} crédits gratuits ; coût connu sur {{coverage}} de la consommation",
      fundGrants: "Dotations",
      boughtPct: "Achetés %",
      subPct: "Abo %",
      grantsPct: "Dotations %",
      unknownPct: "Origine inconnue %",
      fundingChart: "Consommation par financement",
      fundingNote:
        "Quelle réserve a payé chaque débit : quota gratuit, bonus compte / newsletter, packs achetés, abonnement, crédits de parrainage ou attributions admin. Enregistré au débit ; origine inconnue seulement pour les débits plus anciens.",
      fundAllowance: "Quota gratuit",
      fundPurchased: "Achetés",
      fundSubscription: "Abonnement",
      fundBonus: "Bonus accordés",
      fundEarned: "Gains de parrainage",
      fundUnknown: "Origine inconnue",
      fundFreeBonus: "Bonus compte / newsletter",
      fundFreeUnknown: "Gratuit, palier non enregistré",
      fundAdminGrant: "Attribution admin",
      change: "vs préc.",
      paidPct: "Payé %",
      freeCostHint2:
        "Coût fournisseur de l’usage gratuit ; coût connu sur {{coverage}} de la consommation",
      notLoaded: "Rapport non chargé. Actualisez pour réessayer.",
      freeCost: "Coût de l’usage gratuit",
      freeCostHint:
        "Coût fournisseur de l’usage du quota gratuit, quand il est enregistré",
      markup: "Profit brut (coût connu)",
      markupPct: "Marge sur les crédits",
      markupPctHint:
        "Reste après le coût fournisseur, à la valeur catalogue ({{creditValue}}/crédit), pas en cash",
      kindNote2:
        "Les crédits de pack regroupent achats, abonnements et dotations admin ; la consommation n’indique pas lesquels.",
      costedSpend: "Consommation au coût connu",
      costChart: "Consommation au coût connu vs coût fournisseur",
      marginHint2: "Sur {{value}} de consommation au coût connu",
      marginHint:
        "{{value}} de la valeur consommée a des coûts connus ; marge = ce montant moins le coût fournisseur",
      guestPct: "Invités %",
      freePct: "Gratuit %",
      noCost: "coût inconnu",
      notEnoughCost: "pas assez de données de coût",
      newSpend: "nouveau",
      before: "était {{value}}",
    },
    kpi: {
      planValueUsd: "Utilisé via des abonnements",
      answers: "Réponses",
      creditsSpent: "Crédits dépensés",
      spendUsd: "Valeur dépensée",
      guestShare: "Part invités",
      freeShare: "Part gratuite",
      upstreamCostUsd: "Coût de l’IA",
      marginUsd: "Marge brute",
      marginPct: "Marge",
      activeSpenders: "Personnes ayant utilisé des crédits",
    },
    hint: {
      peopleAll: "Comptes, administrateurs et invités qui ont utilisé l’IA",
      planValueUsd:
        "Prix catalogue de ce qui est passé par vos propres abonnements. Hors coût de l’IA : un abonnement ne facture rien par requête.",
      costMadeOf:
        "{{reported}} déclarés par les fournisseurs, {{calculated}} calculés d’après leurs tarifs",
      costWithoutPlan:
        "{{value}} au prix catalogue sont passés par des abonnements et ne sont pas inclus",
      answers: "Réponses reçues dans le chat",
      spendUsd:
        "Valeur catalogue à {{creditValue}} par crédit, pas d'encaissement",
      guestShare: "Dépensé par des visiteurs sans compte",
      freeShare: "Payé avec le quota mensuel gratuit",
      upstreamCostUsd: "Connu pour {{coverage}} de l’utilisation",
      marginUsd: "Valeur moins coût fournisseur, lignes avec coût uniquement",
      marginPct: "De la valeur dépensée avec données de coût",
    },
    chart: {
      creditsByDay: "Crédits par jour",
      costByDay: "Coût par jour",
      actor: "Crédits utilisés : comptes, invités et comptes supprimés",
      kind: "Dépense : quota gratuit vs crédits de packs",
      kindNote:
        "Les crédits de packs couvrent achats, abonnements et dotations admin.",
      cost: "Valeur dépensée vs coût fournisseur",
      costNote: "Le coût fournisseur n'existe que si le débit l'a enregistré.",
    },
    series: {
      users: "Comptes",
      guests: "Invités",
      free: "Quota gratuit",
      pack: "Crédits de packs",
      spendUsd: "Valeur dépensée",
      upstreamCostUsd: "Coût de l’IA",
    },
    breakdown: {
      deletedHint:
        "Le coût inclut les comptes supprimés, le nombre de personnes non",
      deletedPeopleHint:
        "Ouvrez une ligne pour voir qui c’est. Les comptes supprimés partagent une ligne : l’utilisation reste, la personne n’existe plus.",
      model: "Modèle",
      feature: "Fonction",
      provider: "Fournisseur",
      spender: "Personne",
      byModel: "Crédits par modèle",
      byFeature: "Crédits par fonction",
      byProvider: "Crédits par fournisseur",
      topSpenders: "Qui a utilisé le plus de crédits",
      topSpendersHint: "Ouvrez une ligne pour voir le compte ou l'invité.",
      drillHint: "Ouvrez une ligne pour affiner le rapport.",
    },
    column: {
      planValueUsd: "Par abonnement",
      answers: "Réponses",
      topModel: "Utilise surtout",
      last: "Dernière fois",
      credits: "Crédits",
      usd: "Valeur",
      costUsd: "Coût",
      marginPct: "Marge",
      spenders: "Personnes",
      guestShare: "Invités",
      freeShare: "Gratuit",
      transactions: "Débits",
    },
    label: {
      noModel: "Outils sans modèle",
      noFeature: "Non enregistré",
      noProvider: "Non enregistré",
      chat: "Chat",
      guest: "Invité {{id}}",
    },
    filter: {
      actor: "Consommateur",
      creditKind: "Crédits",
      model: "Modèle",
      feature: "Fonction",
      provider: "Fournisseur",
      notCounted: "non comptés",
    },
    empty: "Aucune dépense de crédits sur cette période.",
    findPerson: "Rechercher une personne",
    moreFilters: "Plus de filtres",
    fewerFilters: "Moins de filtres",
    includeInternal: "Inclure les admins",
  },
  enums: {
    actor: {
      all: "Tous",
      users: "Comptes",
      guests: "Invités",
      deleted: "Comptes supprimés",
    },
    creditKind: {
      all: "Tous les crédits",
      free: "Gratuits",
      pack: "Tous les packs",
      purchased: "Achetés",
      subscription: "Abonnement",
      grants: "Dotations",
    },
  },
};
