import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Devis",
  tags: {
    payment: "paiement",
    estimate: "devis",
  },
  post: {
    title: "Accepter le devis",
    titleShort: "Accepter le devis",
    description:
      "Acceptez le devis avec votre nom complet. Cela vaut bon pour commande.",
    response: {
      status: "Statut",
      acceptedName: "Accepté par",
      acceptedAt: "Accepté le",
      orderNumber: "N° de commande",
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
      declined: "Ce devis a été refusé et ne peut plus être accepté.",
      expired: "Ce devis a expiré et ne peut plus être accepté.",
    },
    success: {
      title: "Devis accepté",
      description: "Merci. Votre commande est confirmée.",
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
  name: {
    label: "Votre nom complet",
    description: "Il vaut signature de ce devis",
    placeholder: "Marie Dupont",
  },
  confirmTerms: {
    label: "Bon pour accord : j'accepte le devis et ses conditions",
    description: "L'acceptation vaut commande ferme aux prix indiqués",
  },
  widget: {
    intro:
      "Saisissez votre nom complet en guise de signature. L'acceptation vaut commande ferme aux prix indiqués.",
    submit: "Accepter et commander",
    cancel: "Retour",
    doneTitle: "Devis accepté",
    doneBy: "Accepté par {{name}} le {{date}}. Merci.",
    doneDescription: "Merci. Votre commande est confirmée.",
    orderNumber: "N° de commande : {{number}}",
  },
};
