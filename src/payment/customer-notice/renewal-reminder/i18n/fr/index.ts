import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payments: "paiements",
  },
  run: {
    title: "Rappels de renouvellement",
    titleShort: "Rappels de renouvellement",
    description:
      "Envoie un e-mail aux abonnés Whop 3 jours avant le renouvellement, une fois par période. L'essai liste les abonnés concernés sans rien envoyer.",
    taskDescription:
      "Toutes les heures : prévenir les abonnés Whop 3 jours avant le renouvellement",
    endingPlans: "Formules payées en une fois",
    endingPlansHint:
      "Écrire aussi aux clients dont la formule se termine au lieu de se renouveler (UPI), avec un lien pour payer à nouveau",
    dryRun: "Essai",
    dryRunHint: "Lister les abonnés concernés sans rien envoyer",
    due: "À prévenir",
    sent: "Envoyés",
    steps: "Abonnements",
    submit: "Lancer les rappels",
    success: "Rappels vérifiés",
    nothing: "Aucun abonnement ne se renouvelle dans les 3 jours",
    nothingHint:
      "Les abonnements qui se renouvellent automatiquement sous 3 jours apparaissent ici.",
    subscription: "Abonnement",
    renewsAt: "Renouvellement le",
    outcomeLabel: "Résultat",
    outcome: {
      due: "À prévenir (essai)",
      sent: "Envoyé",
      alreadySent: "Déjà envoyé pour cette période",
      failed: "Échec de l'envoi, nouvel essai au prochain passage",
      noPayment: "Aucun paiement réglé trouvé",
    },
    errors: {
      validation: {
        title: "Requête invalide",
        description: "Vérifiez la saisie et réessayez",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connectez-vous en admin",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Réservé aux admins",
      },
      notFound: {
        title: "Introuvable",
        description: "Rien à rappeler",
      },
      server: {
        title: "Erreur serveur",
        description: "L'envoi des rappels a échoué",
      },
      network: {
        title: "Erreur réseau",
        description: "Serveur injoignable",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Un problème est survenu",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez d'abord vos modifications",
      },
      conflict: {
        title: "Conflit",
        description: "Un autre passage est en cours",
      },
    },
  },
};
