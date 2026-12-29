import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "paiement", invoice: "facture" },
  title: "Régler le trop-perçu",
  description:
    "Rendez au client ce qu'il a payé en trop sur une facture, par exemple après un avoir, ou gardez-le pour sa prochaine facture.",
  invoiceId: {
    label: "Facture",
    description: "La facture payée sur laquelle le client a un trop-perçu",
  },
  use: {
    label: "Que faire de cet argent ?",
    description:
      "Le rembourser ou le garder pour la prochaine facture du client",
  },
  enums: {
    use: {
      payBack: "Rembourser",
      nextInvoice: "Garder pour la prochaine facture",
    },
  },
  amount: {
    label: "Montant",
    description: "Laissez vide pour régler tout le trop-perçu",
  },
  date: {
    label: "Remboursé le",
    description: "Le jour où l'argent quitte votre compte",
  },
  accountNodeId: {
    label: "Depuis le compte",
    description: "Laissez vide pour utiliser votre compte bancaire principal",
  },
  response: {
    settledAmount: "Montant réglé",
    remainingCredit: "Trop-perçu restant",
    currency: "Devise",
  },
  success: {
    title: "Trop-perçu réglé",
    description: "Le trop-perçu du client est réglé dans les comptes.",
  },
  widget: {
    owed: "Le client a payé {{amount}} en trop.",
    back: "Retour à la facture",
    payBack: "Enregistrer le remboursement",
    keep: "Garder le trop-perçu",
    paidBack:
      "{{amount}} enregistrés comme remboursés. Faites le virement depuis votre banque si ce n'est pas encore fait.",
    kept: "{{amount}} gardés. Vous pourrez les déduire de la prochaine facture ouverte du client.",
  },
  problems: {
    amount: "Saisissez un montant entre un centime et le trop-perçu du client.",
    date: "La date de remboursement ne peut pas être dans le futur.",
    bankAccount:
      "Choisissez un compte de banque ou de caisse actif de cette société.",
    advanceAccount:
      "Cette société n'a pas de compte d'avances reçues. Créez-le dans le plan comptable ou remboursez l'argent.",
    noCustomer:
      "Cette facture n'indique aucun client : le trop-perçu ne peut pas attendre une prochaine facture. Remboursez-le.",
    missingRate:
      "Il manque un taux de change pour ce jour. Ajoutez-le dans les taux de change.",
    posting:
      "Vérifiez la date, la période comptable ouverte et les comptes de la facture.",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certains champs ne sont pas valides",
    },
    network: {
      title: "Erreur réseau",
      description: "Vérifiez votre connexion",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour gérer les factures",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Il vous faut le droit de gérer cette facture",
    },
    notFound: {
      title: "Facture introuvable",
      description: "Cette facture n'existe pas",
    },
    server: {
      title: "Erreur du serveur",
      description: "Le trop-perçu n'a pas pu être réglé",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Un problème inattendu est survenu",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vos modifications ne sont pas encore enregistrées",
    },
    conflict: {
      title: "Le client n'a pas de trop-perçu sur cette facture",
      description:
        "Seul ce qui a été payé au-delà de la facture peut être réglé",
    },
  },
};
