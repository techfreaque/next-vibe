import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
    bill: "facture fournisseur",
  },
  billId: {
    label: "Facture",
    description: "Facture à régler avec l'avance versée au fournisseur",
  },
  amount: {
    label: "Montant à imputer",
    description:
      "Laissez vide pour imputer autant que la facture et l'avance le permettent.",
    placeholder: "0,00",
  },
  appliedAt: {
    label: "Date",
    description: "Date comptable du règlement",
  },
  response: {
    currency: "Devise",
    openAmount: "Reste à payer",
    availableAdvance: "Avance restante chez le fournisseur",
    hasSupplier: "Fournisseur lié",
    appliedAmount: "Imputé",
  },
  get: {
    title: "Avance fournisseur",
    titleShort: "Avance",
    description:
      "Montant restant de cette facture et avance que le fournisseur détient encore pour vous.",
    success: {
      title: "Avance chargée",
      description: "Avance fournisseur chargée",
    },
  },
  post: {
    title: "Imputer l'avance fournisseur",
    titleShort: "Imputer l'avance",
    description:
      "Réglez cette facture avec l'argent versé d'avance au fournisseur ou payé en trop sur une facture précédente.",
    success: {
      title: "Avance imputée",
      description: "La facture a été réglée avec l'avance fournisseur",
    },
  },
  errors: {
    requestKeyConflict: "Cette clé appartient déjà à une autre requête.",
    validation: {
      title: "Vérifiez la saisie",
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
      description: "Le rôle comptable est requis pour régler des factures",
    },
    notFound: {
      title: "Facture introuvable",
      description: "Cette facture n'existe pas",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible d'imputer l'avance",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inattendue s'est produite",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées",
    },
    conflict: {
      title: "Facture non réglable",
      description:
        "Seules les factures approuvées avec un reste à payer acceptent une avance",
    },
    amountPrecision:
      "Saisissez un montant positif avec deux décimales au plus.",
    notOpen:
      "Seules les factures approuvées avec un reste à payer acceptent une avance.",
    noSupplier:
      "Cette facture ne mentionne aucun fournisseur. Ajoutez-le d'abord.",
    noAdvance:
      "Ce fournisseur ne détient aucune avance de votre part dans cette devise.",
    moreThanOpen: "Le montant dépasse le reste à payer de la facture.",
    moreThanAdvance:
      "Le montant dépasse l'avance que le fournisseur détient encore.",
    advanceAccount:
      "Cette société n'a pas de compte actif d'avances fournisseurs. Ajoutez-en un du type Avances versées aux fournisseurs.",
    approvalPosting:
      "La facture doit avoir une dette comptabilisée avant d'imputer une avance.",
    posting: "Vérifiez la date, la période comptable ouverte et les comptes.",
  },
  widget: {
    loading: "Chargement de la facture…",
    back: "Retour",
    details: "Imputer l'avance",
    submit: "Imputer l'avance",
    applied: "{{amount}} imputé. Reste {{open}}.",
    settled: "Facture réglée avec l'avance.",
    open: "Reste : {{amount}}",
    available: "Avance restante : {{amount}}",
    noAdvanceTitle: "Aucune avance à imputer",
    noAdvanceMessage:
      "Si vous payez à un fournisseur plus que la facture, enregistrez le paiement avec l'option de garder l'excédent comme avance.",
    apply: "Imputer l'avance",
    viewBill: "Voir la facture",
    retry: "Réessayer",
  },
  enums: {
    billStatus: {
      DRAFT: "Brouillon",
      RECEIVED: "Reçue",
      APPROVED: "Approuvée",
      PAID: "Payée",
      DISPUTED: "Contestée",
      VOIDED: "Annulée",
    },
  },
  requestKey: {
    label: "Clé de requête",
    description:
      "Renvoyez la même clé pour réessayer sans comptabiliser deux fois. Utilisez une nouvelle clé pour la suivante.",
  },
};
