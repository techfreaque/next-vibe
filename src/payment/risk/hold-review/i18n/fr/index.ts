import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Règles de paiement Whop",
  description:
    "Vérifiez quand Whop bloque un paiement, demande une authentification 3D Secure ou met un paiement en attente pour contrôle.",
  preAuthorizationOnly: "Uniquement les règles avant autorisation",
  cardReviewOnly:
    "Uniquement la règle de contrôle des paiements par carte admissibles",
  tag: "Risque de paiement",
  apply: "Appliquer chez Whop",
  applyHelp:
    "Désactivé : afficher les changements. Activé : créer ou mettre à jour les règles.",
  submit: "Vérifier les règles",
  environment: "Environnement Whop",
  applied: "Appliqué",
  watchedEmails: "Comptes surveillés (carte enregistrée)",
  rules: "Règles",
  rule: {
    name: "Règle",
    action: "Action",
    conditions: "Conditions",
    change: "Changement",
    status: "Statut chez Whop",
    ruleId: "ID de règle",
    error: "Erreur",
  },
  change: {
    create: "Créer",
    replace: "Mettre à jour",
    unchanged: "À jour",
  },
  yes: "Oui",
  no: "Non",
  done: "Règles vérifiées.",
  hold: "Paiement en attente de contrôle",
  decision: {
    capture: "Encaisser",
    void: "Annuler",
    review: "Mettre en attente pour examen",
  },
  reason: {
    highRiskOffer: "Refusé avant le débit : risque élevé",
    score: "Score de risque",
    checkoutPolicy: "Politique de paiement par carte",
    scoringFailed: "Échec de l’évaluation du risque",
    noCheckout: "Paiement introuvable",
  },
  outcome: {
    pending: "En attente de Whop",
    held: "En attente d’examen manuel",
    captured: "Encaissé",
    voided: "Annulé, rien débité",
    capturedBeforeVoid: "Encaissé avant notre annulation",
    releasedBeforeCapture: "Libéré avant l’encaissement",
  },
  errors: {
    decision: "Impossible de statuer sur le paiement en attente : {{error}}",
    unauthorized: "Connectez-vous en tant qu’administrateur.",
    forbidden: "Accès réservé aux administrateurs.",
    notFound: "Compte Whop introuvable.",
    validation: "Vérifiez la requête.",
    conflict: "Une autre modification des règles est en cours. Réessayez.",
    server: "Impossible de vérifier les règles Whop.",
    network: "Erreur réseau. Réessayez.",
    unsaved: "Modifications non enregistrées.",
    unknown: "Une erreur est survenue.",
  },
  email: {
    declined:
      "Nous avons refusé le paiement de {{amount}} avant de débiter votre carte.",
    paymentOptions: "Voir les options de paiement",
    subject: "Ton paiement a été annulé. Rien n’a été débité.",
    cancelled:
      "Nous n’avons pas pu vérifier le paiement par carte de {{amount}}, alors nous l’avons annulé avant tout débit. Ta carte n’a pas été débitée.",
    free: "Tu peux continuer à utiliser l’offre gratuite.",
    options:
      "Pour avoir ton abonnement quand même : vérifie ton identité maintenant, puis réessaie avec ta carte. Ou paie directement en crypto.",
    verifyButton: "Vérifier mon identité",
    cryptoButton: "Payer en crypto",
  },
};
