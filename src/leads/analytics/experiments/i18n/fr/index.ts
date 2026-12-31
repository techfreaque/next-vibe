import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    experimentPrimary: "Résultat du test par variante",
  },
  tags: {
    leads: "leads",
    analytics: "analytics",
    experiments: "experiments",
  },
  enums: {
    experiment: {
      all: "Toutes les expériences",
      modelStarterV1: "Prompts de départ modèle (v1)",
      pricingGuestSignupV1: "Carte invité tarifs (v1)",
      lowCreditPackNudgeV1: "Rappel pack solde bas (v1)",
      guestCreditWallV1: "Aide au plafond crédits invité (v1)",
    },
    gateStatus: {
      underpowered: "Échantillon insuffisant",
      instrumentationAlert: "Alerte mesure",
      winner: "Gagnant",
      retire: "Arrêter",
      keepRunning: "Poursuivre",
    },
  },
  get: {
    title: "Expériences de croissance",
    titleShort: "Expériences",
    description:
      "Suivi quotidien et cumulé des expériences actives : expositions humaines, clics CTA, résultats matures, test SRM et intervalles à 95 %.",
    fields: {
      experiment: {
        label: "Expérience",
        description: "Consultez tous les tests ou choisissez-en un.",
      },
      startedAt: {
        label: "Début du rapport (UTC)",
        description: "Saisissez une date et une heure UTC au format ISO 8601.",
      },
    },
    response: {
      startedAt: "Lancement (UTC)",
      queriedAt: "Consulté (UTC)",
      experiments: "Résumé des expériences",
      daily: "Ventilation quotidienne UTC",
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Connectez-vous en tant qu'administrateur.",
      },
      validation: {
        title: "Paramètres invalides",
        description:
          "Saisissez une date et une heure valides au format ISO 8601, par exemple 2026-11-28T01:19:00Z.",
      },
      server: {
        title: "Échec du rapport",
        description: "Impossible de calculer le rapport des expériences.",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Erreur inattendue lors du chargement des résultats.",
      },
      network: {
        title: "Erreur réseau",
        description: "Serveur inaccessible.",
      },
      forbidden: {
        title: "Accès interdit",
        description: "Accès administrateur requis.",
      },
      notFound: {
        title: "Aucune donnée",
        description: "Aucune donnée trouvée pour cette requête.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Appliquez ou annulez les filtres.",
      },
      conflict: {
        title: "Conflit",
        description: "Les données ont changé. Actualisez le rapport.",
      },
    },
    success: {
      title: "Expériences chargées",
      description: "Métriques calculées.",
    },
  },
  widget: {
    loading: "Chargement des métriques...",
    dailyTitle: "Détail quotidien (UTC)",
    colExperiment: "Expérience",
    colArm: "Variante",
    colDay: "Jour UTC",
    colCrossovers: "Croisements",
    colModelUse24h: "Usage modèle 24h",
    colChat24h: "Premier chat 24h",
    colPackRefunds: "Remboursements packs",
    metric: "Indicateur",
    sampleSize: "Échantillon exploitable",
    gate: "Décision statistique",
    liftLabel: "Groupe test moins groupe témoin",
    intervalLabel: "Intervalle de confiance à 95 %",
    noInterval: "Données insuffisantes",
    unavailable: "Indisponible",
    armDetails: "Détail des groupes",
    srmLabel: "Répartition du trafic humain (valeur p)",
    dailySignups: "Inscriptions observées dans les 7 jours",
    dailyPackBuyers: "Acheteurs de packs observés",
    colRaw: "Toutes les expositions",
    colHuman: "Expositions à des personnes",
    colClicks: "Clics sur le bouton",
    colMature24h: "Suivi complet sur 24 h",
    colMature7d: "Suivi complet sur 7 jours",
    colSignups7d: "Inscriptions (7 jours complets / observées)",
    colPackBuyers: "Acheteurs de packs (7 jours complets / observés)",
    colPaidObs: "Utilisateurs payants observés",
    colPackNetUsd: "Revenu net des packs (USD)",
    empty: "Aucune exposition pour les jours de cette période.",
    intervalRange: "De {{low}} à {{high}}",
    percentagePoints: "{{value}} pt",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "Témoin",
      treatment: "Test",
    },
    lifecycle: {
      active: "En cours",
      ended: "Terminé",
      pending_approval: "En attente d’approbation",
    },
    primaryMetric: {
      usedModel24h: "Utilisation du modèle dans les 24 h",
      signedUp7d: "Inscription dans les 7 jours",
      netPackRevenue7dUsd:
        "Revenu net des packs par participant sur 7 jours (USD)",
    },
  },
};
