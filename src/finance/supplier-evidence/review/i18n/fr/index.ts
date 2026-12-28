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

  approve_to_draft: "Approuver en brouillon de facture",
  reject: "Rejeter le document",
  save_corrections: "Enregistrer les corrections",

  tags: {
    finance: "Finance",
    suppliers: "Fournisseurs",
    review: "Revue documentaire",
    ubl: "Facture UBL",
  },

  provenance: {
    ubl_xml: "UBL XML",
    vendor_directory_match: "Répertoire fournisseurs",
    manual_correction: "Correction manuelle",
    extracted_unverified: "Extraction non vérifiée",
    missing: "Manquant",
  },

  reasons: {
    missing_supplier_name: "Nom du fournisseur manquant",
    missing_document_number: "Numéro de document manquant",
    missing_issue_date: "Date d'émission manquante",
    missing_total_amount: "Montant total manquant",
    missing_currency: "Devise manquante",
    missing_lines: "Lignes manquantes",
    line_sum_mismatch: "La somme des lignes ne correspond pas au sous-total",
    tax_total_mismatch: "Sous-total + TVA ne correspond pas au total",
    payable_total_mismatch: "Écart sur le montant à payer",
    tax_subtotal_mismatch: "Écart sur les sous-totaux de TVA",
    line_price_mismatch: "Écart quantité × prix unitaire",
    buyer_vat_mismatch: "Le n° TVA acheteur ne correspond pas à l'entreprise",
    unresolved_supplier: "Fournisseur non trouvé dans le répertoire",
    possible_duplicate: "Doublon potentiel détecté",
    low_extraction_confidence: "Faible confiance d'extraction",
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
    ublXml: "Contenu XML UBL 2.1",
    ublXmlPlaceholder:
      "Collez un XML UBL 2.1 Invoice ou CreditNote ou importez un fichier .xml...",
    supplierName: "Nom du fournisseur",
    supplierVatNumber: "N° TVA fournisseur",
    supplierRegistrationNumber: "N° d'immatriculation fournisseur",
    supplierIban: "IBAN fournisseur",
    matchedVendorId: "Fournisseur associé",
    documentNumber: "Numéro de document",
    issueDate: "Date d'émission",
    dueDate: "Date d'échéance",
    currency: "Devise",
    subtotal: "Sous-total (HT)",
    taxAmount: "Montant TVA",
    totalAmount: "Montant total (TTC)",
    extractedLines: "Lignes (JSON)",
    rawConfidenceHints: "Indices de confiance (JSON)",
    forceDuplicate: "Autoriser un doublon",
    reviewId: "Élément de revue",
    action: "Action de revue",
    expectedRevision: "Révision attendue",
    correctionReason: "Motif de correction",
    resolutionNote: "Note de résolution",
    search: "Rechercher",
    limit: "Limite",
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
    intakeAction: "Ajouter un document",
    reviewAction: "Vérifier",
    openBill: "Ouvrir le brouillon",
    refresh: "Appliquer les filtres",
    selectCompany: "Choisissez une société pour voir ses documents à vérifier.",
    emptyTitle: "Rien à vérifier",
    emptyDescription:
      "Les nouveaux documents fournisseurs arrivent ici. Vérifiez-les, puis créez la facture en un clic.",
    loading: "Chargement de la boîte de revue...",
    confidenceLabel: "Confiance : {{percent}}%",
    duplicateAlert: "Doublon possible de {{count}} facture(s) existante(s)",
    revisionLabel: "Rév {{revision}}",
    sha256Label: "SHA-256 : {{digest}}",
    stats: {
      pending: "À vérifier",
      clarification: "Question en attente",
      approved: "Facture créée",
      rejected: "Rejetés",
    },
    success: {
      title: "Boîte de revue chargée",
      description: "Documents fournisseurs en revue chargés.",
    },
  },

  intake: {
    title: "Ajouter un document fournisseur",
    titleShort: "Ajouter un document",
    description:
      "Intégrez une facture UBL 2.1 XML ou un document extrait incertain dans la boîte de revue comptable.",
    uploadXml: "Importer un fichier UBL .xml",
    uploadReady: "{{filename}} chargé ({{bytes}} octets)",
    submit: "Mettre en revue",
    submitting: "Analyse du document...",
    back: "Retour à la boîte",
    openReview: "Ouvrir l'élément",
    reusedNotice:
      "Document identique (même SHA-256) déjà en file — élément existant retourné.",
    success: {
      title: "Document mis en revue",
      description:
        "Le document a été analysé, évalué et ajouté à la boîte de revue.",
    },
  },

  resolve: {
    title: "Revoir et résoudre le document fournisseur",
    titleShort: "Résoudre",
    description:
      "Inspectez la confiance par champ, la provenance, les alertes et le XML d'origine avant d'enregistrer, rejeter ou approuver en brouillon.",
    back: "Retour à la boîte",
    fieldConfidenceSection: "Confiance et provenance par champ",
    uncertaintySection: "Alertes d'incertitude",
    duplicateSection: "Doublons potentiels",
    originalPayloadSection: "Document d'origine",
    linesSection: "Lignes extraites",
    correctionsSection: "Journal des corrections",
    editFieldsSection: "Vérifier ou corriger les champs",
    approveButton: "Approuver en brouillon",
    saveCorrectionsButton: "Enregistrer les corrections",
    rejectButton: "Rejeter le document",
    openCreatedBill: "Ouvrir le brouillon",
    noLines: "Aucune ligne extraite.",
    noCorrections: "Aucune correction enregistrée.",
    alreadyResolved: "Cet élément est déjà résolu ({{status}}).",
    draftCreatedBanner:
      "Brouillon de facture créé (jamais comptabilisé automatiquement).",
    rejectedBanner:
      "Document rejeté. Aucune facture ni écriture comptable n'a été créée.",
    correctionsSavedBanner: "Corrections enregistrées (révision {{revision}}).",
    success: {
      title: "Revue mise à jour",
      description: "La décision de revue a été enregistrée.",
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
      description:
        "Vous n'avez pas l'autorisation d'accéder à cette boîte de revue.",
    },
    notFound: {
      title: "Introuvable",
      description: "L'élément de revue demandé est introuvable.",
    },
    server: {
      title: "Erreur serveur",
      description: "Une erreur inattendue s'est produite lors du traitement.",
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
      description: "L'élément a été modifié simultanément ou déjà résolu.",
    },
    invalidXml: "XML UBL invalide ou non sécurisé : {{detail}}",
    missingPayload:
      "Fournissez un XML UBL ou des champs de document structurés.",
    missingResolutionNote:
      "Une note de résolution est obligatoire pour rejeter un document.",
    missingApprovalFields:
      "Le nom du fournisseur, la date d'émission, la devise et au moins une ligne valide ou un total positif sont requis.",
    invalidCurrency: "Devise non prise en charge : {{currency}}",
    revisionMismatch:
      "L'élément a été mis à jour (révision attendue {{expected}}, actuelle {{current}}). Rechargez et réessayez.",
    alreadyResolved:
      "Cet élément est déjà finalisé et ne peut plus être modifié.",
  },
};
