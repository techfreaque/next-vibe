import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  opsMail: {
    refunded: "Le remboursement de {{amount}} est confirmé.",
    disputed:
      "Une contestation de paiement par carte de {{amount}} a été enregistrée.",
    action: "Que faire",
    disputeNext: "Consultez la contestation et vérifiez le délai de réponse.",
    noticeNext: "Vérifiez que la personne a reçu la notification.",
    done: "Le remboursement est enregistré. Aucune autre action n’est nécessaire.",
    trigger: "Déclencheur",
    provider: "Prestataire",
    amount: "Montant",
    fees: "Frais de traitement initiaux conservés",
    disputeFees: "Frais d’alerte de l’émetteur et de contestation",
    providerReason: "Motif indiqué par le prestataire",
    risk: "Risque",
    signals: "Signaux",
    hold: "Motif de la décision de mise en attente",
    customerMail: "E-mail au client",
    reference: "Référence",
    payment: "Paiement",
    case: "Dossier",
    dossier: "Fiche détaillée",
    unavailable: "indisponible",
    none: "aucun enregistré",
    issuerDispute: "contestation par l’émetteur de la carte",
    manual: "remboursement préventif par l’administration",
    blockedCard:
      "remboursement automatique après correspondance avec un compte associé à une carte bloquée",
    riskRule: "remboursement automatique selon la règle de gestion des risques",
    issuerAlert: "remboursement automatique après une alerte de l’émetteur",
    automatic: "remboursement automatique par le prestataire",
    admin: "remboursement par l’administration",
    duplicate:
      "remboursement automatique d’un paiement en double après un changement de carte",
    standard: "remboursement par le prestataire",
    flagged:
      "Remboursement automatique : l’émetteur ou le client a signalé {{payment}} dans le centre de résolution",
    thisPayment: "ce paiement",
    otherPayment: "le paiement {{id}} du même client",
    sent: "envoyé",
    pending: "en attente",
    unconfirmed: "non confirmé",
    providerUnknown: "livraison par le prestataire inconnue",
    notSent: "non envoyé",
  },
  title: "Vérifier un remboursement",
  titleShort: "Remboursement",
  description:
    "Trouvez le paiement, choisissez un remboursement partiel ou le solde restant, puis vérifiez avant de confirmer.",
  category: "Remboursements",

  tags: {
    refund: "remboursement",
    transaction: "transaction",
  },

  success: {
    created: "Remboursement effectué",
  },

  reason: {
    requestedByCustomer: "Demandé par le client",
  },

  form: {
    title: "Formulaire de remboursement",
    description: "Saisissez les détails du remboursement",
    fields: {
      transactionId: {
        label: "ID de transaction",
        description: "ID de la transaction à rembourser",
        placeholder: "Saisir l'ID de transaction",
      },
      amount: {
        label: "Montant du remboursement",
        description:
          "Remboursement partiel facultatif dans la devise de la transaction",
        placeholder: "Saisir le montant",
      },
      reason: {
        label: "Motif du remboursement",
        description: "Motif du remboursement",
        placeholder: "Saisir le motif",
      },
      confirmationId: {
        label: "Identifiant de confirmation",
        description:
          "Sans réponse, renvoyez la demande avec le même identifiant : un seul remboursement part.",
      },
      metadata: {
        label: "Métadonnées",
        description: "Métadonnées supplémentaires du remboursement",
        placeholder: "Saisir les métadonnées en JSON",
      },
    },
  },

  widget: {
    credits:
      "Les crédits disponibles issus de ce paiement sont retirés au prorata du remboursement. Les crédits utilisés sont consignés pour vérification.",
    fee: "Le prestataire conserve les frais de traitement d’origine.",
    feeAmount: "Le prestataire conserve les frais d’origine de {{amount}}.",
    endSubscription: "Résilier cet abonnement maintenant",
    subscriptionEnds: "L’abonnement prend fin immédiatement.",
    subscriptionStays: "L’abonnement se poursuit comme prévu.",
    fullOnly:
      "Whop peut rembourser le solde dans la devise du client. Un remboursement partiel exige la même devise pour le paiement et le règlement.",
    cryptoManual:
      "Remboursez les paiements NOWPayments manuellement. Rapprochez le versement de l’avoir via Remboursement de facture (invoice-refund).",
    whopUnavailable:
      "Whop n’a pas confirmé le remboursement. Vérifiez le paiement avant de réessayer.",
    refundChanged:
      "Le remboursement a changé ou reste en attente. Vérifiez le paiement et réexaminez la demande.",
    whopUnclearStatus: "Remboursement incertain",
    whopUnclear:
      "Whop n’a pas encore confirmé si le remboursement a été effectué. Vérifiez le paiement dans Whop avant de poursuivre. Répéter cette demande permet uniquement de vérifier son état.",
    whopPending:
      "Whop doit encore confirmer le remboursement. Vérifiez son statut avant d’en effectuer un autre.",
    transactionDetails: "Transaction enregistrée",
    customerEmail: "E-mail du client",
    customerId: "Identifiant client",
    originalAmount: "Montant initial",
    chooseTransaction: "Rechercher un paiement",
    enterTransaction:
      "Ouvrez un paiement dans les transactions pour vérifier le débit et le montant du remboursement.",
    transactionDate: "Débité le",
    lookupLoading: "Chargement de la transaction enregistrée",
    transactionMissing: "Transaction introuvable",
    lookupFailed: "Impossible de charger la transaction",
    retryLookup: "Relancer la recherche",
    amountExceedsCharge:
      "Saisissez un montant inférieur ou égal au solde restant.",
    confirmAmount: "Montant à rembourser {{amount}} ({{currency}}).",
    title: "Vérifier un remboursement",
    amountHelp:
      "Saisissez le montant du remboursement partiel. Pour rembourser tout le solde, choisissez « Vérifier le solde restant ».",
    review: "Vérifier le remboursement partiel",
    reviewRemaining: "Vérifier le solde restant",
    reasonRequired: "Indiquez le motif du remboursement.",
    validPartialAmount:
      "Saisissez un montant positif avec deux décimales au maximum.",
    confirmTitle: "Confirmer le remboursement",
    confirmDescription:
      "Remboursez le paiement de {{email}} sur son moyen de paiement d’origine.",
    confirm: "Émettre le remboursement",
    cancel: "Annuler",
  },

  post: {
    title: "Effectuer un remboursement",
    description: "Rembourse un paiement",
    response: {
      success: "Remboursement effectué",
      message: "Message d'état",
      refund: {
        title: "Détails du remboursement",
        description: "Informations sur le remboursement effectué",
        id: "ID du remboursement",
        userId: "ID utilisateur",
        transactionId: "ID de transaction",
        stripeRefundId: "ID de remboursement Stripe",
        amount: "Montant du remboursement",
        currency: "Devise",
        status: "Statut du remboursement",
        reason: "Motif du remboursement",
        createdAt: "Créé le",
        updatedAt: "Mis à jour le",
      },
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de remboursement invalides",
        ineligible: "Cette transaction ne peut pas être remboursée.",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Interdit",
        description: "Permission refusée",
      },
      notFound: {
        detail: "Aucune transaction trouvée avec l'ID {{transactionId}}",
        title: "Introuvable",
        description: "Transaction introuvable",
      },
      server: {
        detail: "Impossible d'effectuer le remboursement : {{error}}",
        noPaymentIntent:
          "Cette transaction n'est liée à aucun paiement Stripe : elle ne peut pas être remboursée",
        title: "Erreur serveur",
        description: "Une erreur interne du serveur s'est produite",
      },
      network: {
        title: "Erreur réseau",
        description: "Erreur de connexion réseau",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      conflict: {
        title: "Conflit",
        description: "Conflit de remboursement détecté",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Des modifications ne sont pas enregistrées",
      },
    },
    success: {
      title: "Succès",
      description: "Remboursement effectué",
    },
  },
};
