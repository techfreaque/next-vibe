import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  modelsNote:
    "{{total}} avec tous les fournisseurs. Les voix d’un même moteur comptent une fois.",
  get: {
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de requête invalides",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur",
      },
      unauthorized: {
        title: "Non autorisé",
        description:
          "Vous devez être connecté pour accéder aux compétences personnalisées",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Vous n'avez pas l'autorisation d'accéder à cette ressource",
      },
      notFound: {
        title: "Introuvable",
        description: "La ressource demandée est introuvable",
      },
      server: {
        title: "Erreur serveur",
        description:
          "Une erreur est survenue lors de la récupération des compétences",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
      conflict: {
        title: "Conflit",
        description: "Conflit avec l'état actuel",
      },
    },
  },
  title: "Vue d’ensemble de l’IA",
  description:
    "Voyez ce qui vous attend, qui utilise l’IA et ce qu’elle coûte.",
  models: "Modèles utilisables",
  providers: "Fournisseurs connectés",
  skills: "Compétences communautaires publiées",
  conversations: "Nouvelles discussions",
  reported: "Compétences signalées",
  clear: "Aucune compétence signalée.",
  unavailable: "État de la modération indisponible.",
  failed: "Impossible de charger l’activité IA.",
  moderation: "Modération",
  reportedTotal: "Compétences signalées : {{count}}",
  reviewSkills: "Examiner les compétences signalées",
  reviewChats: "Ouvrir la modération des conversations",
  conversationActivity: "Activité des discussions",
  needsYou: "À faire, dernières 24 heures",
  nothingToDo: "Tout fonctionne. Vous n’avez rien à faire.",
  noProvider: "Aucun fournisseur d’IA connecté",
  noProviderHint: "Connectez-en un pour que chacun puisse commencer.",
  openProviders: "Ouvrir les fournisseurs",
  providerHint: {
    key: "Saisissez une nouvelle clé.",
    balance: "Rechargez le solde.",
    account: "Vérifiez-y le solde et les limites de votre compte.",
  },
  failedAnswers: "Réponses en échec",
  failedAccount:
    "Un fournisseur refuse votre compte. Réponses en échec : {{count}}",
  failedAccountOf:
    "{{provider}} refuse votre compte. Réponses en échec : {{count}}",
  failedProviderUnknown:
    "Le fournisseur concerné n’a pas été enregistré. Vérifiez le solde chez chacun.",
  failedAgentAccount:
    "Un compte de programmation ne peut pas utiliser un modèle. Réponses en échec : {{count}}",
  failedNotSaved: "Réponses non enregistrées : {{count}}",
  openErrors: "Ouvrir les rapports d’erreurs",
  failedError: "Réponses terminées par une erreur : {{count}}",
  failedRefused:
    "Demandes refusées par les règles d’un fournisseur : {{count}}",
  failedMostly: "Surtout {{models}}.",
  failedLast: "Dernière fois : {{when}}.",
  moreToDo: "Autres points : {{count}}",
  openFailed: "Voir les réponses",
  openModels: "Ouvrir les modèles",
  failures: {
    days: "Les jours vont de minuit à minuit UTC, les heures sont affichées dans votre fuseau horaire.",
    title: "Réponses en échec",
    description:
      "Quelles réponses ont échoué, quand, avec quel modèle et pourquoi.",
    all: "Toutes",
    kind: "Ce qui s’est passé",
    kindHint: "Afficher seulement les réponses qui ont échoué ainsi.",
    at: "Heure",
    model: "Modèle",
    provider: "Fournisseur",
    reason: "Raison",
    total: "Échecs",
    last: "Dernière fois",
    byModel: "Par modèle",
    answers: "Les réponses",
    reasonsList: "Ce qui a échoué et pourquoi",
    next: "Étape suivante",
    shown: "Message affiché : « {{text}} »",
    advice: {
      agentAccount: "Connectez un compte dont l’abonnement comprend ce modèle.",
      errorLog: "Consultez les rapports d’erreurs de cette installation.",
      passed: "Cela passe tout seul.",
      account: "Vérifiez le solde et les limites chez le fournisseur.",
      otherModel: "Proposez un autre modèle.",
      wait: "Cela passe tout seul. Sinon, proposez un autre modèle.",
    },
    notRecorded: "Non enregistré",
    none: "Aucune réponse n’a échoué pendant cette période.",
    said: "Le fournisseur a écrit : « {{text}} »",
    kinds: {
      account: "Compte refusé",
      error: "Erreur",
      refused: "Demande refusée",
    },
    reasons: {
      agentStopped: "L’agent de programmation a été arrêté en pleine réponse.",
      planLimit:
        "L'abonnement de l'agent de programmation a atteint sa limite.",
      notInPlan:
        "Le compte de l'agent de programmation ne peut pas utiliser ce modèle.",
      account:
        "Le fournisseur a refusé votre compte, le plus souvent à cause du solde ou d’une limite.",
      paused:
        "Le fournisseur a suspendu ce groupe de modèles pour votre compte.",
      modelDown: "Le fournisseur n’a pas pu exécuter ce modèle.",
      busy: "Le fournisseur était surchargé.",
      connection: "La connexion au fournisseur a été coupée.",
      empty: "Le modèle s’est arrêté sans rien écrire.",
      outputLimit: "Le modèle a épuisé sa longueur avant d’écrire une réponse.",
      invalid: "Le fournisseur a rejeté la demande comme non valide.",
      refused: "Le fournisseur a refusé la demande selon ses propres règles.",
      notSaved:
        "La réponse n’a pas pu être enregistrée dans la base de données.",
      timeout: "Le fournisseur a mis trop de temps à répondre.",
      restart: "Le serveur s’est arrêté ou a redémarré pendant la réponse.",
      unknown: "Le fournisseur n’a donné aucune raison.",
    },
  },
};
