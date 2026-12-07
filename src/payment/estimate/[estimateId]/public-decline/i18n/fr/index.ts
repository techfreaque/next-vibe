import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Devis",
  tags: {
    payment: "paiement",
    estimate: "devis",
  },
  post: {
    title: "Refuser le devis",
    titleShort: "Refuser le devis",
    description: "Refusez le devis et indiquez la raison au vendeur",
    response: {
      status: "Statut",
      declineReason: "Motif",
      declinedAt: "Refusé le",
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
      accepted:
        "Ce devis a déjà été accepté. Contactez le vendeur pour modifier la commande.",
      expired: "Ce devis a expiré. Inutile de le refuser.",
    },
    success: {
      title: "Devis refusé",
      description: "Merci de nous avoir prévenus.",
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
  reason: {
    label: "Pourquoi refusez-vous ?",
    description: "Un motif court aide le vendeur à faire une meilleure offre",
    placeholder: "Prix au-dessus de notre budget",
  },
  widget: {
    intro:
      "Indiquez brièvement pourquoi. Le vendeur voit votre réponse tout de suite.",
    submit: "Refuser le devis",
    cancel: "Retour",
    doneTitle: "Devis refusé",
    doneDescription:
      "Merci de nous avoir prévenus. Le vendeur voit votre motif.",
  },
};
