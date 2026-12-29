import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "achats",
    mailBindings: "factures par e-mail",
  },
  list: {
    title: "Expéditeurs de factures",
    titleShort: "Expéditeurs",
    description:
      "Quels expéditeurs envoient les factures de ce fournisseur et sur quel compte elles sont passées.",
    success: {
      title: "Expéditeurs chargés",
      description: "La liste est à jour.",
    },
  },
  add: {
    title: "Ajouter un expéditeur",
    titleShort: "Nouvel expéditeur",
    description:
      "Indiquez quelles factures reçues par e-mail relèvent de ce fournisseur et où les comptabiliser.",
    success: {
      title: "Expéditeur enregistré",
      description:
        "La prochaine relève reprend les factures de cet expéditeur.",
    },
  },
  edit: {
    title: "Modifier l'expéditeur",
    titleShort: "Modifier",
    description:
      "Changez l'expéditeur, le compte de charge ou la création des brouillons.",
    success: {
      title: "Expéditeur mis à jour",
      description: "La prochaine relève applique les nouveaux réglages.",
    },
  },
  remove: {
    title: "Retirer l'expéditeur",
    titleShort: "Retirer",
    description:
      "Ne plus lire les factures de cet expéditeur pour ce fournisseur.",
    consequence:
      "Les brouillons déjà créés restent. Les nouveaux e-mails de cet expéditeur ne sont plus lus pour ce fournisseur.",
    success: {
      title: "Expéditeur retiré",
      description:
        "Les nouveaux e-mails de cet expéditeur sont ignorés pour ce fournisseur.",
    },
  },
  fields: {
    vendorId: {
      label: "Fournisseur",
      description: "Le fournisseur dont les factures arrivent par e-mail.",
    },
    bindingId: {
      label: "Expéditeur",
      description: "L'expéditeur à modifier.",
    },
    sender: {
      label: "Adresse de l'expéditeur",
      description:
        "L'adresse d'où viennent les factures. Pour un transfert, votre propre adresse de transfert.",
      placeholder: "factures@fournisseur.example",
    },
    recipient: {
      label: "Reçu sur",
      description:
        "Seuls les e-mails envoyés à cette adresse comptent. Vide : toute adresse de la boîte.",
      placeholder: "factures@votreentreprise.example",
    },
    debitAccountId: {
      label: "Compte de passation",
      description:
        "Le compte de charge de ces factures ou, pour les recharges, le compte de solde prépayé.",
      placeholder: "Choisir un compte",
    },
    nativeCurrency: {
      label: "Devise de facturation",
      description:
        "Devise du fournisseur si la pièce ne l'indique pas. Vide : lue sur la pièce.",
      placeholder: "Selon la pièce",
    },
    costDocument: {
      label: "Type de pièce",
      description:
        "Les reçus de recharge alimentent un solde prépayé, les factures fournisseur passent en charge. Requis pour le calcul des coûts fournisseurs.",
      placeholder: "Non défini",
    },
    autoDraft: {
      label: "Créer les brouillons automatiquement",
      description:
        "Les exécutions planifiées enregistrent les factures complètes en brouillon. Il faut l'adresse de réception, l'expéditeur d'origine et le début de l'objet.",
    },
    providerSender: {
      label: "Expéditeur d'origine",
      description:
        "Pour un e-mail transféré : l'adresse du fournisseur dans le message transféré.",
      placeholder: "recus@fournisseur.example",
    },
    providerSubjectPrefix: {
      label: "L'objet commence par",
      description:
        "Seuls les e-mails dont l'objet d'origine commence ainsi deviennent des brouillons automatiques.",
      placeholder: "Votre reçu de",
    },
    allowAiReview: {
      label: "Autoriser la revue assistée",
      description:
        "Les pièces incomplètes peuvent passer en revue assistée au lieu de vous attendre.",
    },
    isActive: {
      label: "Actif",
      description: "Les expéditeurs inactifs sont conservés mais pas lus.",
    },
    bindings: {
      label: "Expéditeurs",
    },
    binding: {
      label: "Expéditeur",
    },
    vendorName: {
      label: "Fournisseur",
    },
    companyId: {
      label: "Entreprise",
    },
    canWrite: {
      label: "Peut modifier",
    },
    accounts: {
      label: "Comptes de passation",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "Recharge prépayée",
      supplierExpense: "Charge fournisseur",
    },
  },
  widget: {
    matchingSection: "Reconnaissance des e-mails",
    bookingSection: "Comptabilisation",
    chooseAccount: "Choisir un compte",
    panelTitle: "Factures par e-mail",
    panelHint:
      "Les e-mails de ces expéditeurs sont lus dans la boîte des factures et enregistrés en brouillon pour ce fournisseur.",
    empty:
      "Aucun expéditeur. Ajoutez l'adresse depuis laquelle ce fournisseur envoie ses factures.",
    add: "Ajouter un expéditeur",
    edit: "Modifier",
    remove: "Retirer",
    active: "Actif",
    inactive: "Inactif",
    anyRecipient: "Toute adresse",
    automatic: "Brouillon automatique",
    reviewFirst: "Vérifier d'abord",
    back: "Retour",
    cancel: "Annuler",
    save: "Enregistrer l'expéditeur",
    saveChanges: "Enregistrer",
    loading: "Chargement des expéditeurs",
    loadFailed: "Impossible de charger les expéditeurs",
    retry: "Réessayer",
    account: "Compte",
    arrivesAt: "Reçu sur",
    mode: "Brouillons",
  },
  errors: {
    validation: {
      title: "Vérifiez l'expéditeur",
      description: "Un champ manque ou n'est pas valide.",
    },
    network: {
      title: "Problème de connexion",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer les expéditeurs.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Il faut pouvoir gérer les pièces de cette entreprise.",
    },
    notFound: {
      title: "Expéditeur introuvable",
      description:
        "Cet expéditeur n'existe pas ou appartient à une autre entreprise.",
    },
    server: {
      title: "Erreur serveur",
      description: "L'expéditeur n'a pas pu être enregistré. Réessayez.",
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
      title: "Déjà configuré",
      description:
        "Ce fournisseur a déjà cet expéditeur avec les mêmes réglages.",
    },
    autoDraftIncomplete:
      "Les brouillons automatiques exigent l'adresse de réception, l'expéditeur d'origine et le début de l'objet.",
    accountUnusable:
      "Choisissez un compte de charge actif ou, pour les recharges, un compte de solde prépayé.",
    vendorNotFound:
      "Ce fournisseur n'existe pas ou appartient à une autre entreprise.",
  },
};
