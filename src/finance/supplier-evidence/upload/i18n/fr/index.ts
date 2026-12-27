import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Déposer une facture fournisseur",
  titleShort: "Importer une facture",
  description:
    "Choisissez un PDF ou une photo de la facture. Vérifiez les données avant d’enregistrer le brouillon.",
  tags: {
    finance: "finance",
    suppliers: "fournisseurs",
  },
  success: {
    title: "Facture lue",
    description: "Vérifiez les champs et le paiement correspondant.",
  },
  fields: {
    companyId: {
      label: "Entreprise",
      description: "L'entreprise qui a reçu la facture.",
    },
    vendorId: {
      label: "Fournisseur",
      description: "Le fournisseur qui a émis la facture.",
    },
    file: {
      label: "Fichier de facture",
      description:
        "PDF, JPG ou PNG. Un PDF contenant du texte peut remplir certains champs. Pour une photo, saisissez les données à la main.",
    },
    filename: {
      label: "Nom du fichier",
      description: "Nom sous lequel l'original est archivé.",
    },
    debitAccountId: {
      label: "Compte de passation",
      description:
        "Compte de charge de cette facture ou, pour les recharges, le compte de solde prépayé. Vide : le compte de l'expéditeur e-mail du fournisseur.",
    },
    dryRun: {
      label: "Lire sans enregistrer",
      description:
        "Affiche la lecture et le paiement correspondant sans enregistrer de facture.",
    },
    reference: {
      label: "Numéro de facture",
      description: "Corrigez-le si la lecture s'est trompée.",
    },
    date: {
      label: "Date de facture",
      description: "La date imprimée sur la facture.",
    },
    currency: {
      label: "Devise",
      description: "Devise de la facture.",
    },
    grossAmount: {
      label: "Total TTC",
      description:
        "Montant facturé taxes comprises, avec un point décimal, ex. 120.00.",
    },
    taxAmount: {
      label: "Taxe",
      description: "Taxe indiquée sur la facture. 0 si aucune.",
    },
    bankDraftBillId: {
      label: "Paiement déjà comptabilisé",
      description:
        "Une facture créée depuis le paiement bancaire qui attend encore cette pièce.",
    },
  },
  response: {
    extracted: "Lu dans le PDF",
    outcome: "Résultat",
    issue: "Problème de lecture",
    missing: "Manque encore",
    billId: "Facture",
    archivedOriginalId: "Original archivé",
    bankMatches: "Paiements bancaires correspondants",
  },
  enums: {
    outcome: {
      preview: "Aperçu",
      created: "Brouillon enregistré",
      linked: "Rattachée au paiement",
      existing: "Déjà enregistrée",
      needsFields: "Informations manquantes",
    },
    issue: {
      missingFields: "Tout n'a pas pu être lu. Complétez le reste.",
      conflictingDocuments:
        "Le PDF contient des montants contradictoires ou plusieurs pièces.",
      unreadable: "Saisissez ou vérifiez les données en consultant l’original.",
      incomplete: "Le PDF dépasse cinq pages. Vérifiez les montants.",
    },
    missing: {
      reference: "Numéro de facture",
      date: "Date de facture",
      currency: "Devise",
      grossAmount: "Total",
      taxAmount: "Taxe",
      debitAccountId: "Compte",
    },
    matchKind: {
      exact: "Même montant",
      fx: "Même montant après conversion",
      bankDraft: "Comptabilisé depuis la banque, attend cette facture",
    },
  },
  widget: {
    dropHint:
      "Déposez ici un PDF, JPG ou PNG. Dates et montants sont lus dans les PDF avec texte ; pour une photo, saisissez-les.",
    otherFile: "Choisir un autre fichier",
    choose: "Choisir la facture",
    submitPreview: "Lire la facture",
    submitSave: "Enregistrer le brouillon",
    noMatches:
      "Aucun paiement bancaire ouvert de ce fournisseur ne correspond encore au montant et à la date.",
    openBill: "Ouvrir la facture",
    openBankLine: "Rapprocher le paiement",
    daysAfter: "{{days}} jours après la facture",
    daysBefore: "{{days}} jours avant la facture",
    sameDay: "Le jour de la facture",
    back: "Retour",
    missingHint: "Complétez les champs manquants puis relancez la lecture.",
    readTitle: "Ce que dit la facture",
    paymentTitle: "Paiement bancaire",
  },
  errors: {
    validation: {
      title: "Vérifiez la facture",
      description: "Un champ manque ou n'est pas valide.",
    },
    network: {
      title: "Problème de connexion",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour déposer des factures fournisseurs.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Il faut pouvoir gérer les pièces de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Le fournisseur, le compte ou la facture n'existe pas dans cette entreprise.",
    },
    server: {
      title: "Erreur serveur",
      description: "La facture n'a pas pu être traitée. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez vos modifications d'abord.",
    },
    conflict: {
      title: "Conflit avec une facture",
      description:
        "Une facture porte déjà ce numéro avec d'autres montants, ou un paiement bancaire l'attend. Choisissez ce paiement.",
    },
    notPdf: "Choisissez un fichier PDF, JPG ou PNG de la facture.",
    tooLarge: "Le PDF dépasse 2 Mo.",
    vendorNotFound:
      "Ce fournisseur n'existe pas ou appartient à une autre entreprise.",
    accountUnusable:
      "Choisissez un compte de charge actif ou, pour les recharges, un compte de solde prépayé.",
  },
  billDescription: "Facture fournisseur déposée en PDF",
};
