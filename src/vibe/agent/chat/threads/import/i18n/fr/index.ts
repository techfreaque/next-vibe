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
      "Récupérez votre historique ChatGPT ou Claude à partir du fichier ZIP ou de conversations.json. Vos échanges gardent leurs dates d’origine dans un dossier privé. Vous pouvez relancer l’import sans créer de doublons.",
    intro:
      "Ramenez votre historique ChatGPT et Claude. Et continuez à parler, sans censure.",
    supported: "Vous pouvez choisir le fichier ZIP ou conversations.json.",
    howTo: {
      title: "Récupérer votre export",
      chatgpt:
        "ChatGPT : ouvrez les paramètres de gestion des données et demandez un export. Téléchargez le fichier depuis le lien reçu par e-mail.",
      claude:
        "Claude : demandez un export dans les paramètres de confidentialité. Téléchargez le fichier depuis le lien reçu par e-mail.",
      privacy:
        "Vos échanges restent dans un dossier privé. Une note remplace les images et les pièces jointes. Le fichier envoyé est supprimé après traitement.",
    },
    conversations: {
      label: "Fichier d’export des conversations",
      description:
        "Le fichier et les conversations extraites du ZIP peuvent chacun peser jusqu’à {{limit}} Mio.",
      validation: {
        required: "Choisissez un fichier ZIP ou conversations.json.",
        tooLarge:
          "Le fichier ou les conversations extraites dépassent {{limit}} Mio.",
      },
    },
    picker: {
      prompt: "Déposez le fichier d’export ici ou sélectionnez-le",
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
    uploading: "Envoi du fichier… {{percent}} %",
    result: {
      skippedNames: "Conversations ignorées",
      unnamed: "Conversation {{position}} sans titre",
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
      invalidZip:
        "Impossible d’ouvrir ce fichier ZIP. Téléchargez à nouveau l’export ou sélectionnez conversations.json.",
      missingConversations:
        "Ce fichier ZIP ne contient pas conversations.json. Sélectionnez un export de ChatGPT ou de Claude.",
      validation: {
        title: "Fichier invalide",
        description: "Vérifiez le fichier et réessayez",
      },
      tooLarge:
        "Le fichier ou les conversations extraites dépassent {{limit}} Mio.",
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
