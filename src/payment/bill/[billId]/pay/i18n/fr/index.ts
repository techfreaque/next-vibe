import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
    bill: "facture-fournisseur",
    ap: "comptabilité-fournisseurs",
  },
  post: {
    title: "Payer la facture",
    titleShort: "Payer la facture",
    description:
      "Payez une facture fournisseur approuvée en totalité ou en partie. Soldez un petit écart ou gardez un excédent en avance.",
    billId: {
      label: "Facture",
      description: "La facture à marquer comme payée",
    },
    errors: {
      amountPrecision:
        "Saisissez un montant positif avec quatre décimales au maximum.",
      alreadySettled: "Cette facture n'a plus de montant ouvert.",
      overpayment: "Le paiement dépasse le montant ouvert de la facture.",
      writeOffIncomplete: "Choisissez un compte d'écart et indiquez un motif.",
      writeOffWithAdvance:
        "Un règlement peut solder un écart ou garder un excédent, pas les deux.",
      writeOffNothingLeft:
        "Aucun écart à solder : le règlement couvre le montant ouvert.",
      writeOffLimit:
        "L'écart dépasse 5 % du total du document. Enregistrez plutôt un paiement partiel.",
      writeOffAccount:
        "Choisissez un compte actif et imputable de cette société pour l'écart. Les comptes de banque, caisse, clients, fournisseurs et avances sont exclus.",
      advanceAccount:
        "Cette société n'a pas de compte actif d'avances versées aux fournisseurs. Créez-en un avec le type Avances et acomptes versés aux fournisseurs.",
      approvalPosting:
        "L’écriture de validation doit être comptabilisée avant de régler cette facture.",
      paymentAccount:
        "Sélectionnez un compte bancaire ou de caisse actif de cette entreprise.",
      paymentPosting:
        "Vérifiez la date de règlement, la devise de l’entreprise et les comptes d’imputation.",
      validation: {
        title: "Erreur de validation",
        description: "Saisie invalide",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous pour payer des factures",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Rôle Comptable ou Admin requis",
      },
      conflict: {
        title: "Impossible de régler la facture",
        description:
          "Seules les factures approuvées avec un montant ouvert peuvent être payées.",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible d'enregistrer le paiement",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      network: {
        title: "Erreur réseau",
        description: "Vérifiez votre connexion",
      },
      notFound: {
        title: "Facture introuvable",
        description: "Cette facture n'existe pas",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Facture payée",
      description: "Paiement comptabilisé",
    },
    response: {
      amountPaid: "Déjà payé",
      openAmount: "Reste dû",
      writtenOff: "Soldé en écart",
      advance: "Avance fournisseur",
      status: "Statut",
      paidAt: "Payée le",
    },
    widget: {
      partialRecorded: "Paiement partiel enregistré. Il reste {{amount}}.",
      openAmount: "{{amount}} ouvert",
      difference: "Écart",
      back: "Retour",
      details: "Détails du paiement",
      loadingBill: "Chargement de la facture…",
      retry: "Réessayer",
      submit: "Enregistrer le paiement",
      paymentRecorded: "Paiement enregistré",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Brouillon",
      RECEIVED: "Reçue",
      APPROVED: "Approuvée",
      PAID: "Payée",
      DISPUTED: "Contestée",
    },
  },
  accountNodeId: {
    label: "Compte bancaire ou de caisse",
    description:
      "Laissez ce champ vide pour utiliser le compte de règlement par défaut.",
  },
  paidAt: {
    label: "Date de paiement",
    description: "Date à laquelle le paiement a été effectué",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "Montant payé",
    description: "Laissez vide pour payer tout le montant ouvert.",
    placeholder: "0,00",
  },
  writeOffAccountId: {
    label: "Compte d'écart de règlement",
    description:
      "Compte qui reçoit la différence, par exemple des frais bancaires ou un escompte accordé. Laissez vide pour garder le reste ouvert.",
  },
  writeOffReason: {
    label: "Motif de l'écart",
    description:
      "Affiché sur l'écriture, par exemple frais bancaires ou escompte de 2 %.",
    placeholder: "Frais bancaires",
  },
  overpaymentAsAdvance: {
    label: "Garder l'excédent en avance fournisseur",
    description:
      "Comptabilise le montant au delà du solde comme avance, à imputer sur la prochaine facture de ce fournisseur.",
  },
};
