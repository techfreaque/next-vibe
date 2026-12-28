import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/fr";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "leads",
    analytics: "analytique",
  },
  get: {
    title: "D’où viennent vos clients",
    titleShort: "Origine des clients",
    description:
      "Voyez comment les visiteurs vous ont trouvé et quelles sources ont amené de nouveaux clients payants.",
    response: {
      window: "Période",
      kpis: "Chiffres clés",
      trend: "Tendance",
      breakdown: "Ventilation",
      agents: "Agents",
      browserLanguagesLast30Days: "Langues du navigateur (30 derniers jours)",
      coverage: "Couverture du suivi",
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Connectez-vous en tant qu'admin.",
      },
      validation: {
        title: "Filtres invalides",
        description: "Vérifiez la période et les valeurs des filtres.",
      },
      server: {
        title: "Impossible de charger le rapport",
        description: "Rechargez le rapport sur l’origine des clients.",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Un problème est survenu.",
      },
      network: {
        title: "Erreur réseau",
        description: "Serveur injoignable.",
      },
      forbidden: { title: "Accès refusé", description: "Réservé aux admins." },
      notFound: {
        title: "Introuvable",
        description: "Aucune donnée de rapport.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Appliquez ou annulez vos modifications de filtres.",
      },
      conflict: {
        title: "Conflit",
        description: "Les données ont changé. Rechargez.",
      },
    },
    success: {
      title: "Rapport prêt",
      description: "Rapport d'acquisition chargé.",
    },
  },
  widget: {
    firstPayments: "Premiers paiements",
    retry: "Réessayer",
    noActivity: "Aucune activité sur cette période",
    clearFilters: "Effacer les filtres",
    showLast90Days: "Voir les 90 derniers jours",

    revenue: "Revenus",
    humanVisits: "Visites humaines",
    botVisits: "Visites de bots",
    botVisitsHint: "{{count}} visites de bots",
    unknownLeadsHint: "{{count}} de plus sans user agent (inconnu)",
    botsTitle: "Leads bots",
    botsSubtitle:
      "Robots, aperçus de liens et scripts. Cliquez sur une barre pour voir ses leads.",
    loading: "Chargement du rapport d'acquisition...",
    pageSubtitle:
      "Le tableau indique d’où viennent les clients qui ont payé pour la première fois aux dates choisies.",
    coverage:
      "Les visites sont suivies depuis le {{date}}. Les leads plus anciens comptent, mais sans visites.",
    botShareHint: "{{percent}} des nouveaux leads",
    leadsTitle: "Leads humains",
    leadsSubtitle:
      "Nouveaux leads humains. Cliquez sur une barre pour voir ses leads.",
    visitsTitle: "Visites suivies",
    visitsSubtitle: "Arrivées suivies. Humains vs leads classés comme bots.",
    conversionsTitle: "Inscriptions et payants",
    conversionsSubtitle: "Selon le jour où chaque étape a eu lieu.",
    breakdownTitle: "Origine des clients et premiers paiements",
    breakdownSubtitle:
      "Les sources sont classées par nombre de prospects. Les premiers paiements comptent les clients qui ont payé pour la première fois sur la période.",
    agentsTitle: "Qui se présente",
    agentsSubtitle: "Famille d'agent déduite du user agent.",
    browserLanguagesTitle: "Langues du navigateur (30 derniers jours)",
    browserLanguagesSubtitle:
      "Langue principale du navigateur des leads hors bots, indépendamment de la locale d'URL.",
    filtersTitle: "Segment",
    filtersSubtitle: "Affine chaque chiffre de cette page.",
    apply: "Appliquer",
    empty: "Aucun lead sur cette période.",
    emptyHint: "Choisissez une autre période ou retirez un filtre.",
    visitorToSignup: "Visiteur vers inscription",
    automatedSignups: "Inscriptions automatisées",
    automatedSignupsHint:
      "Comprises dans les inscriptions. De nombreux comptes en une heure avec le même navigateur obsolète, sans aucune activité sur la page",
    bridgeWithoutAutomated:
      "La comparaison ne tient pas compte des inscriptions automatisées.",
    visitorToSignupHint:
      "Inscriptions hors automatisées, divisées par les visites humaines",
    visitorToSignupNoVisits: "Aucune visite enregistrée sur cette période",
    botsExcludedChip: "{{count}} visites de bots exclues",
    coverageUnknownChip:
      "{{percent}} source inconnue ({{unknown}} sur {{total}} inscriptions)",
    coverageFullChip: "100% attribué",
    coverageNoSignupsChip: "Aucune inscription sur cette période",
    completeDaysCaption: "{{days}} jours complets, alignés par jour",
    todayPaceLabel: "Aujourd'hui ({{day}} jusqu'à {{time}} UTC)",
    todayPaceHeadline: "{{signups}} inscriptions, {{payers}} premiers payeurs",
    todayPaceDetail:
      "Hier aux mêmes heures : {{signups}} inscriptions, {{payers}} premiers payeurs",
    todayPaceOpen: "Voir aujourd'hui",
    answerZero:
      "Aucune inscription ni premier paiement sur cette période (0 également sur la période précédente).",
    answerZeroNoPrior:
      "Aucune inscription ni premier paiement sur cette période.",
    answerFromZero:
      "{{signups}} inscriptions (contre 0 avant) et {{payers}} premiers payeurs sur cette période.",
    answerUp:
      "{{signups}} inscriptions (+{{change}} par rapport à {{prior}}) et {{payers}} premiers payeurs (contre {{priorPayers}}).",
    answerDown:
      "{{signups}} inscriptions (-{{change}} par rapport à {{prior}}) et {{payers}} premiers payeurs (contre {{priorPayers}}).",
    answerSteady:
      "{{signups}} inscriptions (stable par rapport à {{prior}}) et {{payers}} premiers payeurs (contre {{priorPayers}}).",
    answerCurrent:
      "{{signups}} inscriptions et {{payers}} premiers payeurs sur cette période.",
    whyTitle: "Pourquoi cela a changé",
    whySubtitle:
      "Décomposition exacte de la variation entre volume de trafic et taux de conversion, plus contribution par source.",
    bridgeTitle: "Pont trafic vs conversion",
    bridgePrior: "Période précédente",
    bridgeTraffic: "Effet du volume de trafic",
    bridgeTrafficDetail: "{{visitDelta}} visites au taux précédent de {{rate}}",
    bridgeConversion: "Effet du taux de conversion",
    bridgeConversionDetail: "Taux passé à {{rate}} sur {{visits}} visites",
    bridgeCurrent: "Période actuelle",
    bridgeFormula:
      "{{prior}} {{traffic}} {{conversion}} = {{current}} inscriptions",
    bridgeUnavailableCoverage:
      "Le suivi des visites commence le {{date}}, le pont est disponible une fois les deux périodes couvertes.",
    bridgeUnavailableZero:
      "Les visites humaines sont à 0 sur au moins une période, impossible de calculer le pont.",
    bridgeUnavailableNoPrior:
      "Sélectionnez une période avec comparaison précédente pour calculer le pont.",
    contributionTitle: "Contribution par source",
    contributionSubtitle:
      "Variation des inscriptions par source, classée par impact",
    contributionEmpty: "Aucune variation par source sur cette période.",
    contributionRate: "{{rate}} conv.",
    signalsTitle: "Actions recommandées",
    signalsSubtitle: "{{matched}} sur {{checked}} règles déclenchées",
    signalsEmptyTitle: "Aucun signal déclenché ({{checked}} règles vérifiées)",
    signalsEmptyDetail:
      "Les règles surveillent les sources créateur ou campagne avec 30+ inscriptions et 0 payeur, les hausses de 50%+ (30+ inscriptions), les baisses de 10%+ (20+ inscriptions), une couverture sous 70% et les nouvelles sources à 10+ inscriptions.",
    signalCreatorTitle:
      "{{source}} : {{signups}} inscriptions, 0 premier payeur",
    signalCreatorDetail:
      "{{visits}} visites humaines et {{signups}} inscriptions sans premier paiement.",
    signalCreatorRule:
      "Règle : Source créateur ou campagne avec 30+ inscriptions et 0 payeur",
    signalSurgeTitle: "{{source}} en hausse de {{percent}}",
    signalSurgeDetail:
      "{{signups}} inscriptions contre {{prior}} avant ({{payers}} premiers payeurs).",
    signalSurgeRule: "Règle : Source en hausse de 50%+ avec 30+ inscriptions",
    signalDropTitle: "{{source}} en baisse de {{percent}}",
    signalDropDetail:
      "{{signups}} inscriptions contre {{prior}} avant ({{payers}} premiers payeurs).",
    signalDropRule: "Règle : Source en baisse de 10%+ avec 20+ inscriptions",
    signalCoverageTitle: "{{percent}} des inscriptions sans source connue",
    signalCoverageDetail:
      "{{unknown}} sur {{total}} inscriptions n'ont pas de source externe attribuée.",
    signalCoverageRule: "Règle : Couverture des sources connues sous 70%",
    signalNewTitle: "Nouvelle source : {{source}} ({{signups}} inscriptions)",
    signalNewDetail:
      "{{signups}} inscriptions (0 sur la période précédente) et {{payers}} premiers payeurs.",
    signalNewRule: "Règle : Nouvelle source avec 10+ inscriptions",
    signalOpenSignups: "Voir {{count}} inscriptions",
    signalOpenPayers: "Voir {{count}} payeurs",
    moreBreakdowns: "Autres ventilations",
    peakDayChip: "Pic : {{date}} ({{count}})",
  },
};
