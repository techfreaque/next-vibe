import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "paiement", invoice: "facture" },
  invoiceId: {
    label: "Facture",
    description: "Facture à solder avec l'avance du client",
  },
  amount: {
    label: "Montant à imputer",
    description:
      "Laissez vide pour imputer autant que la facture et l'avance le permettent.",
    placeholder: "0,00",
  },
  appliedAt: { label: "Date", description: "Date comptable de l'imputation" },
  response: {
    currency: "Devise",
    openAmount: "Reste dû",
    availableAdvance: "Avance client restante",
    hasCustomer: "Client lié",
    appliedAmount: "Imputé",
  },
  get: {
    title: "Avance client",
    titleShort: "Avance",
    description:
      "Montant ouvert de cette facture et avance que le client peut encore imputer.",
    success: { title: "Avance chargée", description: "Avance client chargée" },
  },
  post: {
    title: "Imputer l'avance client",
    titleShort: "Imputer l'avance",
    description:
      "Soldez cette facture avec l'argent versé d'avance par le client ou payé en trop sur une facture précédente.",
    success: {
      title: "Avance imputée",
      description: "La facture a été soldée avec l'avance du client",
    },
  },
  errors: {
    requestKeyConflict: "Cette clé appartient déjà à une autre requête.",
    validation: {
      title: "Vérifiez la saisie",
      description: "Certains champs sont invalides",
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
      description: "Vous devez avoir le droit de gérer cette facture",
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
      title: "Facture impossible à solder",
      description:
        "Seules les factures ouvertes avec un montant dû acceptent une avance",
    },
    amountPrecision:
      "Saisissez un montant positif avec deux décimales au maximum.",
    ledgerRequired:
      "Les avances exigent une facture rattachée à la comptabilité d'une société.",
    notOpen:
      "Seules les factures ouvertes avec un montant dû acceptent une avance.",
    noCustomer:
      "Cette facture n'indique aucun client. Liez d'abord un contact.",
    noAdvance: "Ce client n'a plus d'avance dans cette devise.",
    moreThanOpen: "Le montant dépasse le montant ouvert de la facture.",
    moreThanAdvance: "Le montant dépasse l'avance restante du client.",
    advanceAccount:
      "Cette société n'a pas de compte actif d'avances reçues des clients. Créez-en un avec le type Avances et acomptes reçus des clients.",
    issuancePosting:
      "La facture doit avoir une créance comptabilisée avant d'imputer une avance.",
    posting: "Vérifiez la date, la période comptable ouverte et les comptes.",
  },
  widget: {
    loading: "Chargement de la facture…",
    back: "Retour",
    details: "Imputer l'avance",
    submit: "Imputer l'avance",
    applied: "{{amount}} imputé. Il reste {{open}}.",
    settled: "Facture soldée avec l'avance.",
    open: "Reste dû : {{amount}}",
    available: "Avance restante : {{amount}}",
    noAdvanceTitle: "Aucune avance à imputer",
    noAdvanceMessage:
      "Quand un client paie plus que la facture, enregistrez le paiement avec l'option qui garde l'excédent en avance client.",
    apply: "Imputer l'avance",
    viewInvoice: "Voir la facture",
    retry: "Réessayer",
  },
  enums: {
    invoiceStatus: {
      draft: "Brouillon",
      open: "Ouverte",
      paid: "Payée",
      void: "Annulée",
      uncollectible: "Irrécouvrable",
    },
  },
  requestKey: {
    label: "Clé de requête",
    description:
      "Renvoyez la même clé pour réessayer sans comptabiliser deux fois. Utilisez une nouvelle clé pour la suivante.",
  },
};
