import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturation",
  tags: {
    payment: "paiement",
    invoice: "facture",
  },
  post: {
    title: "Enregistrer un paiement manuel",
    titleShort: "Enregistrer un paiement",
    description:
      "Enregistre un paiement manuel sur une facture. La marque comme payée si elle est entièrement réglée.",
    form: {
      title: "Enregistrer un paiement",
      description:
        "Saisissez les détails du paiement à imputer sur cette facture",
    },
    response: {
      success: "Paiement enregistré",
      message: "Message d'état",
    },
    errors: {
      missingRate:
        "Aucun taux de change {{from}} vers {{to}} au {{date}}. Ajoutez-le dans les taux de change ou saisissez le taux sur le paiement.",
      fxIncomplete:
        "Pour un paiement en devise, indiquez la devise et le montant réglé. Le taux est facultatif.",
      amountMismatch:
        "Le montant ne correspond pas au paiement à ce taux. Il règle {{amount}} {{currency}}.",
      bankCurrency:
        "Ce compte bancaire est tenu en {{bankCurrency}}, pas en {{paymentCurrency}}. Choisissez le bon compte ou la bonne devise.",
      amountRequired: "Saisissez le montant encaissé.",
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
        "Cette société n'a pas de compte actif d'avances reçues des clients. Créez-en un avec le type Avances et acomptes reçus des clients.",
      ledgerRequired:
        "Les écarts et avances exigent une facture rattachée à la comptabilité d'une société.",
      advanceCustomer:
        "Cette facture n'indique aucun client : l'excédent ne peut pas être gardé. Liez d'abord un contact.",
      receiptKeyConflict: "Cette clé est déjà associée à un autre paiement.",
      paymentPrecision:
        "Saisissez un montant positif avec deux décimales au maximum.",
      paymentStatus:
        "Enregistrez les paiements sur des factures ouvertes dont le montant est positif.",
      overpayment: "Le paiement dépasse le solde de la facture.",
      fullPayment:
        "Pour une facture sans entreprise, saisissez la totalité du solde.",
      issuancePosting:
        "Avant d’enregistrer le paiement, comptabilisez une créance égale au total de la facture.",
      paymentAccount:
        "Sélectionnez un compte bancaire ou de caisse actif de cette entreprise.",
      paymentPosting:
        "Vérifiez la date de règlement, la devise de l’entreprise et les comptes d’imputation.",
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
        title: "Autorisation requise",
        description:
          "Vous devez pouvoir gérer cette facture pour enregistrer un paiement.",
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
    success: {
      title: "Succès",
      description: "Paiement manuel enregistré",
    },
  },
  enums: {
    manualPaymentMethod: {
      cash: "Espèces",
      bankTransfer: "Virement bancaire",
      other: "Autre",
    },
  },
  invoiceId: {
    label: "ID de facture",
    description: "ID de la facture sur laquelle imputer le paiement",
    placeholder: "Saisir l'ID de facture",
  },
  amount: {
    label: "Montant payé",
    description: "Montant reçu",
    placeholder: "0.00",
  },
  method: {
    label: "Moyen de paiement",
    description: "Comment le paiement a été reçu",
    placeholder: "Choisir un moyen",
  },
  paidAt: {
    label: "Date de paiement",
    description: "Date de réception du paiement",
    placeholder: "Choisir une date",
  },
  receiptKey: {
    label: "Clé de paiement",
    description:
      "Réutilisez la même clé si vous réessayez ce paiement. Utilisez une nouvelle clé pour un autre encaissement.",
  },
  accountNodeId: {
    label: "Compte de règlement",
    description:
      "Choisissez le compte bancaire ou la caisse qui a reçu le règlement.",
    placeholder: "Choisir un compte",
  },
  widget: {
    paymentDetails: "Mode, date et compte du paiement",
    remainingAfterPayment: "Après ce paiement, il restera {{amount}} à régler.",
    defaultAccount: "Compte utilisé par défaut : {{name}}.",
    fxSection: "Autre devise",
    fxHint:
      "Seulement si l'argent est arrivé dans une autre devise que la facture.",
    convertedAmount: "Règle {{amount}} de la facture",
    rateHint: "1 {{from}} = {{rate}} {{to}}",
    rateMissing: "Aucun taux enregistré pour ce jour. Saisissez le taux.",
    difference: "Écart",
    backToInvoices: "Retour aux factures",
    retryInvoice: "Réessayer",
    loadingInvoice: "Vérification de l’accès à la facture…",
    details: "Détails du règlement",
    back: "Retour",
    submit: "Enregistrer le paiement",
    received: "Encaissement enregistré : {{amount}} de {{customer}}.",
    paymentRecorded: "L’encaissement est enregistré.",
    viewInvoice: "Voir la facture",
    useFullAmount: "Utiliser le montant intégral {{amount}}",
    amountDue: "{{amount}} restant dû",
    notOpenTitle: "Cette facture n'est pas ouverte",
    notOpenMessage:
      "Seules les factures émises et impayées acceptent un paiement. Émettez d'abord la facture ou ouvrez la bonne.",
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
    label: "Garder l'excédent en avance client",
    description:
      "Comptabilise le montant au delà du solde comme avance, à imputer sur la prochaine facture de ce client.",
  },
  paymentCurrency: {
    label: "Devise du paiement",
    description:
      "Devise dans laquelle l'argent est arrivé, si elle diffère de la facture. Laissez vide pour la devise de la facture.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Montant en devise du paiement",
    description: "Montant crédité sur votre compte dans la devise du paiement.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Taux de change",
    description:
      "Valeur d'une unité de la devise du paiement en devise de la facture. Laissez vide pour le taux enregistré à la date du paiement.",
    placeholder: "1,10",
  },
};
