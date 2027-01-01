import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "Fichier de facture électronique",
  EMAIL_ATTACHMENT: "Pièce jointe e-mail",
  PDF_UPLOAD: "Import PDF",
  PHOTO_UPLOAD: "Import photo",
  MANUAL_INTAKE: "Saisi à la main",

  PENDING_REVIEW: "À vérifier",
  NEEDS_CLARIFICATION: "Question en attente",
  APPROVED_TO_DRAFT: "Facture créée",
  REJECTED: "Rejeté",

  INVOICE: "Facture",
  CREDIT_NOTE: "Avoir",
  RECEIPT: "Reçu",

  approve_to_draft: "Créer le brouillon de facture",
  reject: "Refuser",
  save_corrections: "Enregistrer les modifications",

  tags: {
    finance: "Finance",
    suppliers: "Fournisseurs",
    review: "Revue documentaire",
    ubl: "Facture UBL",
  },

  provenance: {
    ubl_xml: "De la facture électronique",
    vendor_directory_match: "De vos contacts",
    manual_correction: "Corrigé à la main",
    extracted_unverified: "Lu automatiquement",
    missing: "Manquant",
  },

  reasons: {
    missing_supplier_name: "Nom du fournisseur manquant",
    missing_document_number: "Numéro de document manquant",
    missing_issue_date: "Date d'émission manquante",
    missing_total_amount: "Montant total manquant",
    missing_currency: "Devise manquante",
    missing_lines: "Lignes manquantes",
    line_sum_mismatch: "Les lignes ne donnent pas le montant HT",
    tax_total_mismatch: "HT plus TVA ne donne pas le total",
    payable_total_mismatch: "Le montant à payer n'est pas le total",
    tax_subtotal_mismatch: "Les montants de TVA ne concordent pas",
    line_price_mismatch: "Quantité × prix ne correspond pas à la ligne",
    buyer_vat_mismatch: "Le numéro de TVA du document n'est pas le vôtre",
    unresolved_supplier: "Le fournisseur n'est pas encore dans vos contacts",
    possible_duplicate: "Peut-être déjà dans vos factures",
    low_extraction_confidence: "Certains champs étaient difficiles à lire",
    invalid_date: "Date de document invalide",
    invalid_amount: "Montant invalide",
  },

  fields: {
    companyId: "Entreprise",
    status: "Statut",
    sourceChannel: "Reçu par",
    documentType: "Type de document",
    sourceFilename: "Nom du fichier",
    sourceMimeType: "Type MIME",
    ublXml: "Contenu du fichier XML",
    ublXmlPlaceholder: "Collez le XML ici",
    supplierName: "Nom du fournisseur",
    supplierVatNumber: "N° TVA fournisseur",
    supplierRegistrationNumber: "N° d'immatriculation fournisseur",
    supplierIban: "IBAN fournisseur",
    matchedVendorId: "Fournisseur associé",
    documentNumber: "Numéro de document",
    issueDate: "Date d'émission",
    dueDate: "Date d'échéance",
    currency: "Devise",
    subtotal: "Montant HT",
    taxAmount: "TVA",
    totalAmount: "Total TTC",
    extractedLines: "Lignes",
    rawConfidenceHints: "Fiabilité de chaque champ",
    forceDuplicate: "L'ajouter même s'il est déjà là",
    reviewId: "Document",
    action: "Décision",
    expectedRevision: "Version",
    correctionReason: "Motif de la modification",
    resolutionNote: "Note",
    search: "Rechercher",
    limit: "Limite",
    problems: "À vérifier",
    datePlaceholder: "2026-12-31",
    lineDescription: "Article",
    quantity: "Quantité",
    unitPrice: "Prix unitaire",
  },

  list: {
    page: "Page",
    title: "Documents fournisseurs à vérifier",
    titleShort: "À vérifier",
    anyStatus: "Tous les statuts",
    anyChannel: "Toutes les sources",
    searchPlaceholder: "Fournisseur, numéro, fichier ou montant",
    description:
      "Factures et tickets de vos fournisseurs à contrôler rapidement avant d'en faire une facture d'achat.",
    emptyTitle: "Rien à vérifier",
    emptyDescription:
      "Les nouveaux documents fournisseurs arrivent ici. Vérifiez-les, puis créez la facture en un clic.",
    success: {
      title: "Boîte de revue chargée",
      description: "Documents fournisseurs en revue chargés.",
    },
  },

  intake: {
    fromMail: "De la pièce jointe du message",
    title: "Ajouter une facture électronique",
    titleShort: "Ajouter une e-facture",
    description:
      "Choisissez la facture électronique reçue de votre fournisseur. Vous la vérifiez avant qu'elle devienne une facture à payer.",
    chooseFile: "Choisir la facture électronique",
    replaceFile: "Choisir un autre fichier",
    fileHint:
      "XML (XRechnung, Peppol) ou PDF ZUGFeRD. Vous pouvez aussi le glisser ici.",
    more: "Pas de fichier ? Saisissez les données",
    submit: "Lire le document",
    submitting: "Lecture du document...",
    back: "Retour à la liste",
    openReview: "Vérifier maintenant",
    reusedNotice: "Vous avez déjà ajouté ce fichier. Le voici.",
    success: {
      title: "Document ajouté",
      description: "Vérifiez-le maintenant, ou plus tard sous « À vérifier ».",
    },
  },

  resolve: {
    documentTitle: "Document fournisseur",
    documentTitleShort: "Document",
    documentDescription:
      "Une facture ou un reçu d'un fournisseur, tel que nous l'avons lu.",
    title: "Vérifier le document",
    titleShort: "Vérifier",
    description:
      "Corrigez ce qui est faux, puis créez le brouillon de facture.",
    back: "Retour à la liste",
    problems: "À vérifier",
    duplicate: "Vous avez peut-être déjà cette facture.",
    openDuplicate: "Ouvrir l'autre facture",
    creditNoteTitle: "C'est un avoir, pas une facture à payer.",
    creditNoteHint:
      "Enregistrez-le comme avoir, puis refusez-le ici avec une courte note.",
    recordCreditNote: "Enregistrer l'avoir",
    linesSection: "Lignes",
    noLines:
      "Aucune ligne n'a été lue. La facture aura une seule ligne avec le total.",
    more: "Plus sur le fournisseur",
    noteHint: "Obligatoire en cas de refus.",
    approveButton: "Créer le brouillon de facture",
    saveCorrectionsButton: "Enregistrer les modifications",
    rejectButton: "Refuser",
    openCreatedBill: "Ouvrir la facture",
    draftCreatedBanner:
      "Le brouillon est prêt. Rien n'est comptabilisé avant votre validation.",
    rejectedBanner: "Refusé. Aucune facture n'a été créée.",
    correctionsSavedBanner: "Modifications enregistrées.",
    fieldConfidenceSection: "Comment le document a été lu",
    confidenceLabel: "Sûr à {{percent}} %",
    originalPayloadSection: "Fichier d'origine",
    correctionsSection: "Modifications",
    success: {
      title: "Terminé",
      description: "Le document est à jour.",
    },
  },

  errors: {
    validation: {
      title: "Échec de validation",
      description: "Vérifiez les champs soumis et réessayez.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur.",
    },
    unauthorized: {
      title: "Authentification requise",
      description: "Veuillez vous connecter pour continuer.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Vous ne pouvez pas voir les documents de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "Ce document n'existe plus.",
    },
    server: {
      title: "Erreur serveur",
      description: "Le document n'a pas pu être traité. Veuillez réessayer.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur est survenue.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Quelqu'un a modifié ce document entre-temps. Ouvrez-le à nouveau.",
    },
    invalidXml:
      "Ce fichier n'est pas une facture électronique lisible. Demandez à votre fournisseur de la renvoyer. ({{detail}})",
    unreadableFile:
      "Ce fichier est illisible. Choisissez un XML ou un PDF de 2 Mo au plus.",
    noInvoiceData:
      "Ce fichier ne contient aucune donnée de facture électronique, seulement une image ou du texte. Demandez à votre fournisseur une XRechnung ou ZUGFeRD, ou ajoutez-le aux factures fournisseurs.",
    missingPayload: "Choisissez un fichier ou saisissez les données.",
    missingResolutionNote: "Écrivez en quelques mots pourquoi vous refusez.",
    missingApprovalFields:
      "Pour créer la facture, il faut un fournisseur, une date d'émission, une devise et un total supérieur à zéro.",
    invalidCurrency: "La devise {{currency}} n'est pas prise en charge.",
    revisionMismatch:
      "Quelqu'un a modifié ce document entre-temps. Ouvrez-le à nouveau.",
    alreadyResolved: "Ce document est déjà traité.",
  },
};
