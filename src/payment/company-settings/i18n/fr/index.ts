import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
    settings: "parametres",
  },
  settings: {
    stripeAccountLabelHint: "Une note pour vous. Les clients ne la voient pas.",
    invalidBic:
      "Le BIC {{value}} n’est pas correct. Il compte 8 ou 11 caractères.",
    invalidIban:
      "L’IBAN {{value}} n’est pas correct. Comparez-le avec votre relevé bancaire.",
    noBankHint:
      "Les clients ne savent pas où virer l’argent. Ajoutez le titulaire et l’IBAN.",
    noBankTitle: "Vos factures n’indiquent aucun compte bancaire",
    title: "Paramètres de paiement",
    titleShort: "Paramètres",
    description:
      "Où vos clients envoient l'argent et s'ils peuvent payer en ligne.",
    saveTitle: "Modifier les paramètres de paiement",
    saveSuccess: "Enregistré",
    loadSuccess: "Paramètres chargés",
    bankSection: "Virement",
    bankAccountHolder: "Titulaire du compte",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Paiement en ligne",
    stripeEnabled: "Mettre un lien de paiement sur chaque facture",
    stripeAccountLabel: "Nom du compte de paiement",
    stripeClearingAccountId: "Compte comptable des paiements en ligne",
    autoBookStripePayments: "Comptabiliser seul les paiements en ligne",
    onlinePaymentProvider: "Prestataire de paiement",
    onlinePaymentsPaused:
      "Aucun prestataire n'est connecté : les factures n'ont pas de lien de paiement. Les clients paient par virement.",
    recurringSection: "Factures récurrentes",
    recurringInvoicesEnabled:
      "Créer seules les factures récurrentes à leur date",
    saveAction: "Enregistrer",
    editAction: "Modifier",
    notConfigured: "Non indiqué",
    enabledLabel: "Oui",
    disabledLabel: "Non",
    back: "Retour",
    openRecurring: "Tout voir",
    pickCompany: "Choisissez une société pour voir ses paramètres de paiement",
    retry: "Réessayer",
    noBankAction: "Ajouter un compte bancaire",
  },
  fields: {
    companyId: "Société",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Vérifiez les dates, montants et champs requis.",
    },
    network: {
      title: "Erreur réseau",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer la facturation récurrente.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle ne permet pas cette action.",
    },
    notFound: {
      title: "Introuvable",
      description: "La société, facture ou l’échéancier n’existe pas.",
    },
    server: {
      title: "Échec de l’opération",
      description: "Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vos modifications restent dans le formulaire.",
    },
    conflict: {
      title: "Action bloquée",
      description: "Vérifiez l’état de la facture ou des paramètres.",
    },
  },
};
