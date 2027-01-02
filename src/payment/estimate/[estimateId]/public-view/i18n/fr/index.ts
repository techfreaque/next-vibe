import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Position",
    section: "Lot",
    unit: "Unité",
  },
  category: "Devis",
  tags: {
    payment: "paiement",
    estimate: "devis",
  },
  get: {
    title: "Votre devis",
    titleShort: "Devis",
    description: "Consultez le devis et acceptez-le ou refusez-le en ligne",
    response: {
      id: "ID du devis",
      estimateNumber: "N° de devis",
      status: "Statut",
      canRespond: "En attente de votre réponse",
      companyName: "De",
      companyEmail: "E-mail de contact",
      customerName: "Établi pour",
      title: "Objet",
      currency: "Devise",
      validUntil: "Valable jusqu'au",
      sentAt: "Envoyé le",
      notes: "Remarques",
      terms: "Conditions",
      subtotal: "Montant HT",
      taxAmount: "TVA",
      total: "Total TTC",
      acceptedName: "Accepté par",
      acceptedAt: "Accepté le",
      declineReason: "Motif du refus",
      declinedAt: "Refusé le",
      lineId: "ID de ligne",
      lineDescription: "Désignation",
      quantity: "Qté",
      unitPrice: "Prix unitaire",
      taxRate: "Taux de TVA",
      lineTotal: "Montant",
    },
    errors: {
      unauthorized: {
        title: "Connexion requise",
        description: "Cette action nécessite d'être connecté",
      },
      validation: {
        title: "Vérifiez votre saisie",
        description: "Certains champs sont manquants ou invalides",
      },
      server: {
        title: "Erreur serveur",
        description:
          "Un problème est survenu de notre côté. Réessayez dans une minute",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Un événement inattendu s'est produit",
      },
      network: {
        title: "Problème de connexion",
        description: "Vérifiez votre connexion internet et réessayez",
      },
      forbidden: {
        title: "Lien non valide",
        description:
          "Ce lien de devis est erroné ou incomplet. Utilisez le lien reçu par e-mail",
      },
      notFound: {
        title: "Devis introuvable",
        description: "Ce devis n'existe pas ou n'a pas encore été envoyé",
      },
      conflict: {
        title: "Devis déjà traité",
        description: "Ce devis ne peut plus être modifié",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Certaines modifications ne sont pas enregistrées",
      },
    },
    success: {
      title: "Devis",
      description: "Votre devis",
    },
  },
  estimateId: {
    label: "Devis",
    description: "Le devis ouvert par ce lien",
  },
  token: {
    label: "Code d'accès",
    description: "Le code du lien reçu avec le devis",
  },
  widget: {
    submit: "Ouvrir le devis",
    quote: "Devis",
    preparedFor: "Établi pour",
    respondHint:
      "Acceptez le devis pour passer commande, ou refusez-le en indiquant pourquoi.",
    accept: "Accepter le devis",
    decline: "Refuser",
    accepted: "Vous avez accepté ce devis.",
    acceptedBy: "Accepté par {{name}} le {{date}}.",
    declined: "Vous avez refusé ce devis.",
    declinedOn: "Refusé le {{date}}.",
    expired: "Ce devis a expiré.",
    expiredContact: "Besoin d'un nouveau devis ? Écrivez à {{email}}.",
  },
};
