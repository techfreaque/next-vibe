import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Lister la boîte de réception",
  titleShort: "Boîte de réception",
  description:
    "Liste les messages de la boîte de réception ou d'un dossier précis",
  tag: "Boîte de réception",

  container: {
    title: "Messages reçus",
    description: "Messages du compte et du dossier sélectionnés",
  },

  accountId: {
    label: "Compte",
    description: "Compte de messagerie dont lire la boîte de réception",
    placeholder: "UUID du compte",
  },
  folderPath: {
    label: "Dossier",
    description: "Chemin du dossier à lister (INBOX par défaut)",
    placeholder: "INBOX",
  },

  widget: {
    linkSuggested: "Associer {{name}}",
    findOtherCustomer: "Chercher un autre client",
    linkedCustomerName: "Client associé : {{name}}",
    allMessages: "Tous les messages",
    onlyUnread: "Non lus seulement",
    writeReply: "Écrire une réponse",
    sendReply: "Envoyer la réponse",
    shortReply: "Saisissez au moins deux caractères.",
    replyStored: "La réponse est conservée ici. Aucun courriel n’a été envoyé.",
    findAgain: "Retrouvez cet échange par le nom du client ou l’objet.",
    linkNext: "Choisissez le client pour retrouver facilement cet échange.",
    linkCustomer: "Associer un client",
    customerLinked: "Client associé",
    customerUnlinked: "Association au client supprimée",
    readSaved: "Marqué comme lu",
    unreadSaved: "Marqué comme non lu",
    moved: "Message déplacé",
    noUnread: "Aucun message non lu",
    page: "Page",
    allAccounts: "Tous les comptes",
    search: "Rechercher dans les e-mails",
    back: "Retour à la boîte de réception",
    previousMessage: "Message précédent",
    nextMessage: "Message suivant",
    previousPage: "Messages plus récents",
    nextPage: "Messages plus anciens",
    selectMessage: "Sélectionnez un message à lire",
    reply: "Répondre",
    replyPlaceholder: "Écrivez votre réponse",
    replySent: "Réponse envoyée",
    download: "Télécharger",
    attachments: "Pièces jointes",
    noMatches: "Aucun message correspondant",
    allFolders: "Tous les dossiers",
    empty: "Ce dossier ne contient aucun message",
    noSubject: "Sans objet",
    unread: "Non lu",
    markRead: "Marquer comme lu",
    markUnread: "Marquer comme non lu",
    moveTo: "Déplacer vers un dossier",
  },

  messages: {
    label: "Messages",
    uid: { label: "UID" },
    messageId: { label: "ID du message" },
    subject: { label: "Objet" },
    from: { label: "De" },
    to: { label: "À" },
    date: { label: "Date" },
    isRead: { label: "Lu" },
    isFlagged: { label: "Suivi" },
    folderPath: { label: "Dossier" },
    bodyText: { label: "Contenu" },
  },

  errors: {
    validation: {
      title: "Erreur de validation",
      description: "Vérifiez votre saisie",
    },
    unauthorized: { title: "Non autorisé", description: "Connexion requise" },
    server: {
      linkCustomer: "Impossible d’associer le client. Réessayez.",
      title: "Erreur serveur",
      description: "Erreur interne du serveur",
      detail: "Impossible de charger la boîte de réception : {{error}}",
    },
    unknown: { title: "Erreur inconnue", description: "Erreur inattendue" },
    forbidden: { title: "Interdit", description: "Accès refusé" },
    network: { title: "Erreur réseau", description: "Erreur réseau" },
    notFound: {
      customer: "Ce client est indisponible. Choisissez un autre client.",
      message:
        "Ce message est indisponible. Rouvrez-le depuis la boîte de réception.",
      title: "Compte introuvable",
      description: "Compte de messagerie introuvable",
    },
    conflict: {
      title: "Conflit",
      description: "La requête entre en conflit avec des données existantes",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées",
    },
  },

  success: {
    title: "Boîte de réception chargée",
    description: "Messages récupérés avec succès",
  },
};
