import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{model}} échoue chez {{provider}}",
    outageEvidence:
      "{{count}} requêtes ont échoué en {{hours}} heures, sans réponse terminée confirmée sur cette route.",
    outageConcurrency:
      "HTTP 429 en amont. La limite de requêtes simultanées est atteinte.",
    outageContext:
      "HTTP 400. La requête a dépassé la fenêtre de contexte du fournisseur.",
    outageWorker: "HTTP 546. Le fournisseur a atteint sa limite de processus.",
    outageStream:
      "La réponse du fournisseur s’est terminée par une erreur de flux.",
    outageHttp: "Le fournisseur a renvoyé HTTP {{status}}.",
    action: "Que faire",
    dailySpend: "Dépenses du jour",
    dailyCap: "Plafond quotidien",
    remaining: "Solde disponible",
    impact: "Conséquences",
    zone: "Fuseau horaire",
    creditAmount: "{{amount}} crédits",
    capHit: "La clé {{provider}} a atteint son plafond quotidien",
    lowBalance: "Le solde chez {{provider}} ne couvrait pas une requête",
    reached:
      "La clé {{provider}} a utilisé {{percent}} de son plafond quotidien de {{cap}}",
    statusCap:
      "À {{date}}, une requête a atteint le plafond du prestataire (429, api_key_usd_limit).",
    statusPayment:
      "À {{date}}, le prestataire a refusé la réservation de crédits pour une requête (402, insufficient_balance).",
    spent: "Dépenses enregistrées chez {{provider}} aujourd’hui : {{amount}}.",
    recorded: "Quota Gab utilisé aujourd’hui selon le registre : {{credits}}.",
    gab: "Gab /v1/credits au moment de l’alerte : {{total}} au total ({{plan}} mensuels + {{purchased}} achetés).",
    gabUnknown: "Gab /v1/credits indisponible au moment de l’alerte.",
    reported:
      "Solde signalé chez {{provider}} : {{available}} disponibles{{required}}.",
    required: " (la requête a demandé jusqu’à {{amount}})",
    unavailable: "indisponible",
    consequence:
      "Au plafond, le prestataire renvoie 429 jusqu’à 00:00 UTC. Les requêtes /v1 renvoient 503 model_overloaded et les échanges avec les modèles concernés échouent.",
    unexpected:
      "Aucun plafond quotidien n’est prévu pour cette clé dans PROVIDER_DAILY_CAPS. Supprimez le plafond dans le tableau de bord du prestataire.",
    raiseCap:
      "Relevez le plafond dans le tableau de bord du prestataire, puis mettez à jour PROVIDER_DAILY_CAPS ({{cap}} par jour actuellement) dans {{file}}.",
    compare:
      "Comparez la réservation de la requête avec le solde du compte. Vérifiez les crédits éligibles et les réservations en cours.",
    retry:
      "Les nouvelles requêtes évitent brièvement {{provider}}, puis retentent. Les modèles qui disposent d’une autre route l’utilisent. Les autres requêtes échouent sans frais.",
    topup:
      "Relevez le seuil et le montant de recharge automatique au-dessus de la plus grosse réservation, ou rechargez le compte.",
    checked: "Vérifié à {{date}}.",
    usage:
      "Dépenses enregistrées chez {{provider}} aujourd’hui : {{spent}} sur {{cap}} ({{percent}}).",
    ledger:
      "Le registre utilise le coût du prestataire, ou à défaut le tarif catalogue hors majoration. Le compteur du prestataire peut être en avance.",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "Fiabilité",
  },

  get: {
    title: "Fiabilité de l'API",
    titleShort: "Fiabilité API",
    description:
      "Taux de réussite, latence et types d'échec des requêtes /v1, par modèle et par clé API.",
    hours: "Période (heures)",
    since: "Depuis",
    empty: "Aucune requête /v1 sur cette période.",
    successRateHint:
      "Le taux de réussite exclut les erreurs côté client (requête invalide, clé manquante, crédits épuisés).",
    totals: {
      requests: "Requêtes",
      ok: "Réussies",
      successRate: "Taux de réussite",
      p50Ms: "p50 total",
      p95Ms: "p95 total",
      ttftP50Ms: "p50 premier token",
      ttftP95Ms: "p95 premier token",
      latency: "p50 / p95 total",
      firstToken: "p50 / p95 premier token",
      credits: "Crédits facturés",
    },
    sections: {
      models: "Par modèle",
      keys: "Par clé API",
      errors: "Échecs par type",
    },
    columns: {
      model: "Modèle",
      provider: "Fournisseur",
      key: "Clé API",
      user: "Compte",
      requests: "Requêtes",
      successRate: "Réussite",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 premier token",
      ttftP95Ms: "p95 premier token",
      retries: "Relances",
      topErrorClass: "Échec principal",
      status: "Statut",
      errorClass: "Type",
      errorCode: "Code",
      count: "Nombre",
      credits: "Crédits",
    },
    success: {
      title: "Rapport chargé",
      description: "Résultats /v1 pour la période choisie.",
    },
  },

  cleanup: {
    title: "Supprimer les anciens résultats /v1",
    titleShort: "Purge des résultats",
    description:
      "Supprime les lignes de résultats des requêtes /v1 plus anciennes que la durée de conservation.",
    taskName: "Purge des résultats /v1",
    taskDescription:
      "Chaque jour : supprime les lignes de résultats /v1 au-delà de la durée de conservation.",
    deleted: "Lignes supprimées",
    retentionDays: "Conservation (jours)",
    success: {
      title: "Purge terminée",
      description: "Les anciennes lignes de résultats ont été supprimées.",
    },
  },

  capAlert: {
    title: "Alerte plafond journalier fournisseur",
    titleShort: "Alerte plafond",
    description:
      "Prévient l'équipe ops par mail dès qu'une clé fournisseur atteint 80 % ou 100 % de son plafond de dépenses journalier. Un mail par fournisseur, seuil et jour UTC.",
    taskName: "Alerte plafond journalier fournisseur",
    taskDescription:
      "Toutes les 15 minutes : compare les dépenses du jour inscrites au registre, par fournisseur, au plafond journalier de sa clé.",
    alertsSent: "Alertes envoyées",
    providersChecked: "Fournisseurs vérifiés",
    success: {
      title: "Plafonds vérifiés",
      description:
        "Les dépenses des fournisseurs ont été comparées aux plafonds journaliers.",
    },
  },

  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez les valeurs et réessayez.",
    },
    network: {
      title: "Erreur réseau",
      description: "La requête n'a pas atteint le serveur.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous en tant qu'admin pour continuer.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Réservé aux admins.",
    },
    notFound: {
      title: "Introuvable",
      description: "Aucun résultat.",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de charger ou de modifier les résultats.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Un problème inattendu est survenu.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Conflit",
      description: "Les données ont changé entre-temps.",
    },
  },
  figures: {
    title: "Fiabilité de l'API",
    description:
      "Combien de requêtes API sont arrivées, combien ont réussi et combien de temps elles ont pris.",
    requests: "Requêtes API",
    successRate: "Requêtes API réussies",
    slowRequests: "95 % des requêtes API se terminent en",
    firstToken: "95 % des réponses de l'API commencent en",
    overTime: "Requêtes API dans le temps",
    byModel: "Requêtes API par modèle",
    succeeded: "Réussies",
    failed: "Échouées",
    callerError: "Erreur de l'appelant",
  },
};
