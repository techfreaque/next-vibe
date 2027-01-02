import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  messageRestore: {
    title: "Restaurer un message public",
    description:
      "Restaurez un message utilisateur supprimé à partir de données vérifiées et rattachez sa réponse.",
    authorId: "Identifiant d’origine de l’auteur",
    authorName: "Nom public d’origine de l’auteur",
    createdAt: "Horodatage d’origine (ISO 8601)",
    parentId:
      "Identifiant du message parent (laisser vide pour le premier message)",
    childId: "Réponse à rattacher",
    attachmentId: "Identifiant de l’image stockée (facultatif)",
    auditReference: "Référence d’audit",
    conflict:
      "Le fil, la réponse ou l’image stockée ne correspond plus aux données de restauration.",
    failed: "Le message n’a pas pu être restauré.",
    success: "Message restauré",
  },
  attachmentModeration: {
    messageId: "Identifiant du message",
    removeImage: "Retirer l’image",
    imageRemoved: "Image retirée par la modération",
    attachmentRemoved: "Pièce jointe retirée par la modération",
    illegal: "Contenu illicite",
    sexualMinors: "Contenu sexuel impliquant des mineurs",
    copyright: "Droits d’auteur",
    privacy: "Vie privée",
    other: "Autre motif",
    title: "Retirer des pièces jointes",
    description:
      "Supprime définitivement les fichiers joints à un message public. Le message et la discussion sont conservés.",
    attachment: "Pièce jointe",
    all: "Toutes les pièces jointes",
    reason: "Motif",
    note: "Note (facultative, visible dans les données du message)",
    submit: "Retirer",
    submitting: "Retrait en cours…",
    success: "Pièces jointes retirées",
    successDescription: "Les pièces jointes sélectionnées ont été retirées.",
    notFound: "Ce message ou cette pièce jointe est introuvable.",
    forbidden: "Vous ne pouvez pas modérer ce message.",
    failed: "Impossible de retirer les pièces jointes.",
    canModerate: "Modérer les messages publics",
  },
  category: "Chat",
  config: {
    folders: {
      private: "Chats privés",
      shared: "Chats partagés",
      public: "Chats publics",
      incognito: "Chats incognito",
      background: "Fils en arrière-plan",
      remote: "Chats distants",
    },
  },
  tags: {
    messages: "Messages",
  },
  generationProgress: {
    thinking: "Réflexion en cours…",
    waitsForChoice: "En pause. En attente de votre choix ci-dessous.",
    notArrived:
      "Votre message n’est pas encore arrivé. La connexion ne répond pas, on continue d’essayer.",
    receiving: "Réponse en cours de réception…",
    spentSoFar: "Dépensé jusqu'ici : {{cost}} crédits",
  },
  loadingOlderMessages: "Chargement des messages plus anciens...",
  loadingNewerMessages: "Chargement des messages plus récents...",
  scrollUpForOlderMessages:
    "Faites défiler vers le haut pour les messages plus anciens",
  showOlderMessages: "Afficher les messages plus anciens",
  showNewerMessages: "Afficher les messages plus récents",
  transcribing: "Transcription de l'audio...",
  uploadingAttachments: "Envoi des fichiers...",
  attachmentNotStored:
    "Plus stocké sur cet appareil (stockage du navigateur plein)",
  gapFill: {
    transcribingAudio: "Transcription de l'audio…",
    analyzingImage: "Analyse de l'image…",
    describingVideo: "Description de la vidéo…",
    processingMedia: "Traitement du média…",
    variantUsing: "via {{model}}",
    variantCost: "{{cost}} crédits",
    transcription: "Transcription",
    imageDescription: "Description de l'image",
    videoDescription: "Description de la vidéo",
    showTranscription: "Afficher la transcription",
    hideTranscription: "Masquer la transcription",
    showImageDescription: "Afficher la description de l'image",
    hideImageDescription: "Masquer la description de l'image",
    showVideoDescription: "Afficher la description de la vidéo",
    hideVideoDescription: "Masquer la description de la vidéo",
  },
  errorCode: "Code d'erreur",
  errorActions: {
    busyAfterOutput:
      "Le modèle a été surchargé en cours de réponse. Votre progression a été enregistrée. Sélectionnez Continuer pour reprendre la réponse.",
    retry: "Réessayer",
    tryAnotherModel: "Essayer un autre modèle",
    continue: "Continuer",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "Continue",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "Tu as terminé ton dernier tour juste après avoir lancé des outils. Leurs résultats sont enregistrés plus haut. Ne les relance pas. Réponds à partir de ces résultats, puis passe à l'étape suivante.",
  },
  answerNotStarted: {
    label: "Aucune réponse lancée",
    hint: "Votre message est enregistré. Réessayez pour lancer la réponse.",
  },
  streamInterrupted: {
    label: "Génération interrompue",
    hint: "Réponse partielle enregistrée. Envoyez un nouveau message pour continuer.",
  },
  contentFiltered: {
    label: "Filtre de contenu du fournisseur",
  },
  errorFeedback: {
    autoReported: "Erreur signalée automatiquement",
    helpFix: "Aidez-nous à corriger ce problème",
    autoContext: "[Rapport d'erreur généré automatiquement]",
    errorLabel: "Erreur",
    causeLabel: "Cause",
    userContextLabel: "Ajoutez du contexte ici (facultatif)",
    separator: "·",
  },
  compacting: {
    title: "Historique compacté",
    loading: "Compactage de l'historique...",
    summarizing: "Résumé de la conversation...",
  },
  get: {
    title: "Lister les messages du fil",
    titleShort: "Messages",
    description:
      "Lit une page de messages du chat, en commençant par les plus récents. content contient la réponse, reasoning la réflexion du modèle qui la précède.",
    pagination: {
      before: "Avant cet identifiant de message",
      after: "Après cet identifiant de message",
      limit: "Messages par page",
    },
    container: {
      title: "Messages",
      description: "Liste des messages du fil",
    },
    threadId: {
      label: "ID du fil",
      description: "ID du fil dont récupérer les messages",
    },
    rootFolderId: {
      label: "Dossier racine",
      description:
        "Dossier racine du fil. Les chats incognito ne sont jamais stockés sur le serveur : leurs messages ne peuvent pas être listés.",
    },
    leafMessageId: {
      label: "ID du message feuille",
      description: "ID du message feuille de la branche actuelle",
    },
    response: {
      title: "Messages",
      description: "Liste des messages du fil",
      messages: {
        message: {
          title: "Message",
          id: {
            content: "ID du message",
          },
          threadId: {
            content: "ID du fil",
          },
          role: {
            content: "Rôle",
          },
          content: {
            content: "Contenu",
          },
          parentId: {
            content: "ID du message parent",
          },
          authorId: {
            content: "ID de l'auteur",
          },
          isAI: {
            content: "IA",
          },
          model: {
            content: "Modèle",
          },
          skill: {
            content: "Compétence",
          },
          tokens: {
            content: "Tokens",
          },
          sequenceId: {
            content: "ID de séquence",
          },

          toolCalls: {
            content: "Appels d'outils",
          },
          createdAt: {
            content: "Créé le",
          },
          updatedAt: {
            content: "Mis à jour le",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "Ton navigateur n'arrive pas à lire les messages enregistrés de ce chat pour le moment. Essaie de le redémarrer. Tu peux continuer à écrire ici : les anciens messages ne seront pas écrasés.",
      },
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de requête invalides",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de se connecter au serveur",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Vous devez être connecté pour voir les messages",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'avez pas l'autorisation de voir ces messages",
        incognitoNotAllowed:
          "L’historique incognito est stocké localement. Ouvrez la conversation sur l’appareil et dans l’application ou le navigateur où elle a commencé.",
      },
      notFound: {
        title: "Introuvable",
        description: "Fil introuvable",
      },
      server: {
        title: "Erreur serveur",
        description: "Une erreur interne du serveur s'est produite",
        detail: "Erreur serveur : {{error}}",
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
        title: "Conflit",
        description: "Un conflit s'est produit",
      },
    },
    success: {
      title: "Succès",
      description: "Messages récupérés",
    },
  },
  post: {
    title: "Créer un message",
    titleShort: "Créer un message",
    description: "Créer un nouveau message dans un fil de discussion",
    form: {
      title: "Nouveau message",
      description: "Créer un message dans le fil",
    },
    sections: {
      message: {
        title: "Détails du message",
        description: "Contenu et paramètres du message",
      },
    },
    threadId: {
      label: "ID du fil",
      description: "ID du fil auquel ajouter le message",
    },
    rootFolderId: {
      label: "Dossier racine",
      description: "Dossier racine du fil (utilisé pour le routage client)",
    },
    id: {
      label: "ID du message",
      description: "ID du message généré par le client",
    },
    content: {
      label: "Contenu",
      description: "Contenu du message",
      placeholder: "Saisissez le contenu du message...",
    },
    role: {
      label: "Rôle",
      description: "Rôle du message (user, assistant, system)",
    },
    parentId: {
      label: "Message parent",
      description: "ID du message parent pour créer une branche",
    },
    model: {
      label: "Modèle",
      description: "Modèle d'IA à utiliser pour la réponse",
    },
    skill: {
      label: "Compétence",
      description: "Compétence ou persona de l'IA pour ce message",
    },
    metadata: {
      label: "Métadonnées",
      description: "Métadonnées du message (pièces jointes, tokens, etc.)",
    },
    response: {
      title: "Message créé",
      description: "Détails du message créé",
      message: {
        title: "Message",
        id: {
          content: "ID du message",
        },
        threadId: {
          content: "ID du fil",
        },
        role: {
          content: "Rôle",
        },
        content: {
          content: "Contenu",
        },
        parentId: {
          content: "ID du message parent",
        },
        createdAt: {
          content: "Créé le",
        },
        updatedAt: {
          content: "Mis à jour le",
        },
      },
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Données du message invalides",
        parentNotFound: "Message parent introuvable",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de se connecter au serveur",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Vous devez être connecté pour créer des messages",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'avez pas l'autorisation de créer des messages",
        incognitoNotAllowed:
          "Les fils incognito ne sont pas accessibles sur le serveur",
      },
      notFound: {
        title: "Introuvable",
        description: "Fil introuvable",
      },
      server: {
        title: "Erreur serveur",
        description: "Une erreur interne du serveur s'est produite",
        detail: "Erreur serveur : {{error}}",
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
        title: "Conflit",
        description: "Un conflit s'est produit",
      },
      createFailed: {
        title: "Impossible de créer le message",
        description: "Une erreur s'est produite lors de la création du message",
      },
    },
    success: {
      title: "Succès",
      description: "Message créé",
    },
  },
  enums: {
    role: {
      user: "Utilisateur",
      assistant: "Assistant",
    },
  },
  debugView: {
    systemPromptTitle: "Prompt système",
    copied: "Copié !",
    systemMessageHint: "Message système (masqué pour les utilisateurs)",
    systemPromptLabel: "prompt système · en tête · en cache",
    upcomingContextLabel: "contexte assistant à venir · dernier message",
  },
  widget: {
    common: {
      send: "Envoyer",
      sending: "Envoi...",
      cancel: "Annuler",
      close: "Fermer",
      copyButton: {
        copied: "Copié !",
        copyFailed: "Copie bloquée",
        copyToClipboard: "Copier dans le presse-papiers",
        copyAsMarkdown: "Copier en Markdown",
        copyAsText: "Copier en texte brut",
      },
      viewModeToggle: {
        linearView: "Vue linéaire",
        threadedView: "Vue arborescente",
        flatView: "Vue à plat",
        debugView: "Vue debug",
      },
      userMessageActions: {
        branch: "Créer une branche",
        retry: "Réessayer",
        deleteMessage: "Supprimer le message",
        cancelLoading: "Annuler le chargement",
        stopAudio: "Arrêter l'audio",
        playAudio: "Écouter ({{cost}} crédits)",
      },
      assistantMessageActions: {
        answerAsAI: "Répondre en tant qu'IA",
        cancelLoading: "Annuler le chargement",
        stopAudio: "Arrêter l'audio",
        playAudio: "Écouter ({{cost}} crédits)",
        actualCostUsed: "Coût réel",
        credits: "Crédits",
        creditsAcrossTurns: "crédits pour plusieurs messages",
        tokens: "Tokens",
        tokensUsed: "Tokens utilisés",
        inputTokens: "Entrée",
        outputTokens: "Sortie",
        cachedTokens: "En cache",
        cachedPercent: "{{percent}} % en cache",
        cachedPercentTitle:
          "{{percent}} % des tokens d'entrée venaient du cache, ce qui réduit le coût",
        cached: "en cache",
        pipeline: "Pipeline",
        timeToFirstToken: "{{seconds}} s avant le premier token",
        timeToFirstTokenTitle: "Délai avant le premier token",
        streamingTime: "{{seconds}} s de streaming",
        streamingTimeTitle: "Durée totale du streaming",
        cacheWriteTokens: "Écriture cache",
        cacheWrite: "{{tokens}} écrits en cache",
        cacheWriteTitle:
          "{{tokens}} tokens écrits en cache pour cette requête (facturés au tarif d'écriture cache)",
        deleteMessage: "Supprimer le message",
        upvote: "Vote positif",
        downvote: "Vote négatif",
      },
      generatedMediaActions: {
        copy: "Copier",
        copied: "Copié",
        download: "Télécharger",
        showPrompt: "Afficher le prompt",
        hidePrompt: "Masquer le prompt",
      },
    },
    messages: {
      assistant: "Assistant",
      anonymous: "Anonyme",
      you: "Vous",
      edited: "modifié",
      branch: {
        previous: "Branche précédente",
        next: "Branche suivante",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "Répondre en tant qu'IA",
        description: "Générer une réponse IA à ce message",
        inputPlaceholder: "Ajoutez du contexte pour l'IA...",
        confirmLabel: "Générer",
      },
      retryModal: {
        title: "Réessayer avec un autre modèle",
        description: "Régénérer cette réponse avec un autre modèle",
        confirmLabel: "Réessayer",
      },
    },
    threadedView: {
      replyModal: {
        title: "Répondre",
        description: "Envoyer un message en réponse à ce post",
        inputPlaceholder: "Écrivez votre réponse...",
        confirmLabel: "Répondre",
      },
      actions: {
        reply: "Répondre",
        replyToMessage: "Répondre à ce message",
        branch: "Créer une branche",
        branchMessage: "Modifier et créer une branche",
        retry: "Réessayer",
        retryWithDifferent: "Réessayer avec un autre modèle",
        answerAsAI: "Répondre en tant qu'IA",
        generateAIResponse: "Générer une réponse IA",
        cancelLoading: "Annuler le chargement",
        stop: "Arrêter",
        stopAudio: "Arrêter l'audio",
        playAudio: "Écouter ({{cost}} crédits)",
        delete: "Supprimer",
        deleteMessage: "Supprimer le message",
        share: "Partager",
        copyPermalink: "Copier le permalien",
        upvote: "Vote positif",
        downvote: "Vote négatif",
        play: "Lire",
        cancel: "Annuler",
        parent: "Aller au parent",
      },
      answerModal: {
        title: "Répondre en tant qu'IA",
        description: "Générer une réponse IA à ce message",
        inputPlaceholder: "Ajoutez du contexte pour l'IA...",
        confirmLabel: "Générer",
      },
      retryModal: {
        title: "Réessayer avec un autre modèle",
        description: "Régénérer cette réponse avec un autre modèle",
        confirmLabel: "Réessayer",
      },
      anonymous: "Anonyme",
      assistantFallback: "Assistant",
      userFallback: "Utilisateur",
      youLabel: "Vous",
      authorWithId: "{{name}} ({{id}})",
      reply: "réponse",
      replies: "réponses",
      expandReplies: "Déplier les réponses",
      collapseReplies: "Replier les réponses",
      continueThread: "Continuer le fil ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "Répondre",
        description: "Envoyer un message en réponse à ce post",
        inputPlaceholder: "Écrivez votre réponse...",
        confirmLabel: "Répondre",
      },
      actions: {
        reply: "Répondre",
        replyToMessage: "Répondre à ce message",
        branch: "Créer une branche",
        branchMessage: "Modifier et créer une branche",
        retry: "Réessayer",
        retryWithDifferent: "Réessayer avec un autre modèle",
        answerAsAI: "Répondre en tant qu'IA",
        generateAIResponse: "Générer une réponse IA",
        delete: "Supprimer",
        deleteMessage: "Supprimer le message",
        copyReference: "Copier la référence",
        upvote: "Vote positif",
        downvote: "Vote négatif",
      },
      answerModal: {
        title: "Répondre en tant qu'IA",
        description: "Générer une réponse IA à ce message",
        inputPlaceholder: "Ajoutez du contexte pour l'IA...",
        confirmLabel: "Générer",
      },
      retryModal: {
        title: "Réessayer avec un autre modèle",
        description: "Régénérer cette réponse avec un autre modèle",
        confirmLabel: "Réessayer",
      },
      anonymous: "Anonyme",
      assistantFallback: "Assistant",
      youLabel: "Vous",
      replyingTo: "En réponse à",
      replies: "Réponses :",
      clickToCopyRef: "Cliquez pour copier la référence",
      postsById: "{{count}} posts de cet ID",
      idLabel: "ID : {{id}}",
    },
    debugView: {
      systemMessageHint: "Message système (masqué pour les utilisateurs)",
    },
    userProfile: {
      recentPosts: "Posts récents",
      noPostsYet: "Aucun post pour l'instant",
      postCount: "{{count}} posts",
    },
    screenshot: {
      capture: "Faire une capture d'écran",
      capturing: "Capture en cours...",
    },
    shareDialog: {
      title: "Partager le fil",
    },
    messageEditor: {
      filesMissingRetry:
        "Un fichier de ce message n’a pas pu être chargé. Une nouvelle tentative se fera sans lui.",
      filesMissing:
        "Un fichier de ce message n’a pas pu être chargé. Ajoutez-le de nouveau, ou renvoyez pour continuer sans lui.",
      titles: {
        branch: "Modifier et créer une branche",
        reply: "Répondre",
        cancel: "Annuler",
      },
      hint: {
        branch: "Modifier crée une nouvelle branche",
        reply: "Écrivez votre réponse",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "Appuyez sur",
        enter: "Entrée",
        shiftEnter: "Maj+Entrée",
        forNewLine: "pour aller à la ligne",
      },
    },
    voiceMode: {
      callMode: "Mode appel",
      callModeDescription: "L'IA répondra à voix haute",
      tapToRecord: "Touchez pour enregistrer",
    },
    steps: {
      thinking: "Réflexion",
      working: "En cours",
      runningTool: "Utilise {{tool}}",
      thoughtProcess: "Raisonnement",
      thoughtFor: "Réflexion de {{duration}}",
      usedTools_one: "{{count}} outil utilisé",
      usedTools_other: "{{count}} outils utilisés",
      usedToolsIn_one: "{{count}} outil utilisé en {{duration}}",
      usedToolsIn_other: "{{count}} outils utilisés en {{duration}}",
      failed_one: "{{count}} en échec",
      failed_other: "{{count}} en échec",
      declined_one: "{{count}} refusé",
      declined_other: "{{count}} refusés",
      stopped_one: "{{count}} arrêté",
      stopped_other: "{{count}} arrêtés",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} fichier vérifié",
          few: "{{count}} fichiers vérifiés",
          other: "{{count}} fichiers vérifiés",
        },
        findings: {
          one: "{{count}} point relevé",
          few: "{{count}} points relevés",
          other: "{{count}} points relevés",
        },
        filesChanged: {
          one: "{{count}} fichier modifié",
          few: "{{count}} fichiers modifiés",
          other: "{{count}} fichiers modifiés",
        },
        deleted: {
          one: "{{count}} élément supprimé",
          few: "{{count}} éléments supprimés",
          other: "{{count}} éléments supprimés",
        },
        moved: {
          one: "{{count}} élément déplacé",
          few: "{{count}} éléments déplacés",
          other: "{{count}} éléments déplacés",
        },
        images: {
          one: "{{count}} image",
          few: "{{count}} images",
          other: "{{count}} images",
        },
        videos: {
          one: "{{count}} vidéo",
          few: "{{count}} vidéos",
          other: "{{count}} vidéos",
        },
        tracks: {
          one: "{{count}} morceau",
          few: "{{count}} morceaux",
          other: "{{count}} morceaux",
        },
        filesRead: {
          one: "{{count}} fichier lu",
          few: "{{count}} fichiers lus",
          other: "{{count}} fichiers lus",
        },
        pagesRead: {
          one: "{{count}} page lue",
          few: "{{count}} pages lues",
          other: "{{count}} pages lues",
        },
        searches: {
          one: "{{count}} recherche",
          few: "{{count}} recherches",
          other: "{{count}} recherches",
        },
        codeRuns: {
          one: "{{count}} exécution de code",
          few: "{{count}} exécutions de code",
          other: "{{count}} exécutions de code",
        },
      },
      done: "Terminé",
      show: "Afficher les étapes",
      hide: "Masquer les étapes",
      durationSeconds: "{{seconds}} s",
      durationMinutes: "{{minutes}} min {{seconds}} s",
    },
    batchToolConfirmation: {
      title: "Confirmer les appels d'outils groupés",
    },
    queue: {
      badge: "En file d'attente",
      cancelTooltip: "Retirer de la file et remettre dans la zone de saisie",
      nextStep: "Le modèle le lira à sa prochaine étape",
      afterReply: "Partira après cette réponse",
      addedToReply: "Pris en compte dans la réponse",
    },
  },
  flatView: {
    timestamp: {
      sun: "dim.",
      mon: "lun.",
      tue: "mar.",
      wed: "mer.",
      thu: "jeu.",
      fri: "ven.",
      sat: "sam.",
      format:
        "{{day}}/{{month}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
  },
};
