import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Documents",
  tags: {
    documents: "Documents",
    attachments: "Pièces jointes",
  },
  enums: {
    recordType: {
      company: "Fichier général de l’entreprise",
      privateCompany: "Fichier privé de l’entreprise",
      invoice: "Facture",
      estimate: "Devis",
      bill: "Facture fournisseur",
      salesOrder: "Commande client",
      purchaseOrder: "Commande fournisseur",
      journalEntry: "Écriture comptable",
      product: "Article",
      contact: "Contact",
      bankStatementLine: "Ligne de relevé bancaire",
      expenseReport: "Note de frais",
      vendorCredit: "Avoir fournisseur",
    },
  },
  linkCustomer: {
    pick: "Choisir un client",
    search: "Rechercher un client par son nom",
    title: "Associer à un client",
    description: "Choisis le client auquel appartient ce fichier.",
    done: "{{filename}} est maintenant associé à {{customerName}}.",
    conflict: "Le fichier est déjà associé ou ce client en a déjà une copie.",
    customerMissing: "Choisis un client de cette entreprise.",
  },
  filing: {
    copyAddress: "Copier l’adresse du fichier",
    duplicateNext:
      "Choisis un autre fichier ou reviens aux documents et recherche le nom indiqué.",
    fileFormat: "Format du fichier",
    technicalDetails: "Informations techniques",
    formatCode: "Identifiant du format",
    checkValue: "Valeur de contrôle du fichier (SHA-256)",
    folder: "Dossier",
    folderHelp: "Saisis le nom d’un dossier existant ou d’un nouveau dossier.",
    withoutFolder: "Sans dossier",
    inFolder: "Dans le dossier « {{folder}} »",
    save: "Enregistrer le fichier",
    saved: "Le fichier « {{filename}} » est enregistré.",
    back: "Revenir aux documents",
    linkRecord: "Associer à un client ou à un autre élément",
    extras: "Note et mots-clés",
    share: "Copier le lien pour un collègue",
    copied: "Lien copié",
    shareAccess:
      "Les collègues qui ont déjà accès au fichier peuvent ouvrir cette adresse.",
    afterCopy:
      "Colle-le dans un message à un collègue qui a déjà accès à ce fichier.",
    copyError: "Réessaie de copier le lien.",
    keepExtension: "Garde l’extension d’origine du fichier.",
    open: "Voir le fichier",
  },
  errors: {
    recordRequired: "Sélectionnez la fiche à laquelle joindre le fichier.",
    validation: {
      title: "Vérifiez les informations du fichier",
      description: "Des champs manquent ou ne sont pas au bon format.",
    },
    unauthorized: {
      title: "Connectez-vous",
      description: "Connectez-vous pour accéder aux fichiers de l'entreprise.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette entreprise ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Ce fichier ou cet enregistrement n'existe pas dans l'entreprise.",
    },
    conflict: {
      title: "Déjà joint",
      description: "Ce fichier est déjà joint à cet enregistrement.",
    },
    server: {
      title: "Enregistrement impossible",
      description: "Erreur du serveur. Réessayez dans un instant.",
    },
    network: {
      title: "Pas de connexion",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unknown: {
      title: "Échec",
      description: "Une erreur inattendue s'est produite. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Envoyez ou retirez d'abord le fichier sélectionné.",
    },
    tooLarge: "Le fichier dépasse {{size}}.",
    badType:
      "Formats acceptés : PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT et ODS. Le contenu doit correspondre à l'extension du fichier.",
    invalidContent: "Impossible de lire le contenu du fichier.",
    duplicate: "Ce fichier est déjà joint sous le nom {{filename}}.",
    evidence:
      "Ce fichier est conservé comme pièce justificative et ne peut pas être supprimé. Joignez plutôt une version plus récente.",
    recordClosed:
      "Cette note de frais est comptabilisée, payée ou annulée : vous ne pouvez plus y joindre de fichier.",
    deleteRole:
      "Seuls la personne qui l'a envoyé, un propriétaire ou un administrateur peuvent supprimer ce fichier.",
    includeDeleted:
      "Seuls les propriétaires et les administrateurs voient les fichiers supprimés.",
  },
  fields: {
    companyId: {
      label: "Entreprise",
      description: "L'entreprise à laquelle appartient le fichier.",
    },
    recordType: {
      label: "Type d'enregistrement",
      description: "Le type de pièce auquel le fichier est rattaché.",
    },
    recordId: {
      label: "Enregistrement",
      description:
        "Identifiant de la facture, de la commande, de l'écriture, de l'article ou du contact.",
    },
    filename: {
      label: "Nom du fichier",
      description: "Nom avec extension, par exemple commande-signee.pdf.",
    },
    mimeType: {
      label: "Type de fichier",
      description: "Type MIME du fichier, par exemple application/pdf.",
    },
    contentBase64: {
      label: "Fichier",
      description: "Contenu du fichier encodé en base64. 10 Mo maximum.",
    },
    note: {
      label: "Note",
      description:
        "Facultatif : nature du fichier, par exemple signé par le client.",
    },
    tags: {
      label: "Étiquettes",
      description:
        "Facultatif : étiquettes pour retrouver le fichier plus tard.",
    },
    tag: {
      label: "Étiquette",
      description: "Afficher uniquement les fichiers portant cette étiquette.",
    },
    search: {
      label: "Recherche",
      description:
        "Recherchez un fichier par son nom, sa note ou le nom ou le numéro de la fiche associée.",
      placeholder: "Rechercher un fichier",
    },
    includeDeleted: {
      label: "Afficher les supprimés",
      description:
        "Inclure les fichiers supprimés (propriétaires et administrateurs).",
    },
    page: { label: "Page", description: "Numéro de page." },
    pageSize: { label: "Par page", description: "Fichiers par page." },
    attachmentId: {
      label: "Fichier",
      description: "Identifiant du fichier joint.",
    },
    reason: {
      label: "Motif",
      description:
        "Pourquoi le fichier est retiré. Conservé dans la piste d'audit.",
    },
  },
  response: {
    id: "Identifiant du fichier",
    filename: "Nom du fichier",
    mimeType: "Type",
    length: "Taille",
    recordType: "Type d'enregistrement",
    recordId: "Identifiant de l'enregistrement",
    recordLabel: "Enregistrement",
    note: "Note",
    tags: "Étiquettes",
    uploadedBy: "Ajouté par",
    createdAt: "Ajouté le",
    deletedAt: "Supprimé le",
    sha256: "SHA-256",
    total: "Fichiers",
    canWrite: "Peut ajouter",
    contentBase64: "Contenu",
    bytesNote: "Téléchargement",
    isEvidence: "Pièce justificative",
  },
  upload: {
    title: "Importer un fichier",
    description:
      "Importez un fichier de l’entreprise ou joignez-le à une fiche.",
    success: {
      title: "Fichier joint",
      description: "Le fichier est rattaché à l'enregistrement.",
    },
    widget: {
      destination: "Joindre à",
      privateFileHint:
        "Seuls les propriétaires et administrateurs de l’entreprise peuvent ouvrir ce fichier.",
      chooseTypeHint:
        "Importez un fichier général de l’entreprise ou sélectionnez la fiche concernée.",
      pick: "Choisir un fichier",
      reading: "Lecture du fichier...",
      submit: "Joindre",
      attached: "{{filename}} joint",
      another: "Joindre un autre fichier",
      hint: "PDF, images, fichiers bureautiques, XML, TXT ou CSV. Taille maximale : {{size}}.",
    },
  },
  list: {
    title: "Documents",
    titleShort: "Documents",
    description: "Documents de l’entreprise et pièces jointes à ses fiches.",
    success: {
      title: "Fichiers chargés",
      description: "La liste des fichiers est à jour.",
    },
    widget: {
      upload: "Importer un fichier",
      empty: "Aucun fichier pour l'instant.",
      emptyHint:
        "Importez un fichier général de l’entreprise ou sélectionnez la fiche concernée.",
      emptyRecord: "Aucun fichier joint à cet enregistrement.",
      count: "{{count}} fichiers",
      countOne: "1 fichier",
      presetRecent: "Ajouts récents",
      presetInvoices: "Factures",
      presetBills: "Factures fournisseurs",
      presetOrders: "Commandes clients",
      presetEntries: "Écritures comptables",
      download: "Télécharger",
      openRecord: "Ouvrir l'enregistrement",
      delete: "Supprimer",
      deleted: "Supprimé",
      evidence: "Justificatif",
      by: "par {{name}}",
      noCompany: "Rejoignez ou créez une entreprise pour stocker des fichiers.",
      panelTitle: "Fichiers",
      attach: "Joindre un fichier",
      allTypes: "Tous les types",
      back: "Retour",
      retry: "Réessayer",
      loading: "Chargement des fichiers...",
      emptyFiltered: "Aucun fichier ne correspond à ces filtres.",
      clearFilters: "Effacer les filtres",
      colFile: "Fichier",
      colRecord: "Enregistrement",
      colSize: "Taille",
      colUploaded: "Ajouté le",
    },
  },
  download: {
    title: "Télécharger le fichier",
    description: "Récupérez un fichier joint avec son nom et son type.",
    success: {
      title: "Fichier prêt",
      description: "Le fichier est prêt à être téléchargé.",
    },
    agentNote:
      "Le contenu du fichier n'est pas transmis aux appels IA ou MCP. Ouvrez l'enregistrement dans l'application web pour le télécharger ou l'afficher.",
    widget: {
      download: "Télécharger",
      noPreview:
        "Aperçu indisponible pour ce type de fichier. Téléchargez-le pour l'ouvrir.",
      webOnly: "Ouvrez l'application web pour télécharger ce fichier.",
      back: "Retour",
      openPdf: "Ouvrir le PDF",
      details: "Informations sur le fichier",
      previewExcerpt:
        "L’aperçu montre le début. Téléchargez le fichier pour lire la suite.",
      previewAlt: "Aperçu de {{filename}}",
    },
  },
  delete: {
    title: "Supprimer le fichier",
    description:
      "Retirez un fichier d'un enregistrement. Les fichiers des pièces comptables validées restent conservés comme justificatifs.",
    success: {
      title: "Fichier supprimé",
      description:
        "Le fichier n'apparaît plus sur l'enregistrement et reste dans la piste d'audit.",
    },
    widget: {
      confirm: "Supprimer le fichier",
      done: "{{filename}} supprimé",
      warning:
        "Le fichier disparaît de l'enregistrement. Les propriétaires et les administrateurs le retrouvent dans les fichiers supprimés.",
    },
  },
};
