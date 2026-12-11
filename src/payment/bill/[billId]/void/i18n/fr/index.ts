import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Annuler une facture fournisseur",
  titleShort: "Annuler la facture",
  description:
    "Retirez une facture jamais approuvée, par exemple saisie deux fois ou rattachée à la mauvaise commande. Elle reste archivée comme annulée et ne compte plus comme facturée.",
  billId: "Référence de la facture",
  reason: "Motif",
  reasonPlaceholder: "Par exemple : saisie en double",
  status: "Statut",
  voidedAt: "Annulée le",
  cancel: "Retour",
  confirmTitle: "Annuler cette facture ?",
  confirm: "Annuler la facture",
  viewBill: "Retour à la facture",
  notVoidable:
    "Seuls les brouillons et les factures reçues peuvent être annulés. Une facture approuvée se corrige par un avoir fournisseur.",
  hasPayments:
    "Un paiement est déjà rapproché de cette facture. Défaites d'abord ce rapprochement.",
  success: {
    title: "Facture annulée",
    description: "Les quantités de la commande peuvent être refacturées.",
  },
  errors: {
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour annuler des factures",
    },
    validation: {
      title: "Vérifiez la saisie",
      description: "Indiquez un motif de 500 caractères au plus",
    },
    server: {
      title: "Erreur serveur",
      description: "La facture n'a pas été annulée. Rien n'a changé.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Un problème est survenu. Rien n'a changé.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Il faut le rôle comptable pour annuler des factures",
    },
    notFound: {
      title: "Introuvable",
      description: "Facture introuvable",
    },
    conflict: {
      title: "Annulation impossible",
      description: "La facture est approuvée, payée ou déjà annulée",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Des modifications ne sont pas enregistrées",
    },
  },
  tags: {
    payment: "paiement",
    bill: "facture",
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
};
