import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturation",
  tags: {
    payment: "paiement",
    invoice: "facture",
    ar: "créances",
  },
  post: {
    title: "Préparer une relance de paiement",
    titleShort: "Préparer une relance",
    description:
      "Préparez une relance avec le solde échu et un message facultatif.",
    form: {
      title: "Préparer une relance",
      description: "Vérifiez le solde avant de transmettre la relance.",
    },
    response: {
      success: "Brouillon de relance prêt",
      message: "Message d'état",
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      validation: {
        title: "Erreur de validation",
        description: "Paramètres invalides",
      },
      server: {
        title: "Erreur serveur",
        description: "Une erreur interne du serveur s'est produite",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      network: {
        title: "Erreur réseau",
        description: "Une erreur réseau s'est produite",
      },
      forbidden: {
        title: "Interdit",
        description: "Accès interdit",
      },
      notFound: {
        title: "Introuvable",
        description: "Facture introuvable",
      },
      conflict: {
        title: "Pas en retard",
        description:
          "La facture doit être ouverte, échue et présenter un solde à régler.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Des modifications ne sont pas enregistrées",
      },
    },
    success: {
      title: "Brouillon de relance prêt",
      description:
        "La relance est enregistrée dans l’historique de la facture. Vous pouvez la transmettre au client.",
    },
  },
  invoiceId: {
    label: "ID de facture",
    description: "ID de la facture en retard",
    placeholder: "Saisir l'ID de facture",
  },
  message: {
    label: "Message personnalisé",
    description: "Message facultatif à inclure dans la relance",
    placeholder: "Ajoutez un mot personnel à la relance...",
  },
  widget: {
    preview: "Aperçu du message",
    copy: "Copier la relance",
    copied: "Relance copiée",
    copyFailed: "Échec de la copie. Réessayer",
    download: "Télécharger la relance",
    subject: "Relance pour la facture {{number}}",
    body: "Bonjour,\n\nIl reste {{amount}} à régler sur votre facture, arrivée à échéance le {{date}}. Pourriez-vous nous dire quand vous pourrez payer ? Si vous avez déjà réglé la facture, merci !",
    back: "Retour",
    submit: "Enregistrer le brouillon",
    reminderSent:
      "Le brouillon est enregistré dans la facture. Vous pouvez le copier ou le télécharger. Aucun message n’a été envoyé.",
    viewInvoice: "Voir la facture",
    automationTitle: "Statut des relances automatiques",
    policyEnabled: "Relances automatiques activées",
    policyDisabled: "Relances automatiques désactivées",
    customerExcluded: "Client exclu des relances automatiques",
    holdActive: "Suspension active : {{reason}}",
    lastDelivery: "Dernier envoi automatique : {{stage}} ({{status}})",
    openPolicy: "Politique de relance",
  },
};
