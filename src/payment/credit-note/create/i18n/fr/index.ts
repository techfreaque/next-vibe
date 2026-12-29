import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturation",
  tags: {
    payment: "paiement",
    invoice: "facture",
    ar: "comptabilité-clients",
    creditNote: "avoir",
  },
  post: {
    title: "Créer un avoir",
    titleShort: "Avoir",
    description:
      "Émettez un avoir total ou partiel sur une facture comptabilisée. L’avoir corrige la créance, le produit et la TVA correspondants.",
    form: {
      title: "Créer un avoir",
      description: "Émettre un avoir sur une facture existante",
    },
    response: {
      success: "Avoir créé",
      message: "Message de statut",
      creditNote: {
        title: "Avoir",
        subtitle: "Détails de l'avoir créé",
        id: "ID de l'avoir",
        invoiceId: "ID de la facture d'origine",
        companyId: "ID de l'entreprise",
        currency: "Devise",
        status: "Statut",
        amount: "Montant",
        reason: "Motif",
        createdAt: "Créé le",
        updatedAt: "Modifié le",
      },
    },
    errors: {
      invalidCorrection:
        "Saisis un prix inférieur qui réduit le total de la facture.",
      alreadyCorrected:
        "Le prix de cet article a déjà été corrigé. Ouvre l’avoir pour voir la correction.",
      creditLines:
        "Saisissez des quantités positives et utilisez les taux de TVA de la facture d’origine.",
      creditLimit:
        "C'est plus que ce que vous pouvez encore créditer sur cette facture.",
      originalPosting:
        "Rapprochez l’écriture de la facture d’origine avant d’émettre un avoir.",
      posting:
        "Vérifiez la devise de l’entreprise, l’ouverture de la période et les comptes d’imputation d’origine.",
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
        title: "Accès interdit",
        description: "Accès refusé",
      },
      notFound: {
        title: "Introuvable",
        description: "Facture introuvable",
      },
      conflict: {
        title: "Avoir impossible",
        description:
          "Seules les factures en attente de règlement ou déjà réglées peuvent faire l’objet d’un avoir",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Des modifications ne sont pas enregistrées",
      },
    },
    success: {
      title: "Succès",
      description: "Avoir créé et écriture comptable passée",
    },
    widget: {
      correctionHint: "Saisissez le prix correct.",
      correctPrice: "Corriger un prix sur la facture",
      chooseLine: "Quel article a un prix incorrect ?",
      newPrice: "Prix unitaire correct hors TVA",
      openAfter: "Reste à payer après correction {{amount}}",
      sentNote: "Avoir envoyé",
      resendNote: "Renvoyer",
      prepareSupplement: "Préparer une facture pour la différence",
      openAfterSupplement:
        "Une fois la facture supplémentaire émise, ton client te devra {{amount}} au total.",
      supplementHint:
        "Facturez séparément le supplément de {{amount}}. Les paiements déjà enregistrés restent sur la facture d’origine.",
      supplementLine: "{{item}} (écart de prix pour {{reference}})",
      sendNote: "Envoyer l’avoir",
      readFailed: "Impossible de charger la facture choisie",
      retryRead: "Recharger la facture",
      number: "Numéro d’avoir",
      amountLabel: "{{label}} · {{amount}}",
      available: "Montant disponible pour un avoir",
      dismiss: "Fermer",
      namedSource: "Facture d’origine {{reference}}",
      sourceInvoice: "Facture d’origine",
      changeInvoice: "Changer de facture",
      openNamedNote: "Ouvrir l’avoir {{reference}}",
      openNote: "Ouvrir l’avoir",
      itemsHint:
        "Modifiez la quantité ou le prix selon ce que vous créditez. Vous vérifierez tout avant l'émission.",
      remainsAfter: "Montant corrigé de la facture {{amount}}",
      settleCredit: "Rembourser ou conserver",
      reviewCredit: "Vérifier l’avoir",
      backToItems: "Retour aux articles",
      reviewStep: "Articles à créditer",
      openNamedSource: "Ouvrir la facture {{reference}}",
      openSource: "Ouvrir la facture d’origine",
      chooseInvoice: "Choisir une facture émise",
      modes: {
        amount: "Un montant",
        items: "Lignes sélectionnées",
        full: "Facture entière",
      },
      amountQuestion: "Combien était en trop ?",
      amountHint: "TVA comprise. Elle est corrigée en même temps.",
      amountLimit:
        "Vous pouvez créditer {{amount}} au maximum. Saisissez un montant plus petit.",
      amountLine: "Correction de prix pour {{reference}}",
      partial: "Lignes sélectionnées",
      creditTotal: "Montant de l’avoir",
      unavailable: "Aucun montant ne peut être crédité sur cette facture.",
      issue: "Émettre l’avoir",
      issued: "Avoir émis",
      back: "Retour",
      submit: "Créer l'avoir",
    },
  },
  invoiceId: {
    label: "ID de la facture",
    description: "La facture concernée par l'avoir",
    placeholder: "Saisissez l'ID de la facture",
  },
  companyId: {
    label: "ID de l'entreprise",
    description: "Entreprise qui émet l'avoir",
    placeholder: "Saisissez l'ID de l'entreprise",
  },
  reason: {
    label: "Motif",
    description: "Raison de l'émission de cet avoir",
    placeholder: "Décrivez le motif de l'avoir",
  },
  lineItems: {
    label: "Lignes",
    description:
      "Lignes d'avoir partiel facultatives. Sans lignes, l'avoir porte sur la totalité.",
    placeholder: "",
  },
};
