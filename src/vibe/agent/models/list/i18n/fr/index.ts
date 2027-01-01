import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    models: "Modèles",
  },
  endpointCategories: {
    ai: "IA",
  },
  enums: {
    modelType: {
      text: "Texte",
      image: "Image",
      video: "Vidéo",
      audio: "Audio",
    },
    content: {
      mainstream: "Grand public",
      open: "Ouvert",
      uncensored: "Non censuré",
    },
    intelligence: {
      quick: "Rapide",
      smart: "Intelligent",
      brilliant: "Brillant",
    },
  },
  get: {
    title: "Catalogue de modèles",
    titleShort: "Catalogue de modèles",
    description:
      "Parcourir tous les modèles d'IA. Filtrer par type (text/image/video/audio), niveau de contenu, intelligence. Pour les modèles vidéo : supportedDurations liste les durées de clip valides en secondes, supportedAspectRatios liste les formats valides, supportedFrameImages indique les images d'entrée acceptées (first_frame = image vers vidéo, last_frame = animer vers une image finale), allowedPassthroughParameters liste les options supplémentaires acceptées par le modèle (ex. negative_prompt, cfg_scale), generateAudio indique que le modèle produit l'audio dans la vidéo. Passez l'id du modèle comme paramètre model lors de l'appel à generate_video. Un modèle d’IA reçoit la liste page par page : l’indication donne le total, et page affiche les suivants.",
    dynamicTitle: "{{count}} modèles",
    dynamicTitleNone: "Aucun modèle trouvé",
    searchWords: {
      imageEditing:
        "modifier retouche retoucher édition éditeur changer photo images",
    },
    hints: {
      page: "Modèles {{from}} à {{to}} sur {{count}}. Pour la suite, mettez page à {{next}} ou précisez la recherche.",
      lastPage:
        "Modèles {{from}} à {{to}} sur {{count}}. C’est la dernière page.",
      none: "Aucun modèle ne correspond à « {{query}} » ({{count}} examinés). Essayez un seul mot, comme un nom ou un éditeur, ou cherchez sans mot : le type Image avec l’entrée Image liste tous les modèles qui retouchent des images.",
      noneInFilters:
        "Aucun modèle ne remplit tous ces filtres à la fois. Retirez-en un.",
      closest:
        "Aucun modèle ne correspond à tous les mots de « {{query}} ». Voici les plus proches.",
    },

    fields: {
      query: {
        label: "Recherche",
        description:
          "Mots tirés du nom du modèle, de son éditeur ou de ce qu’il fait, ex. 'gemini', 'coding', 'uncensored', 'retouche', 'image-to-video'. Tous les mots sont cherchés, les meilleurs résultats s’affichent. Laissez vide pour lister selon le type et l’entrée seulement.",
        placeholder: "ex. GPT, Gemini, code, non censuré…",
      },
      modelType: {
        label: "Type",
        description:
          "Filtrer par type de modèle : text (chat/LLM), image (génération d'images), video, ou audio (TTS/STT/musique). Laisser vide pour tous les types.",
        placeholder: "Tous les types",
      },
      inputType: {
        label: "Entrée",
        description:
          "Uniquement les modèles qui acceptent ce type d’entrée. Avec le type Image et l’entrée Image, vous obtenez ceux qui savent retoucher une image existante.",
        placeholder: "Toutes les entrées",
      },
      contentLevel: {
        label: "Niveau de contenu",
        description:
          "Filtrer par politique de contenu. Mainstream = filtres de sécurité standard. Open = moins de restrictions. Uncensored = zéro censure de la plateforme.",
        placeholder: "Tous les niveaux",
      },
      intelligence: {
        label: "Intelligence",
        description:
          "Niveau d'intelligence minimum. Quick = rapide et efficace. Smart = qualité équilibrée. Brilliant = raisonnement profond.",
        placeholder: "Tous les niveaux",
      },
      page: {
        label: "Page",
        description:
          "Quelle page de la liste renvoyer, à partir de 1. Laissez vide pour la première.",
      },
    },

    response: {
      models: "Modèles",
      totalCount: "Total",
      matchedCount: "Correspondants",
      currentPage: "Page",
      totalPages: "Pages",
      hint: "Astuce",
      model: {
        id: "ID du modèle",
        name: "Nom",
        provider: "Fournisseur",
        type: "Type",
        engine: "Moteur vocal",
        description: "Description",
        contextWindow: "Contexte",
        parameterCount: "Paramètres",
        intelligence: "Intelligence",
        content: "Contenu",
        price: "Prix (crédits)",
        priceUnit: "Base du prix",
        supportsTools: "Outils",
        utilities: "Capacités",
        inputs: "Entrées",
        outputs: "Sorties",
        supportedDurations: "Durées (s)",
        supportedAspectRatios: "Formats d'image",
        supportedResolutions: "Résolutions",
        supportedFrameImages: "Types d'images d'entrée",
        generateAudio: "Génère l'audio",
        supportedSizes: "Tailles exactes",
        allowedPassthroughParameters: "Paramètres supplémentaires",
      },
    },

    priceUnit: {
      characters:
        "pour {{amount}} caractères ({{per1k}} crédits les 1 000 caractères)",
      audioSeconds: "pour {{amount}} secondes d'audio",
      image: "par image",
      clip: "par clip",
      clipSeconds: "par clip de {{seconds}} secondes",
      request: "par requête",
      message:
        "par réponse, prix habituel (les longs chats et les outils coûtent plus)",
    },
    errors: {
      server: {
        title: "Erreur serveur",
        description:
          "Impossible de récupérer la liste des modèles. Veuillez réessayer.",
      },
      network: {
        title: "Erreur réseau",
        description: "La connexion a échoué. Vérifiez votre connexion.",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite.",
      },
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de filtre invalides.",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Vous devez être connecté pour voir les modèles.",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Vous n'avez pas la permission d'accéder à cette ressource.",
      },
      notFound: {
        title: "Introuvable",
        description: "Aucun modèle trouvé.",
      },
      conflict: {
        title: "Conflit",
        description: "Conflit de requête.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées.",
      },
    },

    success: {
      title: "Modèles chargés",
      description: "Liste des modèles d'IA récupérée.",
    },

    browser: {
      subtitle:
        "Tous les modèles de la plateforme avec leur prix, leur fenêtre de contexte et leur niveau de contenu.",
      adminSubtitle:
        "Les modèles actuels avec leur prix. Les voix d’un même moteur partagent une carte, les anciennes versions sont dans les modèles autorisés.",
      voices: "{{count}} voix",
      emptyTitle: "Aucun modèle ne correspond à ces filtres",
      emptyHint:
        "Choisissez un autre type ou niveau de contenu, ou videz la recherche.",
      clearFilters: "Effacer les filtres",
      toolCalls: "Appels d'outils",
      context: "{{size}} de contexte",
      supportsTools: "✓ outils",
      noModels: "Aucun modèle ne correspond à vos filtres.",
      allLabel: "Tous",
      free: "Gratuit",
      credits: "~{{cost}} cr",
      ctx: "ctx",
    },
  },
};
