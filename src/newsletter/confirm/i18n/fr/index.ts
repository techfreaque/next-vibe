import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
  },
  token: {
    label: "Code de confirmation",
    description: "Le code du lien reçu dans votre e-mail de bienvenue",
    placeholder: "Collez le code de votre e-mail",
  },
  response: {
    alreadyConfirmed: "Lien déjà utilisé",
    creditBonus: "Statut du bonus de la newsletter",
    balance: "Solde de crédits disponible",
    confirmed: "Confirmé",
    email: "E-mail",
    bonusCredits: "Crédits bonus par mois",
  },
  post: {
    title: "Confirmer l'e-mail de la newsletter",
    titleShort: "Confirmer l'e-mail",
    description:
      "Confirmez votre adresse e-mail pour finaliser votre inscription à la newsletter.",
    errors: {
      validation: {
        title: "Code invalide",
        description: "Le code de confirmation est absent ou mal formé",
      },
      notFound: {
        title: "Lien expiré ou invalide",
        description:
          "Ce lien de confirmation n'est pas valide. Abonnez-vous à nouveau pour en recevoir un nouveau.",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Interdit",
        description: "Accès interdit",
      },
      internal: {
        title: "Échec de la confirmation",
        description:
          "Un problème est survenu de notre côté. Réessayez le lien.",
      },
    },
    success: {
      title: "E-mail confirmé",
      description: "Inscription à la newsletter confirmée",
    },
  },
  widget: {
    bonusActive:
      "Votre quota mensuel inclut {{bonusCredits}} crédits bonus liés à la newsletter.",
    bonusUnavailable:
      "Votre compte ne peut pas recevoir le bonus de la newsletter ce mois-ci.",
    bonusGuest:
      "Le bonus de la newsletter est réservé aux comptes éligibles. Connectez-vous avec cette adresse e-mail pour consulter vos crédits.",
    bonusOtherAccount:
      "Consultez le bonus de la newsletter depuis le compte associé à cette inscription.",
    bonusCheckBalance:
      "Consultez vos crédits pour vérifier si le bonus a été ajouté.",
    availableBalance: "Solde disponible : {{balance}} crédits.",
    heroTitle: "Confirmez votre inscription à la newsletter",
    heroDescription:
      "Confirmez votre adresse e-mail pour finaliser votre inscription à la newsletter.",
    confirmButton: "Confirmer mon e-mail",
    confirming: "Confirmation...",
    confirmedTitle: "Inscription à la newsletter confirmée",
    confirmedDescription:
      "Ce lien a déjà servi à confirmer votre inscription à la newsletter.",
    startChatting: "Commencer à discuter",
  },
};
