import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Annuler le paiement",
  description:
    "Pour de l'argent reparti ou un paiement saisi par erreur. La facture redevient impayée. La comptabilité garde les deux écritures.",
  invoiceId: "Référence de la facture",
  entryId: "Écriture",
  date: "Annuler à la date du",
  reason: "Pourquoi ?",
  reasonPlaceholder: "Par exemple, la banque a rejeté le paiement",
  datePlaceholder: "Aujourd’hui",
  viewInvoice: "Voir la facture",
  reversal: "Contre-écriture",
  originalDate: "Payé le",
  receiptAmount: "Montant",
  postingStatus: "État de l’écriture",
  viewReversal: "Voir la contre-écriture",
  cancel: "Annuler",
  confirmTitle: "Annuler ce paiement ?",
  confirm: "Annuler le paiement",
  success: {
    title: "Paiement annulé",
    description: "La facture est de nouveau impayée.",
  },
  noPayments:
    "Ce document ne comporte aucun paiement comptabilisé que vous puissiez annuler.",
  invalidDate:
    "Choisissez une date comprise entre la date d’encaissement et aujourd’hui.",
  noPeriod: "Aucune période comptable ouverte ne couvre cette date.",
  invalidReceipt:
    "Cet encaissement ne peut pas être contrepassé pour cette facture.",
  advanceUsed:
    "Une partie du trop-perçu de cet encaissement a déjà été imputée sur une autre facture. Annulez d’abord cette imputation.",
  invalidLines:
    "Les lignes enregistrées sont incomplètes ou concernent une autre devise ou entreprise.",
  errors: {
    unauthorized: {
      title: "Non autorisé",
      description: "Authentification requise",
    },
    validation: {
      title: "Erreur de validation",
      description: "Paramètres de paiement invalides",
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
      title: "Conflit",
      description: "La facture est déjà payée ou annulée",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Des modifications ne sont pas enregistrées",
    },
  },
  tags: { payment: "payment", invoice: "invoice" },
};
