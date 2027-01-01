import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  get: {
    title: "Encaissements",
    titleShort: "Encaissements",
    description:
      "Consultez les encaissements, les remboursements et le solde par jour ou par mois. Retrouvez le revenu récurrent en fin de période.",
    tags: {
      revenue: "revenus",
      mrr: "MRR",
    },
    fields: {
      kind: {
        label: "Type",
        description:
          "Packs de crédits, nouveaux abonnements, renouvellements ou tout",
      },
      provider: {
        label: "Prestataire",
        description: "Uniquement les paiements via ce prestataire",
      },
      currency: {
        label: "Devise",
        description:
          "Uniquement les paiements dans cette devise (USD, EUR, PLN)",
      },
      plan: {
        label: "Offre",
        description: "Uniquement les paiements et abonnements de cette offre",
      },
      includeInternal: {
        label: "Inclure les comptes admin",
        description: "Compter aussi les paiements des comptes admin",
      },
    },
    response: {
      window: "Période",
      appliedFilters: "Filtres appliqués",
      kpis: "Chiffres clés",
      revenueByKind: "Revenus par type",
      revenueByProcessor: "Revenus par prestataire",
      subscriptionFlow: "Abonnements nouveaux vs résiliés",
      byPlan: "Par offre ou produit",
      byCurrency: "Par devise",
      byProcessor: "Par prestataire",
      recentPayments: "Paiements récents",
      fxRates: "Taux de change vers USD",
    },
    errors: {
      validation: {
        title: "Filtres invalides",
        description: "Vérifiez la période et les filtres, puis réessayez.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connectez-vous en admin pour voir les revenus.",
      },
      forbidden: {
        title: "Réservé aux admins",
        description: "Seuls les admins voient les revenus.",
      },
      notFound: {
        title: "Aucun résultat",
        description: "Aucun paiement pour cette requête.",
      },
      server: {
        title: "Échec du rapport",
        description: "Impossible de générer le rapport de revenus. Réessayez.",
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
      description: "Revenus chargés",
    },
  },
  widget: {
    retainedOriginalFees: "Frais initiaux conservés",
    originalAmount: "Montant d’origine",
    blendedRate: "Taux moyen en USD",
    scheduledChurn: "Départs avec résiliations programmées",
    retainedAfter30Days: "Toujours actifs après 30 jours",
    checkoutConversion: {
      title: "Conversion des paiements Whop par appareil",
      hint: "Seul le premier passage en caisse Whop par acheteur et par jour UTC compte. Un paiement est comptabilisé si Whop le confirme sous {{hours}} heures. La période sélectionnée et la précédente couvrent tous les achats Whop.",
      device: "Appareil",
      noComparison: "Aucune période de comparaison",
      counts: "{{paid}} payés / {{opened}} ouverts",
      devices: {
        mobile: "Mobile",
        desktop: "Ordinateur",
        tablet: "Tablette",
        unknown: "Inconnu",
      },
    },
    costs: {
      title: "Encaissements par prestataire de paiement",
      subtitle:
        "Suivez les encaissements, les remboursements, les rétrofacturations, les frais et le solde conservé.",
      totalFees: "Frais de paiement",
      disputeFeeAmount: "Frais de litige et d’alerte {{amount}}",
      processingFees: "Frais de transaction",
      processingFeesHint: "Frais sur chaque vente : {{rate}} du brut",
      disputeCosts: "Coûts des litiges",
      disputeCostsHint:
        "Frais d'alerte et de litige, remboursements sur alerte et rétrofacturations perdues : {{rate}} du brut",
      disputeFees: "Frais de litige et d'alerte",
      alertRefunds: "Remboursements après alerte de litige",
      chargebacks: "Rétrofacturations perdues",
      otherRefunds: "Remboursements clients et autres",
      afterFees: "Net après frais",
      afterFeesHint:
        "Brut moins remboursements, frais du prestataire et rétrofacturations perdues",
      footer:
        "Les frais et les débits liés aux litiges proviennent d’écritures vérifiées. Les frais conservés sont compris dans les frais de traitement.",
      givenBack: {
        title: "Frais sur l'argent rendu",
        month: "Mois",
        cause: "Cause",
        keptFees: "Frais conservés après remboursement",
        total: "Frais au total",
        note: "Paiements remboursés ou perdus en litige sur la période, classés par le mois où l'argent est parti. Les écritures anciennes n'indiquent pas le type de frais.",
        kinds: {
          payment_processing_fixed_fee: "Montant fixe par paiement",
          payment_processing_percentage_fee: "Frais de base par carte",
          whop_processing_fee: "Frais de traitement Whop",
          fraud_prevention_fee: "Contrôle antifraude",
          fx_percentage_fee: "Conversion de devise",
          billing_percentage_fee: "Frais de facturation",
          orchestration_percentage_fee: "Frais d'acheminement du paiement",
          cross_border_percentage_fee: "Frais de carte étrangère",
          sales_tax_fee: "Frais de taxe sur les ventes",
          three_ds_fixed_fee: "Frais 3D Secure",
          dispute_alert_fee: "Frais d'alerte bancaire",
          payment_dispute_fee: "Frais de litige",
          notStored: "Type non enregistré",
        },
      },
      movement: "Mouvement",
      currentPeriod: "Période en cours",
      priorPeriod: "Période précédente",
      protectiveRefunds: "Remboursements préventifs pour fraude",
      refundFees: "Frais de remboursement",
      eventCount: "Nombre {{count}}",
      unavailable: "Indisponible",
      retainedFees: "Frais initiaux conservés : {{amount}}",
      deletedCustomer: "Compte client supprimé",
    },
    answer: "Les encaissements nets de la période s’élèvent à {{amount}}.",
    loadingReport: "Chargement du rapport des recettes…",
    operatingTitle: "Combien avons-nous encaissé ?",
    currencyBasis: "Montants approximatifs en USD",
    today: "Revenu net du jour",
    todayInProgress: "La journée est encore en cours.",
    collectionsTrend: "Évolution des encaissements et remboursements",
    collectionsTrendHint:
      "Paiements, remboursements et encaissements nets par date de comptabilisation.",
    showMetrics: "Plus d’indicateurs",
    hideMetrics: "Moins d’indicateurs",
    emptyHint:
      "Modifiez les dates ou retirez un filtre pour élargir le rapport.",
    filterDisclosure: "Filtres",
    extra: {
      grossHint: "Abonnements {{subs}} · packs {{packs}} · env. USD",
      newSubsHint:
        "Abonnements démarrés sur la période · {{count}} premiers paiements",
      churn30Hint: "Terminés sur la période · attrition 30 jours {{rate}}",
      notLoaded: "Rapport non chargé. Actualisez pour réessayer.",
      firstPayments: "Premiers paiements d’abonnement",
      openAll: "Ouvrir tous les paiements",
      churnChart: "Attrition sur 30 jours",
      churnNote:
        "Parmi toutes les personnes ayant eu un abonnement payant pendant ces 30 jours. Les remboursements préventifs et les litiges sont exclus.",
      kindPack: "Pack de crédits",
      kindNew: "Premier paiement d’abonnement",
      kindRenewal: "Renouvellement",
      paid: "Payés",
      subscriptionNote:
        "Les chiffres d’abonnement ignorent les filtres type et devise.",
      netHint:
        "Montant brut moins les remboursements, les frais enregistrés et les rétrofacturations perdues.",
      mrrHint:
        "Abonnements payés en fin de période, hors paiements remboursés. Les paiements annuels sont répartis sur 12 mois.",
      mrrChart: "MRR dans le temps",
      mrrNote: "Revenu récurrent des abonnements actifs à chaque instant.",
      churnRate: "{{rate}} des abonnements actifs en début de période",
      seriesMrr: "MRR",
      seriesActive: "Abonnements actifs",
      packUnknown: "Pack de crédits, taille non enregistrée",
      filterIgnored: "Non concerné par les filtres type et devise",
      processorAll: "Tous les prestataires",
      currencyAll: "Toutes les devises",
    },
    group: {
      money: "Argent",
      customers: "Clients et abonnements",
      volume: "Volume de paiements",
    },
    kpi: {
      grossRevenueUsd: "Encaissements bruts",
      netRevenueUsd: "Encaissements nets",
      refundsUsd: "Remboursements",
      mrrUsd: "MRR",
      payingCustomers: "Clients payants",
      activeSubscriptions: "Abonnements actifs",
      newSubscriptions: "Nouveaux abonnements",
      churnedSubscriptions: "Résiliés",
      renewals: "Renouvellements",
      packPurchases: "Achats de packs",
      disputes: "Litiges",
      failedPayments: "Paiements échoués",
    },
    hint: {
      grossRevenueUsd: "Paiements reçus avant remboursements",
      netRevenueUsd: "Brut moins remboursements de la période",
      refundsUsd: "Remboursements réussis datés de la période sélectionnée",
      mrrUsd: "Abonnements actifs en fin de période, annuel / 12",
      payingCustomers: "Comptes avec au moins un paiement encaissé",
      activeSubscriptions: "En cours en fin de période",
      newSubscriptions: "Abonnements démarrés sur la période",
      churnedSubscriptions: "Abonnements terminés sur la période",
      renewals: "Paiements de renouvellement encaissés",
      packPurchases: "Paiements de packs de crédits encaissés",
      disputes: "Rétrofacturations ouvertes sur la période",
      failedPayments: "Paiements échoués sur la période",
    },
    chart: {
      kind: "Revenus par type",
      processor: "Revenus par prestataire",
      flow: "Abonnements : nouveaux vs résiliés",
    },
    series: {
      pack: "Packs de crédits",
      newSubscription: "Nouveaux abonnements",
      renewal: "Renouvellements",
      new: "Nouveaux",
      churned: "Résiliés",
    },
    breakdown: {
      byPlan: "Par offre ou produit",
      byCurrency: "Par devise",
      byProcessor: "Par prestataire",
      recent: "Paiements récents",
      recentHint:
        "Cliquez sur un paiement pour l’ouvrir dans les transactions du prestataire.",
      drillHint: "Cliquez sur une ligne pour filtrer le rapport.",
      plan: "Offre ou produit",
      currency: "Devise",
      processor: "Prestataire",
      payment: "Paiement",
    },
    column: {
      revenueUsd: "Revenu",
      amount: "Montant d'origine",
      payments: "Paiements",
      customers: "Clients",
      failed: "Échoués",
      refundsUsd: "Remboursé",
      usd: "USD",
    },
    label: {
      creditPack: "Pack de crédits ({{credits}})",
      creditPackLarge: "Pack de crédits (2 500)",
      pack: "Pack de crédits",
      newSubscription: "Nouvel abonnement, offre non enregistrée",
      renewal: "Renouvellement, offre non enregistrée",
      rate: "1 {{currency}} = {{rate}} USD",
    },
    fxNote:
      "Les montants Whop sont convertis au taux BCE enregistré à la date du mouvement. Chaque devise affiche le taux moyen pondéré de la période choisie.",
    subscriptionNote:
      "Les chiffres d'abonnement suivent uniquement les filtres prestataire et offre.",
    filter: {
      kind: "Type",
      provider: "Prestataire",
      currency: "Devise",
      plan: "Offre",
      internal: "Admins inclus",
    },
    empty: "Aucun encaissement ni remboursement sur cette période",
    includeInternal: "Inclure les admins",
    answerZeroBoth:
      "Aucun paiement encaissé sur cette période (période précédente également à {{prior}}).",
    answerZeroNoPrior: "Aucun paiement encaissé sur cette période.",
    answerZeroFromPrior:
      "Aucun paiement encaissé sur cette période, en baisse par rapport à {{prior}} avant.",
    answerFromZero:
      "{{current}} encaissés net sur cette période (contre {{prior}} avant).",
    answerUp:
      "{{current}} encaissés net, en hausse de {{change}} par rapport à {{prior}} avant.",
    answerDown:
      "{{current}} encaissés net, en baisse de {{change}} par rapport à {{prior}} avant.",
    answerSteady:
      "{{current}} encaissés net, stable par rapport à {{prior}} avant.",
    preset7d: "7 derniers jours",
    preset30d: "30 derniers jours",
    presetThisMonth: "Ce mois",
    preset90d: "90 j",
    exportCsv: "Exporter CSV",
    copyCsv: "Copier CSV",
    copiedCsv: "CSV copié",
    copyFailed: "Impossible de copier le CSV",
    widenTo90Days: "Élargir à 90 jours",
    resetFilters: "Réinitialiser les filtres",
    todayPaceLabel: "Aujourd'hui ({{day}} jusqu'à {{time}} UTC)",
    todayPaceHeadline: "{{net}} net en {{count}} paiements",
    todayPaceDetail:
      "Brut {{gross}}, remboursements {{refunds}} (dont {{protective}} à titre préventif)",
    todayPaceOpen: "Voir aujourd'hui",
    recurring: {
      refundCohort:
        "Remboursements client sur {{count}} paiements sur {{base}}",
      refundCohortRule:
        "Affiché à partir de {{rate}} des paiements de cette période.",
      refundCohortRate:
        "{{rate}} des paiements de cette période ont fait l’objet d’un remboursement client.",
      opening: "En cours au début",
      new: "Nouveaux abonnements payants",
      reactivated: "Reprises de paiement",
      expansion: "Tarif mensuel en hausse",
      contraction: "Tarif mensuel en baisse",
      left: "Autres abonnements terminés",
      paymentFailed: "Paiement échoué",
      protective: "Remboursements préventifs et litiges",
      moved: "Changement de prestataire de paiement",
      closing: "En cours à la fin",
      scheduled: "Déjà résiliés",
      transferIn: "Entrés dans cette sélection",
      transferOut: "Sortis de cette sélection",
      staying: "Sans résiliation prévue",
      endsBy: "Le dernier prend fin au plus tard le {{date}}",
      basis:
        "Revenu mensuel des abonnements en dollars US approximatifs. Le prix payé tient compte des remises et précède les frais de traitement. Un paiement annuel est réparti sur douze mois. Les taxes comptabilisées à part et les packs de crédits sont exclus.",
      customerNoReason: "Le client a résilié sans préciser le motif",
      refunded: "Remboursé",
      expired: "Période payée arrivée à échéance",
      details: "Abonnements de cette ligne · {{count}}",
      churnObserved:
        "Partis ces 30 derniers jours : {{rate}} ({{count}} sur {{base}})",
      churnScheduled:
        "Partis ou déjà résiliés : {{rate}} ({{count}} sur {{base}})",
      smallSample: "Peu de clients",
      cohorts: "Toujours payants après 30 jours, par semaine de souscription",
      cohortPending: "Trop tôt pour le savoir ({{base}} inscriptions)",
      cohortRetained: "{{count}} sur {{base}} sont restés",
      renewals: "Premiers renouvellements à venir",
      renewalCounts:
        "Prochains {{days}} jours : {{count}} prévus, {{scheduled}} déjà résiliés",
      sampleSizes: "Nombre de personnes par point",
      sample: "{{rate}} · {{base}} personnes",
    },
    whyMrrTitle: "Pourquoi le revenu mensuel des abonnements a changé",
    whyMrrSubtitle:
      "Abonnements payants démarrés, terminés ou toujours en cours",
    mrrOpening: "MRR d'ouverture",
    mrrNew: "Nouveaux abonnements ({{count}})",
    mrrExpansion: "Expansion ({{count}})",
    mrrContraction: "Contraction ({{count}})",
    mrrChurned: "Résiliations ({{count}})",
    mrrClosing: "MRR de clôture",
    mrrNoMovement: "Aucun mouvement de MRR sur cette période.",
    cancellationsTitle: "Pourquoi les abonnements ont pris fin",
    cancellationsEmpty: "Aucune annulation d'abonnement sur cette période.",
    cancellationCount: "{{count}} annulés",
    cancellationUnspecified: "Aucun motif indiqué",
    needsYouTitle: "À vérifier ici",
    needsYouSubtitle: "{{count}} points à vérifier",
    needsYouEmptyTitle: "Rien ne nécessite votre attention sur cette période",
    needsYouEmptyDetail:
      "Litiges, renouvellements échoués ou en délai de grâce, remboursements au-dessus de 5% et résiliations vérifiés.",
    attentionDisputesTitle: "{{count}} litiges ouverts",
    attentionDisputesDetail:
      "Les litiges ouverts sur la période demandent une vérification.",
    attentionDisputesRule: "Règle : Tout litige ouvert sur la période",
    attentionDisputesAction: "Ouvrir les paiements",
    attentionFailedTitle: "{{failed}} paiements échoués",
    attentionFailedWithGraceTitle:
      "{{failed}} paiements échoués, {{grace}} en délai de grâce",
    attentionFailedDetail:
      "Des paiements ou renouvellements échoués risquent de couper l'accès.",
    attentionFailedRule:
      "Règle : Paiements échoués ou renouvellements en délai de grâce",
    attentionFailedAction: "Voir les échecs",
    attentionRefundsTitle: "Remboursements à {{amount}}",
    attentionRefundsDetail:
      "Le taux de remboursement est de {{rate}} du brut sur cette période.",
    attentionRefundsRule: "Règle : Taux de remboursement d'au moins 5% du brut",
    attentionRefundsAction: "Voir les remboursements",
    attentionChurnTitle: "{{count}} abonnements terminés",
    attentionChurnDetail:
      "Vérifiez les abonnements terminés et les motifs d'annulation.",
    attentionChurnRule: "Règle : Abonnements terminés sur la période",
    attentionChurnAction: "Voir les annulés",
    planAll: "Tous les plans",
    customDates: "Dates personnalisées",
  },
  enums: {
    kind: {
      all: "Tout",
      pack: "Packs",
      newSubscription: "Premiers paiements",
      renewal: "Renouvellements",
    },
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "En attente",
      processing: "En cours",
      succeeded: "Réussi",
      failed: "Échoué",
      canceled: "Annulé",
      refunded: "Remboursé",
      expired: "Expiré",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
  },
};
