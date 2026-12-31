import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
  models: "Modèles au catalogue",
  providers: "Fournisseurs de modèles",
  skills: "Compétences communautaires publiées",
  conversations: "Nouvelles conversations",
  reported: "Compétences signalées",
  clear: "Aucune compétence signalée.",
  unavailable: "État de la modération indisponible.",
  failed: "Impossible de charger l’activité IA.",
  moderation: "Modération",
  reportedTotal: "Compétences signalées : {{count}}",
  reviewSkills: "Examiner les compétences signalées",
  reviewChats: "Ouvrir la modération des conversations",
  conversationActivity: "Activité des conversations",
  needsYou: "À faire",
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
    "Réponses interrompues car un fournisseur refuse votre compte : {{count}}",
  failedError: "Réponses terminées par une erreur : {{count}}",
  failedErrorHint:
    "Le journal des erreurs indique la cause. Si cela continue, proposez un autre modèle.",
  otherModels: "Autres modèles",
  openErrorLog: "Ouvrir le journal des erreurs",
  failedRefused:
    "Demandes refusées par les règles d’un fournisseur : {{count}}",
  failedRefusedHint: "Proposez un autre modèle pour ces demandes.",
  openModels: "Ouvrir les modèles",
};
