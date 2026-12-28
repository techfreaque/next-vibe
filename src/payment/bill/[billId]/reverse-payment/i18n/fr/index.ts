import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Annuler un paiement fournisseur",
  description:
    "Indiquez pourquoi ce paiement est corrigé. L'écriture d'origine reste au journal.",
  billId: "Référence de la facture",
  entryId: "Référence comptable du paiement",
  date: "Date d'extourne",
  reason: "Motif de l'extourne",
  reasonPlaceholder: "Par exemple, la banque a rejeté le virement",
  datePlaceholder: "Aujourd'hui",
  viewBill: "Voir la facture",
  reversal: "Écriture d'extourne",
  originalDate: "Date du paiement",
  paymentAmount: "Montant du paiement",
  postingStatus: "Statut comptable",
  viewReversal: "Voir l'écriture d'extourne",
  cancel: "Annuler",
  confirmTitle: "Comptabiliser l'extourne de ce paiement ?",
  confirm: "Comptabiliser l'extourne",
  success: {
    title: "Paiement extourné",
    description: "Le solde de la facture tient compte de l'extourne.",
  },
  noPayments:
    "Ce document ne comporte aucun paiement comptabilisé que vous puissiez annuler.",
  invalidDate: "Choisissez une date entre la date du paiement et aujourd'hui.",
  noPeriod: "Aucune période comptable ouverte pour cette date.",
  invalidPayment: "Ce paiement ne peut pas être extourné pour cette facture.",
  advanceUsed:
    "Une partie du trop-payé a déjà été imputée sur une autre facture. Annulez d'abord cette imputation.",
  invalidLines:
    "Les lignes enregistrées du paiement sont incomplètes ou relèvent d'une autre devise ou société.",
  errors: {
    unauthorized: {
      title: "Non autorisé",
      description: "Connexion requise",
    },
    validation: {
      title: "Erreur de validation",
      description: "Paramètres d'extourne invalides",
    },
    server: {
      title: "Erreur serveur",
      description: "Une erreur interne s'est produite",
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
      title: "Accès refusé",
      description: "Le rôle comptable est requis pour extourner des paiements",
    },
    notFound: {
      title: "Introuvable",
      description: "Facture introuvable",
    },
    conflict: {
      title: "Conflit",
      description: "Ce paiement est déjà extourné ou ne peut pas l'être",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Des modifications ne sont pas enregistrées",
    },
  },
  tags: {
    payment: "paiement",
    bill: "facture fournisseur",
  },
};
