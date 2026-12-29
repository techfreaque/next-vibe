import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  search: "Rechercher par fournisseur, e-mail, numéro ou montant",
  page: "Page",
  noMatches: "Aucun justificatif ne correspond à la recherche.",
  taxPending:
    "La taxe du fournisseur reste à confirmer. Vérifiez le montant sur le justificatif avant de réceptionner ou comptabiliser la facture.",
  confirmTax: "Confirmer la taxe du fournisseur",
  confirmTaxHint:
    "Saisissez zéro uniquement si le justificatif du fournisseur confirme une taxe nulle.",
  title: "Factures fournisseurs reçues par e-mail",
  description:
    "Vérifiez les factures et justificatifs et ouvrez les factures fournisseurs associées.",
  tag: "Factures par e-mail",
  company: "Entreprise",
  selectCompany: "Choisir une entreprise",
  empty: "Aucun justificatif à vérifier.",
  vendor: "Fournisseur",
  reference: "Numéro du document",
  date: "Date du document",
  currency: "Devise",
  gross: "Montant TTC",
  tax: "Montant de la taxe",
  ready: "Prête à enregistrer",
  review: "À vérifier",
  posted: "Facture associée",
  missingFields: "Il manque des informations obligatoires",
  conflictingDocuments:
    "Les données ne concordent pas avec celles d’un autre justificatif ou d’une facture.",
  unsupportedContent: "La pièce jointe est incomplète ou non prise en charge",
  aiReviewRequested: "Vérification assistée demandée",
  evidence: "Voir le justificatif",
  file: "Fichier",
  approve: "Enregistrer le brouillon",
  approveTitle: "Vérifier le justificatif",
  manual:
    "Saisissez le numéro, la date, la devise et les montants indiqués sur la pièce jointe.",
  openBill: "Ouvrir la facture",
  createBill: "Enregistrer une facture",
  back: "Retour",
  syncTitle: "Lire la boîte des factures fournisseurs",
  syncDescription:
    "Parcourez le dossier configuré et créez des brouillons à partir des justificatifs fiables et complets.",
  previewScan: "Prévisualiser les résultats",
  applyScan: "Analyser et enregistrer les brouillons",
  newDraftCount: "Nouveaux brouillons possibles",
  existingCount: "Déjà associés ou enregistrés",
  dryRun: "Aperçu uniquement",
  limit: "Nombre maximal de messages",
  scanned: "Messages analysés",
  readyCount: "Brouillons possibles",
  linkedCount: "Factures associées",
  reviewCount: "À vérifier",
  persisted: "Enregistrées",
  skipped: "Ignorées",
  flagged: "Marquées",
  attachmentDescription:
    "Téléchargez la facture fournisseur ou le reçu d’origine joint à un e-mail vérifié.",
  attachmentTitle: "Télécharger le justificatif",
  download: "Télécharger",
  errors: {
    disabled: "La boîte des factures est désactivée pour cette session.",
    configuration: "Vérifiez la boîte et les associations de fournisseurs.",
    read: "Impossible de terminer la demande de boîte aux lettres.",
    forbidden: "Vous n’avez pas accès aux justificatifs de cette entreprise.",
    fields: "Saisissez les informations manquantes.",
    conflict: "Le justificatif a changé ou contredit une facture fournisseur.",
    conflictReasons: {
      billDeleted:
        "La facture créée à partir de ce justificatif a été supprimée.",
      taxMismatch:
        "La taxe confirmée diffère de celle de la facture comptabilisée.",
      noBillYet:
        "Ce justificatif n'a pas encore de facture. Validez-le d'abord, puis confirmez la taxe.",
      needsReview:
        "Ce justificatif doit être vérifié avant de devenir une facture.",
    },
  },
  success: {
    title: "Demande de boîte aux lettres terminée",
    description: "Le résultat est prêt à être vérifié.",
  },
  billDescription: "Facture fournisseur reçue par e-mail",
  fileIndex: "Numéro du fichier",
  reasonsTitle: "Pourquoi la relève du courrier n'a pas eu lieu",
  noticesTitle: "À vérifier",
  blocked: "La relève des factures par e-mail est bloquée. {{reasons}}",
  reasons: {
    notProduction: "La boîte n'est relevée que sur le serveur de production.",
    intakeDisabled:
      "La relève des factures est désactivée sur ce serveur (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "Les identifiants de la boîte manquent (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing:
      "Aucun utilisateur n'est désigné pour la relève (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch:
      "La relève tourne sous un utilisateur désigné, et ce n'est pas vous.",
    noBindings:
      "Aucun fournisseur n'a encore d'expéditeur e-mail. Ajoutez-le sur la fiche fournisseur.",
    noCostBindings:
      "Aucun fournisseur de services n'a d'expéditeur avec un type de pièce de coût.",
    noAutoDraft:
      "Les exécutions planifiées ne lisent que les expéditeurs en brouillon automatique. Aucun n'est réglé ainsi.",
    invalidBindings:
      "Certains expéditeurs ont été ignorés : fournisseur inactif, compte inadapté ou réglages de brouillon automatique incomplets.",
    loginFailed: "Connexion à la boîte impossible.",
    folderMissing:
      "Le dossier des factures est introuvable dans la boîte (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "La recherche dans la boîte a échoué.",
    readFailed: "La lecture de la boîte s'est arrêtée sur une erreur.",
    previewOnly:
      "Les exécutions planifiées restent en aperçu tant que l'enregistrement sans surveillance est désactivé (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
