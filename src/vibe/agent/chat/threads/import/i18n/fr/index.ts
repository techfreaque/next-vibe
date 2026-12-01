import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Fils",
    import: "Import",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "Importer l'historique des chats",
    titleShort: "Importer des chats",
    description:
      "Importez votre historique ChatGPT ou Claude depuis leur fichier d'export (conversations.json). Chaque conversation devient un fil privé dans un dossier, avec ses dates d'origine. Réimporter le même fichier ignore ce qui est déjà là. Gratuit, sans appel à l'IA.",
    intro:
      "Ramenez votre historique ChatGPT et Claude. Et continuez à parler, sans censure.",
    supported:
      "Envoyez conversations.json depuis votre export. Les fichiers ZIP ne sont pas lus : décompressez d'abord.",
    howTo: {
      title: "Récupérer votre export",
      chatgpt:
        "ChatGPT : Paramètres, Gestion des données, Exporter les données. Ouvrez le lien reçu par e-mail, décompressez, choisissez conversations.json.",
      claude:
        "Claude : Paramètres, Confidentialité, Exporter les données. Ouvrez le lien reçu par e-mail, décompressez, choisissez conversations.json.",
      privacy:
        "Tout arrive dans votre dossier privé. Images et fichiers apparaissent sous forme de courte note, rien n'est téléchargé.",
    },
    conversations: {
      label: "Fichier d'export (conversations.json)",
      description:
        "conversations.json de ChatGPT ou Claude. Le format est détecté automatiquement. Jusqu'à 50 Mo.",
      validation: {
        required: "Choisissez votre fichier conversations.json",
        tooLarge: "Fichier trop volumineux. La limite est de 50 Mo.",
      },
    },
    picker: {
      prompt: "Déposez conversations.json ici ou choisissez un fichier",
      choose: "Choisir un fichier",
      change: "Changer de fichier",
      clear: "Retirer le fichier",
    },
    response: {
      source: { content: "Source" },
      folderId: { content: "ID du dossier" },
      folderUrl: { content: "Ouvrir le dossier" },
      imported: { content: "Conversations importées" },
      duplicates: { content: "Déjà importées" },
      messages: { content: "Messages importés" },
      failed: { content: "Ignorées (vides ou en échec)" },
      remaining: { content: "Restantes pour le prochain import" },
    },
    folderName: "Importé de {{source}}",
    untitled: "Chat importé",
    placeholders: {
      image: "[Image non importée]",
      attachment: "[Pièce jointe non importée : {{name}}]",
      attachmentUnnamed: "[Pièce jointe non importée]",
      truncated: "[Message raccourci à l'import]",
    },
    result: {
      imported: "Importées depuis {{source}} : {{count}}. Elles sont à vous.",
      nothingNew: "Rien de nouveau. Tout ce fichier {{source}} est déjà là.",
      stats:
        "Messages importés : {{messages}}. Conversations déjà présentes : {{duplicates}}. Conversations ignorées : {{failed}}.",
      remaining:
        "Conversations restantes : {{remaining}}. Renvoyez le même fichier pour importer la suite.",
      openFolder: "Ouvrir les chats importés",
      importAnother: "Importer un autre fichier",
    },
    backButton: { label: "Retour" },
    submitButton: {
      label: "Importer",
      loadingText: "Import en cours...",
    },
    success: {
      title: "Import terminé",
      description: "Votre historique est dans votre dossier privé",
    },
    errors: {
      validation: {
        title: "Fichier invalide",
        description: "Vérifiez le fichier et réessayez",
      },
      tooLarge: "Fichier trop volumineux. La limite est de 50 Mo.",
      zip: "C'est l'archive ZIP. Décompressez-la et envoyez conversations.json.",
      invalidJson:
        "Ce fichier n'est pas du JSON valide. Envoyez conversations.json.",
      unknownFormat:
        "Aucune conversation ChatGPT ou Claude trouvée. Envoyez conversations.json depuis l'export.",
      network: {
        title: "Erreur réseau",
        description: "Serveur injoignable. Réessayez.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connectez-vous pour importer votre historique",
      },
      forbidden: {
        title: "Interdit",
        description: "Vous ne pouvez pas importer de chats ici",
      },
      notFound: {
        title: "Introuvable",
        description: "Destination de l'import introuvable",
      },
      server: {
        title: "Échec de l'import",
        description: "Impossible d'importer vos chats. Réessayez plus tard.",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
      conflict: {
        title: "Import en cours",
        description:
          "Un import est déjà en cours pour votre compte. Attendez qu'il se termine.",
      },
    },
  },
};
