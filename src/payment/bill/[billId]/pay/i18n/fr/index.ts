import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "paiement",
    bill: "facture-fournisseur",
    ap: "comptabilité-fournisseurs",
  },
  post: {
    title: "Enregistrer le paiement",
    titleShort: "Enregistrer le paiement",
    description:
      "Payez une facture fournisseur approuvée en totalité ou en partie. Soldez un petit écart ou gardez un excédent en avance.",
    billId: {
      label: "Facture",
      description: "La facture à marquer comme payée",
    },
    errors: {
      requestKeyConflict: "Cette clé appartient déjà à une autre requête.",
      missingRate:
        "Aucun taux de change {{from}} vers {{to}} au {{date}}. Ajoutez-le dans les taux de change ou saisissez le taux sur le paiement.",
      fxIncomplete:
        "Pour un paiement en devise, indiquez la devise et le montant réglé. Le taux est facultatif.",
      amountMismatch:
        "Le montant ne correspond pas au paiement à ce taux. Il règle {{amount}} {{currency}}.",
      bankCurrency:
        "Ce compte bancaire est tenu en {{bankCurrency}}, pas en {{paymentCurrency}}. Choisissez le bon compte ou la bonne devise.",
      amountPrecision:
        "Saisissez un montant positif avec quatre décimales au maximum.",
      changedMeanwhile:
        "Le montant ouvert de cette facture vient de changer. Rechargez le lot et vérifiez-le.",
      alreadySettled: "Cette facture n'a plus de montant ouvert.",
      overpayment: "Le paiement dépasse le montant ouvert de la facture.",
      writeOffIncomplete: "Choisissez un compte d'écart et indiquez un motif.",
      writeOffWithAdvance:
        "Un règlement peut solder un écart ou garder un excédent, pas les deux.",
      writeOffNothingLeft:
        "Aucun écart à solder : le règlement couvre le montant ouvert.",
      writeOffLimit:
        "L'écart dépasse 5 % du total du document. Enregistrez plutôt un paiement partiel.",
      discountAccount:
        "Le compte {{code}} des escomptes obtenus est désactivé. Activez-le dans le plan comptable, puis enregistrez à nouveau le paiement.",
      writeOffAccount:
        "Choisissez un compte actif et imputable de cette société pour l'écart. Les comptes de banque, caisse, clients, fournisseurs et avances sont exclus.",
      advanceAccount:
        "Cette société n'a pas de compte actif d'avances versées aux fournisseurs. Créez-en un avec le type Avances et acomptes versés aux fournisseurs.",
      approvalPosting:
        "L’écriture de validation doit être comptabilisée avant de régler cette facture.",
      paymentAccount:
        "Sélectionnez un compte bancaire ou de caisse actif de cette entreprise, ou son compte d’apports de l’exploitant.",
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
      description: "Il ne reste rien à payer sur cette facture.",
    },
    response: {
      amountPaid: "Déjà payé",
      openAmount: "Reste dû",
      discount: "Escompte obtenu",
      discountMissed: "Escompte perdu",
      discountUntil: "Escompte jusqu'au",
      writtenOff: "Soldé en écart",
      advance: "Avance fournisseur",
      status: "Statut",
      paidAt: "Payée le",
    },
    widget: {
      openBill: "Ouvrir cette facture",
      pickAccount: "Choisir un compte",
      special: "Autre montant ou autre devise ?",
      reviewPayment: "Enregistrer le paiement",
      bookingSummary:
        "Un paiement de {{amount}} sera comptabilisé pour {{bill}}.",
      fxSection: "Autre devise",
      fxHint:
        "Seulement si vous avez payé dans une autre devise que la facture.",
      convertedAmount: "Règle {{amount}} de la facture",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "Aucun taux enregistré pour ce jour. Saisissez le taux.",
      discountTaken: "{{amount}} d'escompte déduit.",
      discountOffer: "Payer {{amount}} jusqu'au {{date}}",
      partialRecorded: "Paiement partiel enregistré. Il reste {{amount}}.",
      openAmount: "{{amount}} ouvert",
      difference: "Écart",
      back: "Retour",
      details: "Détails du paiement",
      loadingBill: "Chargement de la facture…",
      retry: "Réessayer",
      submit: "Enregistrer le paiement",
      paid: "Paiement enregistré : {{amount}} à {{supplier}}.",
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
      VOIDED: "Annulée",
    },
  },
  accountNodeId: {
    label: "Payé depuis",
    description:
      "Un compte bancaire ou de caisse de l’entreprise, ou l’argent privé de l’exploitant s’il a payé de sa poche. Laissez ce champ vide pour utiliser le compte de règlement par défaut.",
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
  reference: {
    label: "Libellé du virement",
    description:
      "Le texte du virement. Il figure dans l’écriture pour que vous retrouviez le paiement.",
    placeholder: "Facultatif",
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
  paymentCurrency: {
    label: "Devise du paiement",
    description:
      "Devise dans laquelle vous avez payé, si elle diffère de la facture. Laissez vide pour la devise de la facture.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Montant en devise du paiement",
    description: "Montant débité de votre compte dans la devise du paiement.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Taux de change",
    description:
      "Valeur d'une unité de la devise du paiement en devise de la facture. Laissez vide pour le taux enregistré à la date du paiement.",
    placeholder: "1,10",
  },
  requestKey: {
    label: "Clé de requête",
    description:
      "Renvoyez la même clé pour réessayer sans comptabiliser deux fois. Utilisez une nouvelle clé pour la suivante.",
  },
};
