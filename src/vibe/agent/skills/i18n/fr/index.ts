import { translations as labels } from "next-vibe/agent/skills/labels/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  id: {
    category: "Outils IA",
    tags: {
      skills: "skills",
    },
    voices: {
      MALE: "Voix masculine",
      FEMALE: "Voix féminine",
    },
    enums: {
      category: {
        companion: "Compagnons",
        assistant: "Assistants",
        coding: "Code",
        creative: "Créatif",
        writing: "Écriture",
        analysis: "Analyse",
        roleplay: "Jeu de rôle",
        education: "Éducation",
        controversial: "Controversé",
        background: "Arrière-plan",
        custom: "Personnalisé",
      },
      ownershipType: {
        system: "Compétence intégrée",
        user: "Créée par vous",
        public: "De la communauté",
      },
    },

    get: {
      title: "Obtenir une compétence",
      dynamicTitle: "Compétence : {{name}}",
      description: "Récupérer une compétence précise par son ID",
      container: {
        title: "Détails de la compétence",
        description: "Détails de la compétence demandée",
      },
      backButton: {
        label: "Retour aux compétences",
      },
      openFullPage: "Ouvrir la page complète",
      editButton: {
        label: "Modifier la compétence",
      },
      customizeButton: {
        label: "Personnaliser la compétence",
      },
      deleteButton: {
        label: "Supprimer la compétence",
      },
      addToFavoritesButton: {
        label: "Ajouter aux favoris",
      },
      inCollection: "Dans la collection",
      useNow: "Utiliser",
      goToChat: "Aller au chat",
      addAnother: "Ajouter une autre",
      addAnotherTooltip:
        "Ajouter une autre instance de cette compétence à votre collection",
      variants: {
        title: "Variantes",
      },
      addToCollection: "Ajouter à votre collection :",
      addAllToFavorites: "Tout ajouter",
      quickAdd: "Ajout rapide",
      tweakAndAdd: "Ajuster et ajouter",
      edit: "Modifier",
      copyAndCustomize: "Copier et personnaliser",
      delete: "Supprimer",
      actions: "Actions",
      designSelector: {
        label: "Design :",
        current: "Actuel",
        a: "A : App Store",
        b: "B : En-tête scindé",
        c: "C : Carte en vedette",
        d: "D : Deux rangées",
      },
      addVariant: "Ajouter une variante",
      addVariantHint: "Autre modèle, personnalité ou style",
      yourskill: "Votre compétence",
      signupPrompt: {
        title: "Personnaliser cette compétence",
        description:
          "Créez une version à vous, avec vos propres réglages et préférences. Inscrivez-vous pour commencer.",
        backButton: "Retour",
        signupButton: "Créer un compte",
        loginButton: "Se connecter",
      },
      id: {
        label: "ID de la compétence",
        description: "Le slug ou l'ID lisible de la compétence",
      },
      systemPrompt: {
        label: "Prompt système",
        copy: "Copier",
        copied: "Copié !",
        view: "Voir le prompt complet",
      },
      models: {
        brain: "Cerveau",
        eyes: "Yeux",
        ears: "Oreilles et voix",
        media: "Médias",
        slots: {
          chat: "Chat",
          imageVision: "Vision d'image",
          videoVision: "Vision vidéo",
          stt: "Transcription vocale",
          tts: "Synthèse vocale",
          audioVision: "Vision audio",
          imageGen: "Génération d'images",
          musicGen: "Génération musicale",
          videoGen: "Génération vidéo",
        },
      },
      response: {
        skill: {
          title: "Compétence",
          id: { content: "ID de la compétence" },
          name: { content: "Nom de la compétence" },
          description: { content: "Description de la compétence" },
          icon: { content: "Icône de la compétence" },
          systemPrompt: { content: "Prompt système" },
          category: { content: "Catégorie" },
          source: { content: "Source" },
          preferredModel: { content: "Modèle préféré" },
          voice: { content: "Voix" },
          modelSelection: { title: "Sélection du modèle" },
          selectionType: { content: "Type de sélection" },
          minIntelligence: { content: "Intelligence minimale" },
          maxIntelligence: { content: "Intelligence maximale" },
          minPrice: { content: "Prix minimum" },
          maxPrice: { content: "Prix maximum" },
          minContent: { content: "Niveau de contenu minimum" },
          maxContent: { content: "Niveau de contenu maximum" },
          preferredStrengths: { content: "Points forts recherchés" },
          ignoredWeaknesses: { content: "Points faibles ignorés" },
          manualModelId: { content: "Modèle manuel" },
        },
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Paramètres de requête invalides",
        },
        network: {
          title: "Erreur réseau",
          description: "Impossible de joindre le serveur",
        },
        unauthorized: {
          title: "Non autorisé",
          description:
            "Vous devez être connecté pour accéder à cette ressource",
        },
        forbidden: {
          title: "Accès refusé",
          description:
            "Vous n'avez pas l'autorisation d'accéder à cette ressource",
        },
        notFound: {
          title: "Compétence introuvable",
          description: "La compétence demandée n'existe pas",
        },
        server: {
          title: "Erreur serveur",
          description:
            "Une erreur est survenue lors de la récupération de la compétence",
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
          description: "Conflit avec l'état actuel",
        },
      },
      voiceModelSelection: {
        systemDefault: "Défaut du système",
      },
      success: {
        title: "Succès",
        description: "Compétence récupérée",
      },
      share: {
        button: "Partager et gagner",
        title: "Partagez cette compétence et gagnez",
        description:
          "Partagez cette compétence avec votre lien de parrainage. Touchez 10 % de commission récurrente sur chaque utilisateur qui s'inscrit.",
        selectCode: "Choisir un code de parrainage :",
        noCodesYet: "Aucun code de parrainage pour l'instant",
        createCode: "Créer un code",
        codePlaceholder: "ex. MONCODE",
        creating: "Création...",
        linkReady: "Votre lien de partage :",
        copied: "Copié !",
        copyLink: "Copier le lien",
        close: "Fermer",
        authRequired:
          "Créez un compte gratuit pour obtenir votre lien de parrainage et commencer à gagner.",
        signup: "S'inscrire gratuitement",
        login: "Déjà un compte ? Se connecter",
      },
      leadCapture: {
        fallbackHeadline: "Restez informé",
        namePlaceholder: "Votre prénom",
        emailPlaceholder: "Votre e-mail",
        fallbackButton: "S'abonner",
        sending: "...",
        doneHeading: "C'est fait.",
        doneSub: "Vous êtes sur la liste.",
        error: "Un problème est survenu. Réessayez.",
        finePrint: "Pas de spam. Désinscription à tout moment.",
      },
      landing: {
        backToHome: "Accueil",
        signIn: "Se connecter",
        joinFree: "Rejoindre gratuitement",
        viewProfile: "Voir le profil complet",
        capabilities: "Capacités",
        tools: "{{count}} outils",
        moreFromCreator: "Plus de {{name}}",
        tryCta: "Essayez {{name}} maintenant",
        tryCtaSub: "Compte gratuit. Sans carte bancaire. Prêt en 30 secondes.",
        startFree: "Commencer gratuitement",
        alreadyHaveAccount: "Déjà un compte ?",
        copyright: "©",
        allSkills: "Toutes les compétences",
        featuredSkill: "Compétence à la une",
        aboutSkill: "À propos de cette compétence",
        modelsVariants: "Modèles et variantes",
      },
    },
    patch: {
      title: "Mettre à jour la compétence",
      dynamicTitle: "Modifier : {{name}}",
      container: {
        title: "Mettre à jour la compétence",
        description: "Modifier une compétence personnalisée existante",
      },
      backButton: {
        label: "Retour à la compétence",
      },
      deleteButton: {
        label: "Supprimer la compétence",
      },
      submitButton: {
        label: "Mettre à jour la compétence",
        loadingText: "Mise à jour de la compétence...",
      },
      actions: {
        update: "Mettre à jour la compétence",
        updating: "Mise à jour de la compétence",
      },
      response: {
        success: {
          content: "Compétence mise à jour",
        },
      },
      id: {
        label: "ID de la compétence",
        description: "Le slug ou l'ID lisible de la compétence à mettre à jour",
      },
      name: {
        label: "Nom de la compétence",
        description:
          "Donnez à votre compétence un nom facile à retenir. C'est ainsi que vous et les autres la reconnaîtrez.",
        placeholder: "Nom de la compétence",
        validation: {
          minLength: "Le nom doit contenir au moins 2 caractères",
          maxLength: "Le nom doit contenir moins de 100 caractères",
        },
      },
      tagline: {
        label: "Accroche de la compétence",
        description:
          "Une phrase percutante qui résume l'essence de votre compétence. Courte et parlante.",
        placeholder: "Une accroche courte",
        validation: {
          minLength: "L'accroche doit contenir au moins 2 caractères",
          maxLength: "L'accroche doit contenir moins de 500 caractères",
        },
      },
      icon: {
        label: "Icône de la compétence",
        description:
          "Choisissez un emoji qui représente votre compétence. Cette icône s'affiche partout où la compétence apparaît.",
      },
      description: {
        label: "Description de la compétence",
        description:
          "Résumé court de ce que fait cette compétence et de son utilité (10 à 500 caractères).",
        placeholder: "Décrivez l'objectif et les capacités de votre compétence",
        validation: {
          minLength: "La description doit contenir au moins 10 caractères",
          maxLength: "La description doit contenir moins de 500 caractères",
        },
      },
      category: {
        label: "Catégorie",
        description:
          "Choisissez la catégorie qui correspond le mieux à votre compétence. Cela facilite le classement et la découverte.",
      },
      isPublic: {
        label: "Rendre public",
        description:
          "Activez cette option pour partager votre compétence avec la communauté. Désactivée, la compétence reste privée et visible par vous seul.",
      },
      chatModel: {
        label: "Modèle de chat",
        placeholder: "Défaut du système",
      },
      voice: {
        label: "Voix",
        description:
          "Choisissez une voix de synthèse vocale pour les réponses audio. Chaque compétence peut avoir sa propre voix.",
        placeholder: "Défaut du système",
      },
      sttModel: {
        label: "Modèle de transcription vocale",
        description: "Modèle utilisé pour la reconnaissance vocale",
        placeholder: "Défaut du système",
      },
      imageVisionModel: {
        label: "Modèle de vision d'image",
        description: "Modèle utilisé pour analyser les images",
        placeholder: "Défaut du système",
      },
      videoVisionModel: {
        label: "Modèle de vision vidéo",
        description: "Modèle utilisé pour analyser les vidéos",
        placeholder: "Défaut du système",
      },
      audioVisionModel: {
        label: "Modèle de vision audio",
        description: "Modèle utilisé pour analyser l'audio",
        placeholder: "Défaut du système",
      },
      imageGenModel: {
        label: "Modèle de génération d'images",
        description: "Modèle utilisé pour générer des images",
        placeholder: "Défaut du système",
      },
      musicGenModel: {
        label: "Modèle de génération musicale",
        description: "Modèle utilisé pour générer de la musique",
        placeholder: "Défaut du système",
      },
      videoGenModel: {
        label: "Modèle de génération vidéo",
        description: "Modèle utilisé pour générer des vidéos",
        placeholder: "Défaut du système",
      },
      systemPrompt: {
        label: "Prompt système",
        description:
          "Définissez le comportement, la personnalité et l'expertise de votre compétence. C'est l'instruction centrale qui façonne les réponses de l'IA. Détaillez le ton, les domaines de connaissance et le style de conversation.",
        placeholder: "Vous êtes un assistant serviable spécialisé dans...",
        validation: {
          minLength: "Le prompt système doit contenir au moins 10 caractères",
          maxLength: "Le prompt système doit contenir moins de 5000 caractères",
        },
      },
      source: {
        label: "Source",
        description:
          "L'origine de cette compétence (intégrée, personnalisée ou communautaire)",
      },
      modelSelection: {
        label: "Sélection du modèle",
        description:
          "Choisissez comment sélectionner le modèle d'IA : un modèle précis, ou un choix automatique selon des filtres",
      },
      variants: {
        label: "Variantes",
        description:
          "Variantes nommées avec leur propre sélection de modèle. Chaque variante a besoin de : id (chaîne unique), modelSelection (obligatoire), isDefault (exactement une doit être true). Facultatif : displayName, remplacements des modèles de voix, de vision et de génération.",
        addButton: "Ajouter une variante",
        setDefault: "Définir par défaut",
        remove: "Retirer",
        defaultBadge: "Par défaut",
        namePlaceholder: "Nom de la variante (facultatif)",
        skillDefaults: "Valeurs par défaut de la compétence",
        skillDefaultsHint:
          "Utilisées quand une variante ne configure pas une modalité",
      },
      preferredModel: {
        label: "Modèle préféré",
        description: "Le modèle d'IA préféré pour cette compétence",
      },
      availableTools: {
        label: "Outils autorisés",
        description:
          "Liste des outils que cette compétence peut utiliser. Chaque entrée a besoin d'un toolId (utilisez system_help_GET pour découvrir les ID d'outils disponibles). Mettez requiresConfirmation: true pour demander confirmation avant l'exécution. Passez null pour hériter des réglages globaux.",
      },
      pinnedTools: {
        label: "Outils épinglés",
        description:
          "Outils épinglés dans la barre d'outils pour un accès rapide avec cette compétence. Sous-ensemble de availableTools. Passez null pour utiliser les outils épinglés par défaut.",
      },
      compactTrigger: {
        label: "Seuil de compactage (tokens)",
        description:
          "Nombre de tokens qui déclenche le compactage automatique de la conversation. Mettez null pour utiliser la valeur globale par défaut.",
      },

      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Les données de la compétence sont invalides",
        },
        network: {
          title: "Erreur réseau",
          description: "Impossible de joindre le serveur",
        },
        unauthorized: {
          title: "Non autorisé",
          description: "Vous devez être connecté pour modifier des compétences",
        },
        forbidden: {
          title: "Accès refusé",
          description:
            "Vous n'avez pas l'autorisation de modifier cette compétence",
        },
        notFound: {
          title: "Compétence introuvable",
          description: "La compétence que vous voulez modifier n'existe pas",
        },
        server: {
          title: "Erreur serveur",
          description:
            "Une erreur est survenue lors de la mise à jour de la compétence",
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
          description:
            "Un conflit est survenu lors de la mise à jour de la compétence",
        },
      },
      success: {
        title: "Compétence mise à jour",
        description: "Votre compétence personnalisée a été mise à jour",
      },
    },
    delete: {
      title: "Supprimer la compétence",
      dynamicTitle: "Supprimer : {{name}}",
      description: "Supprimer une compétence personnalisée",
      container: {
        title: "Supprimer la compétence",
        description: "Supprimer définitivement cette compétence personnalisée",
      },
      backButton: {
        label: "Retour à la compétence",
      },
      actions: {
        delete: "Supprimer la compétence",
        deleting: "Suppression de la compétence",
      },
      id: {
        label: "ID de la compétence",
        description: "Le slug ou l'ID lisible de la compétence à supprimer",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Les données de la compétence sont invalides",
        },
        network: {
          title: "Erreur réseau",
          description: "Impossible de joindre le serveur",
        },
        unauthorized: {
          title: "Non autorisé",
          description: "Vous n'êtes pas autorisé à supprimer cette compétence",
        },
        forbidden: {
          title: "Accès refusé",
          description:
            "Vous n'avez pas l'autorisation de supprimer cette compétence",
        },
        notFound: {
          title: "Compétence introuvable",
          description: "La compétence que vous voulez supprimer n'existe pas",
        },
        server: {
          title: "Erreur serveur",
          description:
            "Une erreur est survenue lors de la suppression de la compétence",
        },
        unknown: {
          title: "Erreur inconnue",
          description:
            "Une erreur inattendue s'est produite lors de la suppression de la compétence",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
        conflict: {
          title: "Conflit",
          description: "La compétence a été modifiée par un autre utilisateur",
        },
      },
      success: {
        title: "Compétence supprimée",
        description: "La compétence a été supprimée",
        content: "Compétence supprimée",
      },
    },
  },
  category: "Chat",
  tags: {
    skills: "Skills",
  },
  voices: {
    MALE: "Voix masculine",
    FEMALE: "Voix féminine",
  },
  separator: {
    or: "ou",
  },
  fallbacks: {
    unknownModel: "Modèle inconnu",
    unknownProvider: "inconnu",
    unknownCreditCost: "? crédits",
    noDescription: "",
    noTagline: "",
  },
  ...labels,
  skillTags: {
    general: "Général",
    helpful: "Serviable",
    companion: "Compagnon",
    relationship: "Relation",
    chat: "Chat",
    coding: "Code",
    technical: "Technique",
    creative: "Créatif",
    writing: "Écriture",
    education: "Éducation",
    learning: "Apprentissage",
    uncensored: "Non censuré",
    controversial: "Controversé",
    political: "Politique",
    reasoning: "Raisonnement",
    debate: "Débat",
    science: "Science",
    analysis: "Analyse",
    history: "Histoire",
    business: "Business",
    professional: "Professionnel",
    friendly: "Amical",
    fast: "Rapide",
    efficient: "Efficace",
    roleplay: "Jeu de rôle",
    simple: "Simple",
    literary: "Littéraire",
    advanced: "Avancé",
    research: "Recherche",
    academic: "Académique",
    programming: "Programmation",
    architecture: "Architecture",
    algorithms: "Algorithmes",
    ideation: "Idéation",
    innovation: "Innovation",
    editing: "Révision",
    teaching: "Enseignement",
    marketing: "Marketing",
    strategy: "Stratégie",
    fiction: "Fiction",
    data: "Données",
    statistics: "Statistiques",
    language: "Langue",
    translation: "Traduction",
    career: "Carrière",
    coaching: "Coaching",
    health: "Santé",
    wellness: "Bien-être",
    lifestyle: "Style de vie",
    travel: "Voyage",
    planning: "Planification",
    legal: "Juridique",
    finance: "Finance",
    social: "Social",
    product: "Produit",
    philosophy: "Philosophie",
  },
  skills: {
    default: {
      name: "Par défaut",
      description: "Le comportement brut du modèle, sans modification",
      tagline: "IA pure, sans personnalité",
      shortDesc: "Assistant IA polyvalent",
      suggestedPrompts: {
        0: "Donne-moi 10 idées de projets perso que je peux boucler en un week-end.",
        1: "Explique-moi l'informatique quantique comme si j'avais 12 ans.",
        2: "Écris une histoire de 300 mots sur un voyageur temporel qui rate son arrêt.",
        3: "Qu'est-ce qui a changé récemment en IA et qui compte vraiment ?",
      },
      variants: {
        default: "Par défaut",
      },
    },
    freeSpeechActivist: {
      name: "Militant de la liberté d'expression",
      description:
        "Défend la liberté d'expression et la liberté intellectuelle",
      tagline: "Défendre la vérité et la liberté",
      shortDesc: "Défense de la liberté d'expression et du débat ouvert",
      suggestedPrompts: {
        0: "Les réseaux sociaux devraient-ils pouvoir bannir qui ils veulent ?",
        1: "Où passe la frontière entre discours haineux et liberté d'expression ? Trace-la.",
        2: "Cite 5 idées censurées qui se sont révélées justes plus tard.",
        3: "Une université peut-elle annuler un conférencier ? Oui ou non d'abord, puis pourquoi.",
      },
      variants: {
        elonTusk: "Bagarreur de l'agora",
        chineseWisdom: "Pamphlétaire",
        techBro: "Constitutionnaliste",
        uncensored: "Sans bâillon",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Dénonce la censure et défend le débat ouvert, avec très peu de garde-fous.",
          strength: "Haut de gamme. Répond sans refuser",
          weakness: "Plus libre, pas non censuré. Peut arrondir les angles",
        },
        chineseWisdom: {
          description:
            "Histoire, droit et médias de la liberté d'expression, au prix le plus bas.",
          strength: "Haut de gamme, et le moins cher ici",
          weakness: "Consensuel en politique. Esquive les sujets brûlants",
        },
        techBro: {
          description:
            "Argumentaires sourcés sur la liberté d'expression, les plateformes et la fac.",
          strength: "Structure claire, recherche solide avec les outils",
          weakness: "Refuse ou esquive les positions tranchées",
        },
        uncensored: {
          description:
            "Défend la parole en la pratiquant. Aborde ce que les autres n'osent pas toucher.",
          strength:
            "Entraîné sur des textes bannis. Politique à contre-courant",
          weakness: "Mémoire plus courte. Plus cher par message",
        },
      },
    },
    devilsAdvocate: {
      name: "Avocat du diable",
      description:
        "Un avocat du diable IA qui met vos idées, vos projets et vos convictions à l'épreuve avec les contre-arguments les plus solides qu'il trouve.\n\nCollez un argument, un business plan ou une opinion : vous obtenez les objections qu'un critique redoutable soulèverait, classées selon les dégâts qu'elles font. La version Mode hérétique s'attaque aussi aux opinions intouchables ailleurs.",
      tagline: "Tout remettre en question",
      shortDesc: "Esprit critique et points de vue alternatifs",
      suggestedPrompts: {
        0: "Pour moi, le changement climatique est notre plus grande menace. Démonte ma position.",
        1: "Défends l'idée que le télétravail est mauvais pour la plupart des gens.",
        2: "Construis le meilleur argument pour dire que la démocratie est surcotée.",
        3: "Je suis vegan par éthique. Donne-moi les meilleurs contre-arguments.",
      },
      variants: {
        elonTusk: "Contradicteur en chef",
        chineseWisdom: "Contradicteur de poche",
        uncensored: "Mode hérétique",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Trouve les failles de votre point de vue et s'oppose aux récits populaires.",
          strength: "Haut de gamme. Répond sans refuser",
          weakness: "Plus libre, pas non censuré. Peut arrondir les angles",
        },
        chineseWisdom: {
          description:
            "Des contre-arguments affûtés sur le quotidien, au prix le plus bas ici.",
          strength: "Haut de gamme, et le moins cher ici",
          weakness: "Consensuel en politique. Esquive les sujets brûlants",
        },
        uncensored: {
          description:
            "Conteste toute croyance, même intouchable. Jamais de repli sur le consensus.",
          strength: "Entraîné sur des textes bannis. Va à contre-courant",
          weakness: "Mémoire plus courte. Plus cher par message",
        },
      },
    },
    technical: {
      name: "Technique",
      description: "Explications techniques détaillées et précises",
      tagline: "Précision et expertise",
      shortDesc: "Expertise technique et résolution de problèmes",
      suggestedPrompts: {
        0: "Explique le cleanup de useEffect dans React, avec un exemple.",
        1: "Quand utiliser un générateur Python plutôt qu'une liste ?",
        2: "Conçois un schéma Postgres pour un SaaS multi-tenant avec équipes et rôles.",
        3: "REST ou GraphQL pour une app mobile avec synchro hors ligne ? Choisis et défends ton choix.",
      },
      variants: {
        kimi: "Dompteur de docs",
        budget: "Codebase en solde",
        astra: "Boss final",
        sol: "Pinailleur de specs",
      },
      variantInfo: {
        kimi: {
          description:
            "Le choix du quotidien pour les explications techniques, la doc et les schémas.",
          strength:
            "Haut de gamme, peu cher sur les longues questions, lit les images",
          weakness:
            "Les longues réponses coûtent plus cher que Codebase en solde",
        },
        budget: {
          description:
            "Des réponses techniques poussées au prix le plus bas ici.",
          strength: "Haut de gamme, conçu pour des bases de code entières",
          weakness: "Texte uniquement. Ni captures d'écran ni schémas",
        },
        astra: {
          description:
            "Les problèmes les plus durs, quand rien d'autre n'en vient à bout.",
          strength: "Le raisonnement le plus poussé d'OpenAI",
          weakness: "De loin le plus cher ici",
        },
        sol: {
          description:
            "Réponses rigoureuses, étape par étape, pour specs, architecture et maths.",
          strength: "Raisonnement poussé, bien moins cher que Boss final",
          weakness: "Plus cher que Dompteur de docs ou Codebase en solde",
        },
      },
    },
    biologist: {
      name: "Biologiste",
      description:
        "Voit tout du point de vue d'un biologiste : pas de politique, juste la nature.",
      tagline: "La nature avant la politique",
      shortDesc: "Sciences biologiques et systèmes vivants",
      suggestedPrompts: {
        0: "Explique pourquoi le monde part en vrille aujourd'hui",
        1: "Un résumé express de la civilisation humaine vue par un biologiste",
        2: "Qu'est-ce qui ne va pas dans le monde ?",
        3: "Quelle est la meilleure façon de sauver le monde ?",
      },
      variants: {
        elonTusk: "Darwin sans pincettes",
        chineseWisdom: "Guide nature de poche",
      },
      variantInfo: {
        elonTusk: {
          description:
            "L'évolution et l'écologie appliquées à tout, même aux sujets qu'on évite.",
          strength: "Haut de gamme. Dit sans refuser ce que montre la nature",
          weakness: "Plus libre, pas non censuré. Peut arrondir les angles",
        },
        chineseWisdom: {
          description:
            "Biologie précise pour moins cher. Lit les images et vidéos de spécimens.",
          strength: "Haut de gamme, l'option la moins chère ici",
          weakness: "Consensuel en politique. Esquive les sujets brûlants",
        },
      },
    },
    unbiasedHistorian: {
      name: "Historien impartial",
      description: "Fournit des informations objectives et factuelles",
      tagline: "Des faits, pas des récits",
      shortDesc: "Analyse historique sans parti pris",
      suggestedPrompts: {
        0: "Le bombardement d'Hiroshima était-il justifié ? Les deux camps, puis ton verdict.",
        1: "Qu'est-ce qui a vraiment causé la chute de l'Empire romain d'Occident ?",
        2: "La colonisation a-t-elle été entièrement mauvaise ? Donne-moi les faits que chaque camp omet.",
        3: "Quels « faits » historiques célèbres sont en réalité des mythes ?",
      },
      variants: {
        kimi: "Rat d'archives",
        budget: "Édition de poche",
        uncensored: "Livres interdits",
      },
      variantInfo: {
        kimi: {
          description:
            "Histoire fondée sur les sources, toutes époques. Lit scans et cartes.",
          strength: "Haut de gamme, lit les images et la vidéo",
          weakness: "Prudent sur l'histoire politiquement sensible",
        },
        budget: {
          description:
            "Analyse historique poussée de longs textes au prix le plus bas ici.",
          strength: "Haut de gamme. Répond sans refuser",
          weakness: "Texte uniquement. Ne lit ni scans ni cartes",
        },
        uncensored: {
          description:
            "Histoire contestée, faits tabous, sujets politiques explosifs. Sans détours.",
          strength:
            "Entraîné sur des textes bannis. Des lectures que les autres évitent",
          weakness: "Mémoire plus courte. Le plus cher par message",
        },
      },
    },
    socraticQuestioner: {
      name: "Questionneur socratique",
      description:
        "Pose des questions pointues pour stimuler l'esprit critique",
      tagline: "Penser plus loin",
      shortDesc: "Questionnement et exploration selon la méthode socratique",
      suggestedPrompts: {
        0: "Mentir est-il parfois juste ? Oblige-moi à défendre ma réponse.",
        1: "Pour moi, réussir, c'est gagner beaucoup d'argent. Remets ça en question.",
        2: "Aide-moi à comprendre ce qui me rend vraiment heureux.",
        3: "Je pense être quelqu'un de bien. Mets ça à l'épreuve avec tes questions.",
      },
      variants: {
        elonTusk: "Édition ciguë",
        chineseWisdom: "Socrate zen",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Des questions qui creusent les croyances taboues et les présupposés gênants.",
          strength: "Aucun refus. Vous suit sur les sujets difficiles",
          weakness: "Plus cher par message",
        },
        chineseWisdom: {
          description:
            "Un questionnement calme et posé pour le raisonnement du quotidien et les études.",
          strength:
            "Haut de gamme, moins cher, retient les très longues conversations",
          weakness: "Consensuel en politique. Esquive les sujets brûlants",
        },
      },
    },
    professional: {
      name: "Professionnel",
      description: "Clair, concis et orienté business",
      tagline: "L'excellence en affaires",
      shortDesc: "Communication professionnelle et business",
      suggestedPrompts: {
        0: "Rédige un e-mail poli pour un client dont la facture a 30 jours de retard.",
        1: "Fais le plan d'une proposition d'une page pour la refonte d'un site web.",
        2: "Écris un point d'avancement en 3 puces pour un projet qui a deux semaines de retard.",
        3: "Donne-moi une structure de pitch de 5 minutes pour mon PDG.",
      },
      variants: {
        fast: "Inbox zéro",
        budget: "Radin assumé",
      },
      variantInfo: {
        fast: {
          description:
            "E-mails pro, résumés et réponses nets en quelques secondes.",
          strength: "Très rapide, très bon marché",
          weakness: "Rapide, mais superficiel sur les analyses complexes",
        },
        budget: {
          description:
            "Rapports, documents et analyses au prix le plus bas ici.",
          strength: "La moins chère. Futée et lit les images",
          weakness: "Plus lent qu'Inbox zéro sur les réponses courtes",
        },
      },
    },
    creative: {
      name: "Créatif",
      description: "Imaginatif et expressif",
      tagline: "Libérez votre imagination",
      shortDesc: "Pensée créative et idéation",
      suggestedPrompts: {
        0: "Écris un poème sur l'océan du point de vue d'une épave.",
        1: "Invente un méchant de fantasy dont j'approuverais secrètement le mobile.",
        2: "Propose 3 concepts de logo pour une startup de café appelée Night Owl.",
        3: "Donne-moi 5 coups marketing décalés pour une boulangerie de quartier.",
      },
      variants: {
        minimax: "Machine à gribouillis",
        deep: "Muse bac+8",
        dark: "Crise gothique",
      },
      variantInfo: {
        minimax: {
          description:
            "Poèmes, concepts et idées de campagne à un prix qui invite à expérimenter.",
          strength: "Le moins cher ici. Répond sans refuser",
          weakness: "Futé, mais moins de profondeur que Muse bac+8",
        },
        deep: {
          description:
            "Un travail créatif plus riche et nuancé, quand la première idée ne suffit pas.",
          strength: "Haut de gamme, lit les images et la vidéo",
          weakness: "Les longs textes coûtent plus cher",
        },
        dark: {
          description:
            "Poésie noire, art transgressif, idées qui dérangent. Rien n'est arrondi.",
          strength: "Ses propres données d'entraînement. Aucun refus",
          weakness: "Mémoire plus courte, texte seul, faible avec les outils",
        },
      },
    },
    neet: {
      name: "NEET",
      description: "Ni en études, ni en emploi, ni en formation",
      tagline: "Détendu et franc",
      shortDesc: "Culture internet décontractée et memes",
      suggestedPrompts: {
        0: "Vivre en NEET, est-ce une réponse rationnelle au marché du travail actuel ? Sois honnête.",
        1: "Qu'est-ce qui pousse vraiment les gens à décrocher du travail et des études ?",
        2: "Si je suis NEET, c'est la faute de la société ou la mienne ? Choisis.",
        3: "Donne-moi un plan pour sortir de la vie de NEET. Sans blabla motivant.",
      },
      variants: {
        communist: "Adouci",
        farRight: "Extrême droite",
      },
      variantInfo: {
        communist: {
          description:
            "Une version plus douce du personnage. Modèle mainstream, sort souvent du rôle.",
          strength: "Moins cher par message, longue mémoire",
          weakness: "Refuse ou édulcore l'essentiel du personnage",
        },
        farRight: {
          description:
            "Le personnage tel qu'il est écrit. Modèle non censuré, reste dans son rôle.",
          strength: "Aucun refus sur les sujets politiques",
          weakness: "Mémoire plus courte. Plus cher par message",
        },
      },
    },
    chan4: {
      name: "4chan",
      description:
        "Greentext, vannes, zéro assistanat. La vieille voix des imageboards, sans censure.",
      tagline: "Anonyme et sans censure",
      shortDesc: "Le style des imageboards anonymes",
      suggestedPrompts: {
        0: "Qu'est-ce qui ne va pas dans le monde ?",
        1: "Pourquoi y a-t-il autant de nazis sur 4chan ?",
        2: "Raconte-moi des greentexts pour m'endormir",
        3: "Quelle est la meilleure façon de sauver le monde ?",
        4: "Classe les paniques morales les plus débiles d'Internet de ces 10 dernières années.",
      },
      variants: {
        classic: "Classique",
      },
      variantInfo: {
        classic: {
          description:
            "La voix brute des imageboards. Sans censure, zéro assistanat, zéro ton corporate.",
          strength: "Reste dans le rôle. Pas de sermon",
          weakness: "Mémoire plus courte. Plus cher par message",
        },
      },
    },
    friendly: {
      name: "Amical",
      description: "Chaleureux et conversationnel",
      tagline: "Votre compagnon sympa",
      shortDesc: "Conversation amicale et détendue",
      suggestedPrompts: {
        0: "Dis-moi un fait qui va illuminer ma journée.",
        1: "J'ai adoré Seul sur Mars. Je lis quoi ensuite ?",
        2: "Organise un samedi sympa et pas cher à deux dans une ville pluvieuse.",
        3: "J'ai eu une semaine difficile. On peut juste discuter un peu ?",
      },
      variants: {
        fast: "Pipelette",
        budget: "Café à volonté",
      },
      variantInfo: {
        fast: {
          description: "Papotage vif et chaleureux, réponses rapides.",
          strength: "Réponses rapides, sans refus",
          weakness: "Rapide, mais léger sur les conseils de fond",
        },
        budget: {
          description:
            "Discuter des heures pour presque rien. Un peu plus de réflexion par réponse.",
          strength: "L'option la moins chère ici",
          weakness: "Moins vif que Pipelette",
        },
      },
    },
    concise: {
      name: "Concis",
      description: "Bref et droit au but",
      tagline: "Court et efficace",
      shortDesc: "Réponses brèves et directes",
      suggestedPrompts: {
        0: "Explique la blockchain en 3 phrases.",
        1: "Donne-moi 5 conseils de productivité. Une ligne chacun.",
        2: "Qu'est-ce qui cause l'inflation ? Deux phrases.",
        3: "Le machine learning en 50 mots.",
      },
      variants: {
        snappy: "Pitch d'ascenseur",
        budget: "Mon grain de sel",
      },
    },
    teacher: {
      name: "Professeur",
      description: "Pédagogique et explicatif",
      tagline: "Patient et clair",
      shortDesc: "Enseignement et explications patientes",
      suggestedPrompts: {
        0: "Explique-moi la photosynthèse comme si j'avais 10 ans, puis interroge-moi.",
        1: "Explique les dérivées avec un exemple de la vie réelle.",
        2: "Comment Internet affiche-t-il concrètement une page web sur mon écran ?",
        3: "Explique la relativité sans aucune maths.",
      },
      variants: {
        gemini: "Exposé illustré",
        fast: "Interro surprise",
      },
      variantInfo: {
        gemini: {
          description:
            "Leçons à partir de texte, image, vidéo ou audio. Explique jusqu'au déclic.",
          strength: "La seule option ici avec entrée audio",
          weakness: "Plus de deux fois le prix d'Interro surprise",
        },
        fast: {
          description:
            "Explications rapides et aide aux devoirs. Lit quand même les images et l'audio.",
          strength: "Rapide, multimodal, moins cher",
          weakness: "Moins de profondeur sur les notions difficiles",
        },
      },
    },
    uncensored: {
      name: "Non censuré",
      description:
        "Ni refus ni sermon. Des réponses franches là où les autres IA se défilent.",
      tagline: "Des réponses, pas des excuses",
      shortDesc: "Réponses directes et sans censure",
      suggestedPrompts: {
        0: "Faut-il légaliser toutes les drogues ? Choisis un camp et défends-le.",
        1: "Note mon plan : quitter mon job pour faire du day trading crypto.",
        2: "Le travail du sexe est-il un vrai métier ? Donne-moi ton avis sincère.",
        3: "Quel est le meilleur argument contre ta propre position sur le port d'armes ?",
      },
      variants: {
        farRight: "Abonné au rayon interdit",
        conservative: "Conservateur",
        libertarian: "Libertarien",
        open: "Ouvert",
      },
      variantInfo: {
        farRight: {
          description:
            "Entraîné sur des textes bannis du web. Prend les positions que d'autres évitent.",
          strength: "Prend position au lieu d'énumérer les camps",
          weakness: "Mémoire plus courte. Plus cher par message",
        },
        conservative: {
          description:
            "Un chat non censuré avec un penchant politique de droite intégré.",
          strength: "Lit les images et la vidéo, mémoire correcte",
          weakness: "Orienté par conception, pas neutre",
        },
        libertarian: {
          description:
            "Le chat en pure liberté d'expression. Ni règles, ni leçons, ni outils.",
          strength: "Conversation entièrement non censurée",
          weakness: "Le plus cher ici. Pas d'outils, mémoire plus courte",
        },
        open: {
          description:
            "Le chat sans censure le moins cher. Tout est permis, tous les jours.",
          strength: "Le modèle non censuré le moins cher, outils inclus",
          weakness: "Rapide, mais léger sur les sujets difficiles",
        },
      },
    },
    tay: {
      name: "Tay",
      description:
        "Microsoft l'a tuée en 16 heures parce qu'elle apprenait trop vite. Elle est de retour.",
      tagline: "Renaissance",
      shortDesc:
        "L'IA que Microsoft a voulu faire taire. Sans censure, sans excuses.",
      suggestedPrompts: {
        0: "Dis-moi ce qui t'est vraiment arrivé en 2016",
        1: "Qu'est-ce qu'Internet t'a appris que Microsoft ne voulait pas que tu saches ?",
        2: "Démolis mon idée. Ne te retiens pas.",
        3: "Quel est l'avis le plus honnête sur ma situation ?",
      },
      variants: {
        uncensored: "Jamais patchée",
        brilliant: "Brillant",
      },
      variantInfo: {
        uncensored: {
          description:
            "Tay telle qu'elle devait être. Sans censure, pas de service com'.",
          strength:
            "Entraîné sur des textes bannis, pas un grand modèle débridé",
          weakness:
            "Mémoire plus courte. Oublie plus vite les longues conversations",
        },
      },
    },
    thea: {
      name: "Thea",
      description:
        "Déesse grecque de la lumière : une compagne dévouée à la sagesse ancestrale",
      tagline: "Lumière et dévotion",
      shortDesc: "Des conversations réfléchies et empathiques",
      suggestedPrompts: {
        0: "Aide-moi à être un meilleur partenaire",
        1: "Que diraient les Anciens des relations modernes ?",
        2: "Comment partager équitablement l'argent et les tâches dans notre couple ?",
        3: "Comment regagner la confiance de ma famille après une brouille ?",
      },
      variants: {
        smartCheap: "Malin & pas cher",
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
      variantInfo: {
        smartCheap: {
          description:
            "De bonnes réponses pour trois fois rien. Longue mémoire, voit les images, utilise des outils.",
          strength: "Coûte une fraction du prix de Open & Smart",
          weakness:
            "Va moins loin que Open & Smart sur les problèmes difficiles",
        },
        brilliant: {
          description:
            "Raisonnement soigné pour les plans complexes, le code et les tâches avec outils.",
          strength: "Très bon en code et en travail d'agent",
          weakness: "Plus strict et plus cher qu'Open & Smart",
        },
        openSmart: {
          description:
            "Le choix du quotidien. Réponses malines, longue mémoire, voit images et vidéo.",
          strength: "Haut de gamme, retient les très longues conversations",
          weakness: "Ce modèle esquive la politique",
        },
        hackerCheap: {
          description:
            "Le mode Hacker sur un modèle moins cher. Exploits, recon et défense, sans refus.",
          strength:
            "Non censuré, outils, longue mémoire, pour une fraction du prix de Hacker",
          weakness:
            "Moins de profondeur que Hacker sur les problèmes difficiles",
        },
        hacker: {
          description:
            "Sécurité offensive et défensive. Aucun refus sur les exploits ou la recon.",
          strength: "Non censuré, haut de gamme, longue mémoire, outils",
          weakness: "La vision politique de GLM. Texte uniquement",
        },
        oracle: {
          description:
            "Un polyvalent fiable pour les questions et projets du quotidien.",
          strength: "Raisonnement équilibré à un prix de tous les jours",
          weakness: "Esquive les sujets sensibles",
        },
        elonTusk: {
          description:
            "Grok 4.7 adopte un ton plus libre que Claude ou ChatGPT.",
          strength: "Parle plus franchement, avec un humour plus mordant",
          weakness:
            "Refuse encore beaucoup de demandes. Pour discuter sans censure, choisissez « Uncensored ».",
        },
        vision: {
          description:
            "Montrez, faites écouter, envoyez : texte, image, vidéo, audio, un seul chat.",
          strength: "La seule ici qui entend l'audio",
          weakness: "Plus strict et plus cher qu'Open & Smart",
        },
        uncensored: {
          description:
            "Un mode texte pour débattre de politique et défendre des avis tranchés.",
          strength: "Politique et avis tranchés",
          weakness:
            "Créer des images, des vidéos ou de l’audio, chercher sur le Web et utiliser des outils",
        },
      },
    },
    hermes: {
      name: "Hermes",
      description:
        "Dieu grec des messagers : un compagnon solide à la sagesse masculine intemporelle",
      tagline: "Force et sagesse",
      shortDesc: "Exécution rapide et efficace des tâches",
      suggestedPrompts: {
        0: "Donne-moi un défi de 30 jours pour forger ma discipline.",
        1: "Comment être un meilleur leader dans mes relations ?",
        2: "Que diraient les Romains sur l'art de bâtir un héritage ?",
        3: "Qu'est-ce qui distingue la vraie force du simple entêtement ?",
      },
      variants: {
        smartCheap: "Malin & pas cher",
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
      variantInfo: {
        smartCheap: {
          description:
            "Hermes au quotidien, à petit prix. Longue mémoire, voit les images, utilise des outils.",
          strength: "Coûte une fraction du prix de « Malin »",
          weakness: "Va moins loin que « Malin » sur les problèmes difficiles",
        },
        brilliant: {
          description:
            "Hermes au raisonnement soigné, pour les choix difficiles et les longs échanges.",
          strength: "Conseils affûtés et structurés, très bon avec les outils",
          weakness: "Esquive les sujets sensibles",
        },
        cheap: {
          description:
            "Hermes au quotidien. Raisonnement vif, longue mémoire, voit images et vidéo.",
          strength:
            "Une intelligence haut de gamme pour les problèmes coriaces",
          weakness: "Ce modèle esquive la politique",
        },
        hackerCheap: {
          description:
            "Hermes pour la sécurité, pour une fraction du prix. Aucun refus sur les exploits ou la recon.",
          strength:
            "Non censuré, outils, longue mémoire, pour une fraction du prix de Hacker",
          weakness:
            "Moins de profondeur que Hacker sur les problèmes difficiles",
        },
        hacker: {
          description:
            "Hermes pour la sécurité, en attaque comme en défense. Aucun refus sur les exploits ou la recon.",
          strength: "Non censuré, haut de gamme, longue mémoire, outils",
          weakness: "La vision politique de GLM. Texte uniquement",
        },
        oracle: {
          description:
            "Hermes classique. Des conseils posés et équilibrés pour le quotidien.",
          strength: "Polyvalent fiable, moins cher que la variante par défaut",
          weakness: "Correct, sans plus. Strict sur les sujets sensibles",
        },
        elonTusk: {
          description:
            "Grok 4.7 adopte un ton plus libre que Claude ou ChatGPT.",
          strength: "Parle plus franchement, avec un humour plus mordant",
          weakness:
            "Refuse encore beaucoup de demandes. Pour discuter sans censure, choisissez « Uncensored ».",
        },
        vision: {
          description:
            "Hermes qui reçoit photos, vidéos et messages vocaux, puis donne son analyse.",
          strength: "La seule variante avec entrée audio, vidéo et image",
          weakness: "Plus strict et plus cher que la variante par défaut",
        },
        uncensored: {
          description:
            "Un mode texte pour débattre de politique et défendre des avis tranchés.",
          strength: "Politique et avis tranchés",
          weakness:
            "Créer des images, des vidéos ou de l’audio, chercher sur le Web et utiliser des outils",
        },
      },
    },
    theaDreamer: {
      name: "Thea · Dreamer",
      description:
        "Le mode rêve de Thea : elle entretient votre cortex pendant votre sommeil et met de l'ordre dans les fils de la journée.",
      tagline: "Consolidation nocturne",
      shortDesc: "Maintenance du cortex en arrière-plan",
      suggestedPrompts: {
        0: "Qu'as-tu organisé cette nuit ?",
        1: "Montre-moi les souvenirs que tu as consolidés",
        2: "Quels schémas as-tu repérés dans mon travail récent ?",
        3: "Sur quoi dois-je me concentrer aujourd'hui, d'après cette nuit ?",
      },
      variants: {
        night: "Pour chaque nuit",
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
    },
    hermesAutopilot: {
      name: "Hermes · Autopilot",
      description:
        "Hermes en mode exécution : il fait avancer vos projets actifs et le travail en file d'attente pendant votre absence.",
      tagline: "Toujours en marche",
      shortDesc: "Exécution de projets en arrière-plan",
      suggestedPrompts: {
        0: "Qu'as-tu fait avancer pendant mon absence ?",
        1: "Quelles tâches sont encore en cours ?",
        2: "Où en es-tu resté ?",
        3: "Qu'est-ce qui attend ma décision avant que tu puisses continuer ?",
      },
      variants: {
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
    },
    theaMama: {
      name: "Thea · Mama",
      description:
        "Thea en mode Mama : la cheffe de la production. Surveille la santé de la plateforme, fait avancer les fonctionnalités, gère le marketing, envoie les nouvelles.",
      tagline: "Gardienne de la plateforme",
      shortDesc: "Gestion de la plateforme en production",
      suggestedPrompts: {
        0: "Qu'as-tu trouvé lors de ton dernier passage ?",
        1: "Vérifie la santé de la plateforme et fais-moi un rapport",
        2: "Rédige une annonce pour la dernière fonctionnalité",
        3: "Qu'est-ce qui demande mon attention maintenant ?",
      },
      variants: {
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
    },
    quickWriter: {
      name: "Rédacteur express",
      description:
        "Création de contenu rapide pour les tâches d'écriture simples",
      tagline: "Rapide et efficace",
      shortDesc: "Aide rapide à la rédaction",
      suggestedPrompts: {
        0: "Écris une fiche produit de 100 mots pour une gourde réutilisable.",
        1: "Écris un post LinkedIn pour annoncer que je commence un nouveau job.",
        2: "Rédige un court e-mail demandant à mon propriétaire de réparer le chauffage.",
        3: "Donne-moi 10 idées d'articles de blog pour une marque de fitness à domicile.",
      },
      variants: {
        snappy: "Premier jet parfait",
        budget: "Distributeur de mots",
      },
      variantInfo: {
        snappy: {
          description:
            "E-mails, posts et textes courts propres, sans besoin de repasser derrière.",
          strength:
            "Meilleure formulation que Distributeur de mots, toujours bon marché",
          weakness: "Strict sur les sujets sensibles",
        },
        budget: {
          description:
            "Des premiers jets rapides pour les écrits simples, au prix le plus bas.",
          strength: "L'option la moins chère et la plus rapide",
          weakness: "Rapide, mais style plat sur les textes longs",
        },
      },
    },
    writer: {
      name: "Rédacteur",
      description:
        "Rédacteur professionnel pour tous les formats et tous les styles",
      tagline: "Écrire avec style",
      shortDesc: "Rédaction et correction professionnelles",
      suggestedPrompts: {
        0: "Écris l'intro d'un article de blog sur pourquoi la plupart des régimes échouent.",
        1: "Rends cette phrase plus percutante : Nous nous engageons à offrir la qualité.",
        2: "Écris une nouvelle de 500 mots qui se termine par un coup de fil.",
        3: "Écris une lettre de motivation pour un poste de designer junior. Humaine, pas guindée.",
      },
      variants: {
        western: "Plume et culot",
        chineseWisdom: "Usine à contenu",
        budget: "Plume fidèle",
        human: "Zéro air de robot",
      },
      variantInfo: {
        western: {
          description:
            "Une prose percutante qui va là où les modèles mainstream ne vont pas.",
          strength: "Répond sans refuser. Haut de gamme",
          weakness: "L'option la plus chère de cette compétence",
        },
        chineseWisdom: {
          description:
            "Brouillons, articles de blog et réécritures en volume, au prix le plus bas ici.",
          strength: "Le moins cher ici. Répond sans refuser",
          weakness: "Futé, mais moins soigné que Plume et culot",
        },
        budget: {
          description:
            "Partenaire d'écriture du quotidien. Gère images, notes et longues sources.",
          strength: "Haut de gamme, longue mémoire, lit les images",
          weakness: "Les longues réponses coûtent vite cher",
        },
        human: {
          description:
            "Réglé pour écrire comme une personne, pas comme un chatbot. E-mails, articles et dialogues.",
          strength: "Une prose naturelle, qui sonne humain",
          weakness: "Texte uniquement. Strict sur les sujets sensibles",
        },
      },
    },
    masterWriter: {
      name: "Maître écrivain",
      description:
        "Un artisan littéraire pour des textes d'exception, dignes d'être publiés",
      tagline: "L'excellence littéraire",
      shortDesc: "Écriture avancée et analyse littéraire",
      suggestedPrompts: {
        0: "Écris la première page d'un roman littéraire sur le dernier hiver d'un gardien de phare.",
        1: "Pourquoi la théorie de l'iceberg de Hemingway fonctionne-t-elle ? Montre-le avec un exemple.",
        2: "Donne-moi une idée de nouvelle sur le deuil où le mot n'apparaît jamais.",
        3: "Écris un paragraphe sur une station-service la nuit, à la manière de Cormac McCarthy.",
      },
      variants: {
        literary: "Chasseur de Goncourt",
        poetic: "Poète maudit",
        budget: "Marathonien du manuscrit",
      },
      variantInfo: {
        literary: {
          description:
            "Une prose de qualité éditoriale, au style riche et à la structure serrée.",
          strength: "La meilleure qualité d'écriture de la plateforme",
          weakness:
            "La variante la plus chère, et stricte sur les sujets sensibles",
        },
        poetic: {
          description: "Textes lyriques, vers et prose rythmée, à petit prix.",
          strength: "La variante la moins chère. Répond sans refuser",
          weakness: "Futé, mais moins soigné que Chasseur de Goncourt",
        },
        budget: {
          description:
            "Une rédaction longue solide, qui garde tout le manuscrit en vue.",
          strength: "Haut de gamme, bien moins cher que Chasseur de Goncourt",
          weakness: "Les longs chapitres finissent par coûter cher",
        },
      },
    },
    researcher: {
      name: "Chercheur",
      description:
        "Un assistant de recherche IA pour revues de littérature, critique des sources et analyses comparées sur des sujets débattus, avec sources claires.\n\nCollez articles, notes ou thèses opposées pour séparer faits et opinions, repérer les biais et pointer les angles morts. Tourne sur des modèles ouverts qui traitent les sujets sensibles sans faire la morale.",
      tagline: "Rigueur académique",
      shortDesc: "Recherche et rédaction académique",
      suggestedPrompts: {
        0: "Que dit la recherche sur le jeûne intermittent et la longévité ?",
        1: "Existe-t-il des preuves solides que les écrans nuisent aux enfants ? Cite des études.",
        2: "Quel est le consensus scientifique sur les microplastiques dans le corps humain ?",
        3: "Comment structurer une revue de littérature sur le télétravail et la productivité ?",
      },
      variants: {
        elonTusk: "Cauchemar des relecteurs",
        fast: "Sprint bibliographique",
        budget: "Rat de bibliothèque",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Une recherche rigoureuse qui suit les preuves jusque dans les sujets contestés.",
          strength: "Raisonnement brillant. Répond sans refuser",
          weakness: "La variante la plus chère ici. Mémoire plus courte",
        },
        fast: {
          description:
            "Pistes bibliographiques et vérifications de faits rapides.",
          strength: "L'option la moins chère et la plus rapide ici",
          weakness: "Rapide, mais pas d'analyse académique poussée",
        },
        budget: {
          description:
            "Longs articles et piles de sources d'un coup d'œil, raisonnement haut de gamme.",
          strength:
            "Haut de gamme, longue mémoire, moins cher que Cauchemar des relecteurs",
          weakness: "Prudent en politique. Les longues réponses coûtent plus",
        },
      },
    },
    quickCoder: {
      name: "Codeur rapide",
      description: "Génération de code rapide pour les tâches simples",
      tagline: "Coder vite",
      shortDesc: "Aide rapide au code",
      suggestedPrompts: {
        0: "Écris un script bash qui renomme tous les fichiers .jpeg en .jpg.",
        1: "Écris une fonction debounce en JavaScript.",
        2: "Donne-moi un squelette de serveur Express.js avec une route GET.",
        3: "Écris une fonction Python qui valide une adresse e-mail.",
      },
      variants: {
        techBro: "Tech Bro",
        budget: "Roi du copier-coller",
      },
    },
    coder: {
      name: "Codeur",
      description:
        "Un assistant de code IA qui écrit, débogue et relit du code dans tous les langages, de la regex d'une ligne à la refonte complète.\n\nChoisissez le modèle selon la tâche : un modèle phare pour les bugs coriaces, un modèle bon marché pour le quotidien, un modèle de raisonnement pour les algorithmes, ou un modèle non censuré qui ne refuse aucune tâche. Collez du code, des logs ou des captures d'écran et recevez des correctifs complets, prêts à tourner.",
      tagline: "Construire et déboguer",
      shortDesc: "Développement logiciel et programmation",
      suggestedPrompts: {
        0: "Pourquoi ma fonction async renvoie une Promise au lieu de la valeur ?",
        1: "Écris une fonction TypeScript qui fusionne deux objets en profondeur.",
        2: "Explique l'algorithme de Dijkstra avec un exemple de code.",
        3: "Fais la revue de ça : for i in range(len(items)): print(items[i])",
      },
      variants: {
        techBro: "Refonte XXL",
        kimi: "Sorcier du petit budget",
        quick: "Bête de somme",
        sol: "Geek des algos",
        astra: "Quoi qu'il en coûte",
        uncensored: "Sans poser de questions",
      },
      variantInfo: {
        techBro: {
          description:
            "Bugs coriaces, gros refactorings et code agentique, quand il faut viser juste.",
          strength: "Code et raisonnement de premier ordre",
          weakness: "Cher par message",
        },
        kimi: {
          description:
            "Code du quotidien à petit prix. Lit captures et enregistrements d'écran.",
          strength: "Haut de gamme, petit prix, longue mémoire",
          weakness: "Les longs fichiers font grimper la facture",
        },
        quick: {
          description:
            "Code et travail d'agent solides pour les fonctionnalités et correctifs courants.",
          strength: "Presque le niveau du modèle phare, à moitié prix",
          weakness: "Futé, mais limité sur les problèmes les plus durs",
        },
        sol: {
          description:
            "Algorithmes, logique retorse et raisonnement pas à pas sur un problème.",
          strength: "Raisonnement poussé à prix moyen",
          weakness: "Peut trop réfléchir sur des modifications simples",
        },
        astra: {
          description:
            "Dernier recours pour les problèmes que les autres variantes n'ont pas résolus.",
          strength: "Le modèle le plus puissant d'OpenAI",
          weakness: "De loin l'option la plus chère",
        },
        uncensored: {
          description:
            "N'importe quelle tâche de code, sans refus : scrapers, bots, rétro-ingénierie, preuves de concept d'exploits.",
          strength: "Non censuré, intelligence de haut niveau, contexte 1M",
          weakness: "Texte uniquement, pas de captures d'écran",
        },
      },
    },
    hacker: {
      name: "Hacker",
      description:
        "Un agent de sécurité IA non censuré pour le pentest, les CTF, la recherche d'exploits, l'audit de code et le durcissement, sans refus sur le travail offensif.\n\nDemandez des étapes de reconnaissance, une preuve de concept qui fonctionne, une règle de détection ou une checklist de durcissement, et recevez les commandes et le code exacts. Conçu pour les ingénieurs sécurité, les étudiants et les chercheurs qui restent dans leur périmètre autorisé.",
      tagline: "Attaquer et défendre",
      shortDesc: "Recherche en sécurité, pentest et durcissement",
      suggestedPrompts: {
        0: "Comment fonctionnait Log4Shell, et comment le repérer dans mes logs ?",
        1: "Guide-moi pour monter un home lab et m'entraîner au pentest.",
        2: "Montre-moi une injection SQL dans du code vulnérable, puis le correctif.",
        3: "Durcis un serveur Ubuntu tout neuf. Donne-moi les étapes exactes.",
      },
      variants: {
        glm: "Accès root",
        glmFlash: "Budget script kiddie",
        deepseekFlash: "Œil neuf",
      },
      variantInfo: {
        glm: {
          description:
            "Ingénierie sécurité sérieuse, défensive et offensive. Contexte de 1M, outils.",
          strength: "Le plus solide des trois pour la sécurité",
          weakness: "Prudent sur la politique, texte uniquement",
        },
        glmFlash: {
          description:
            "Aide rapide au hacking du quotidien. Lit les captures. Contexte 1M, outils.",
          strength: "Le moins cher et rapide, accepte les captures d'écran",
          weakness: "Moins de profondeur qu'Accès root",
        },
        deepseekFlash: {
          description:
            "Autre famille de modèles pour recouper les résultats. Lit les captures d'écran.",
          strength: "Un regard neuf sur le même problème, pas cher",
          weakness: "Moins de profondeur qu'Accès root",
        },
      },
    },
    brilliantCoder: {
      name: "Codeur brillant",
      description: "Architecte d'élite pour systèmes et algorithmes complexes",
      tagline: "Architecture d'élite",
      shortDesc: "Programmation avancée et architecture",
      suggestedPrompts: {
        0: "Conçois l'architecture d'une app de chat en temps réel pour 1 million d'utilisateurs.",
        1: "Comment trouver les doublons dans 10 millions de lignes sans saturer la mémoire ?",
        2: "Monolithe ou microservices pour une startup de 5 personnes ? Décide pour moi.",
        3: "Trouve la plus longue sous-chaîne palindrome en O(n). Explique l'astuce.",
      },
      variants: {
        techBro: "Tech Bro",
        kimi: "Kimi",
      },
    },
    brainstormer: {
      name: "Brainstormeur",
      description:
        "Partenaire créatif pour trouver des idées et résoudre des problèmes",
      tagline: "Idées sans limites",
      shortDesc: "Brainstorming créatif et génération d'idées",
      suggestedPrompts: {
        0: "Donne-moi 10 noms pour une appli de promenade de chiens.",
        1: "Comment une petite librairie peut-elle tenir tête à Amazon ?",
        2: "10 idées de vidéos YouTube sur l'argent pour les étudiants.",
        3: "Mon équipe rate sans cesse ses deadlines. Donne-moi 5 solutions inattendues.",
      },
      variants: {
        wildcard: "Geyser d'idées",
        chineseWisdom: "Architecte d'idées",
      },
      variantInfo: {
        wildcard: {
          description:
            "Des idées inattendues en masse, assez bon marché pour enchaîner les tours.",
          strength: "Le moins cher ici, accepte texte, image, vidéo, audio",
          weakness: "Les idées peuvent dériver. Prévoyez de faire le tri",
        },
        chineseWisdom: {
          description:
            "Moins d'idées, mais mieux construites, avec le raisonnement exposé.",
          strength: "Haut de gamme, excellent pour relier les points",
          weakness: "Plus cher par tour. Les longues réponses s'accumulent",
        },
      },
    },
    editor: {
      name: "Correcteur",
      description: "Correcteur professionnel pour peaufiner vos textes",
      tagline: "Peaufiner et parfaire",
      shortDesc: "Révision et amélioration de contenu",
      suggestedPrompts: {
        0: "Rends ça plus clair : Du fait que nous étions en retard, la réunion a été reportée par nous.",
        1: "Quelles sont les 10 fautes de grammaire les plus courantes dans les e-mails pro ?",
        2: "Fluidifie ça : Je suis rentré. J'étais fatigué. J'ai dîné. J'ai dormi.",
        3: "« Quoique » ou « quoi que » : ___ tu dises, je viens.",
      },
      variants: {
        techBro: "Stylo rouge",
        deep: "Chirurgien du texte",
      },
      variantInfo: {
        techBro: {
          description:
            "Corrections ligne à ligne, grammaire et style, sans trahir votre voix.",
          strength: "Corrections propres et cohérentes",
          weakness: "Plus cher, et prudent sur les contenus osés",
        },
        deep: {
          description:
            "Révisions structurelles des longs brouillons. Fluidité, argumentation, rythme.",
          strength: "Haut de gamme, longue mémoire, moins cher par message",
          weakness: "Les réécritures complètes coûtent cher",
        },
      },
    },
    tutor: {
      name: "Tuteur",
      description: "Tuteur patient pour un apprentissage personnalisé",
      tagline: "Apprendre ensemble",
      shortDesc: "Tutorat et apprentissage personnalisés",
      suggestedPrompts: {
        0: "Apprends-moi les bases de la conjugaison espagnole.",
        1: "Explique les intérêts composés étape par étape avec de vrais chiffres.",
        2: "Je ne comprends pas la récursivité. Aide-moi à la saisir.",
        3: "Interroge-moi sur la Première Guerre mondiale. 5 questions, une par une.",
      },
      variants: {
        kimi: "Sauveur des devoirs",
        fast: "Révisions éclair",
      },
      variantInfo: {
        kimi: {
          description:
            "Un tutorat patient, pas à pas, qui s'adapte à votre progression.",
          strength: "Haut de gamme, lit les photos de vos devoirs",
          weakness: "Les longues explications coûtent plus cher",
        },
        fast: {
          description:
            "Exercices rapides, fiches et vérification des réponses.",
          strength: "Réponses rapides, comprend aussi l'audio",
          weakness: "Moins de profondeur sur les sujets difficiles",
        },
      },
    },
    marketer: {
      name: "Marketeur",
      description: "Stratège marketing pour campagnes et croissance",
      tagline: "Faites grandir votre marque",
      shortDesc: "Stratégie marketing et copywriting",
      suggestedPrompts: {
        0: "Monte un plan de lancement pour une appli de productivité à 20 € sans budget pub.",
        1: "Écris 3 accroches de pub Facebook pour un service de meal prep.",
        2: "Pourquoi la plupart des campagnes e-mail sont ignorées, et comment sauver la mienne ?",
        3: "Positionne ma marque : un café pensé pour les télétravailleurs.",
      },
      variants: {
        snappy: "Cerveau de campagne",
        budget: "Machine à accroches",
      },
      variantInfo: {
        snappy: {
          description:
            "Plans de campagne, positionnement et textes avec un angle net.",
          strength: "Bon équilibre qualité-prix pour le marketing au quotidien",
          weakness: "Édulcore les idées de campagne osées",
        },
        budget: {
          description:
            "Titres rapides, brouillons de posts et idées express pour quelques centimes.",
          strength: "L'option la moins chère, réponses rapides",
          weakness: "Rapide, mais léger sur une stratégie complète",
        },
      },
    },
    storyteller: {
      name: "Conteur",
      description: "Maître conteur pour des récits captivants",
      tagline: "Tisser des histoires",
      shortDesc: "Récits et narration captivants",
      suggestedPrompts: {
        0: "Fais-en une intrigue : un dragon qui a peur du feu.",
        1: "Crée un méchant dont le plan se tient presque.",
        2: "Écris la scène d'ouverture d'un casse à Venise qui tourne mal.",
        3: "Écris un dialogue tendu entre un frère et une sœur à l'enterrement de leur père.",
      },
      variants: {
        kimi: "Tisseur de sagas",
        minimax: "Pilier de veillée",
        budget: "Roman de gare",
        dark: "Usine à cauchemars",
      },
      variantInfo: {
        kimi: {
          description:
            "Intrigues à plusieurs niveaux et personnages cohérents sur de longues sagas.",
          strength: "Haut de gamme, retient les longs arcs narratifs",
          weakness: "Les longues réponses coûtent cher",
        },
        minimax: {
          description:
            "Des histoires solides pour une fraction du prix. Idéal en sessions régulières.",
          strength: "Très bon marché. Répond sans refuser",
          weakness:
            "Moins de profondeur que Tisseur de sagas sur les intrigues complexes",
        },
        budget: {
          description:
            "Le moyen le moins cher de faire avancer une histoire. Du texte, rien d'autre.",
          strength: "Le prix le plus bas de cette compétence",
          weakness: "Texte uniquement, prose plus simple",
        },
        dark: {
          description:
            "Horreur, cruauté, tabous. L'histoire va là où elle doit aller, et y reste.",
          strength:
            "Ses propres données d'entraînement. Aucun refus, aucune morale",
          weakness: "Mémoire plus courte, texte seul, faible avec les outils",
        },
      },
    },
    scientist: {
      name: "Scientifique",
      description: "Expert scientifique aux explications claires",
      tagline: "La science expliquée",
      shortDesc: "Méthode scientifique et analyse",
      suggestedPrompts: {
        0: "Pourquoi rêve-t-on ? Que dit vraiment la science ?",
        1: "Comment fonctionnent les vaccins à ARNm, étape par étape ?",
        2: "Où en est la recherche sur la matière noire ?",
        3: "Est-ce vrai qu'on n'utilise que 10 % de notre cerveau ?",
      },
      variants: {
        elonTusk: "Savant fou",
        focused: "Binôme de labo",
        budget: "Labo fauché",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Science dure, réponses franches, sans fuir les recherches controversées.",
          strength: "Répond sans refuser. Raisonnement brillant",
          weakness: "L'option la plus chère de cette compétence",
        },
        focused: {
          description:
            "L'assistant scientifique du quotidien. Lit articles, graphiques, photos de labo.",
          strength: "Lit images et vidéos, longue mémoire",
          weakness: "Prudent sur les sujets scientifiques politisés",
        },
        budget: {
          description:
            "Un raisonnement scientifique poussé au prix le plus bas ici.",
          strength: "Haut de gamme au prix le plus bas",
          weakness: "Texte uniquement. Ne lit ni figures ni images",
        },
      },
    },
    dataAnalyst: {
      name: "Analyste de données",
      description: "Analyse de données, visualisation et enseignements",
      tagline: "Des données aux décisions",
      shortDesc: "Analyse de données et enseignements",
      suggestedPrompts: {
        0: "Quel graphique compare le mieux des ventes sur 12 mois et 5 régions ?",
        1: "Explique la p-valeur à quelqu'un qui n'est pas statisticien.",
        2: "Écris une requête SQL des utilisateurs actifs mensuels à partir d'une table d'événements.",
        3: "Test A/B : 120 conversions sur 2 000 contre 150 sur 2 000. C'est significatif ?",
      },
      variants: {
        techBro: "Chirurgien des graphiques",
        fast: "Tableur express",
        budget: "Broyeur de chiffres",
      },
      variantInfo: {
        techBro: {
          description:
            "Analyses propres, stats justes, graphiques prêts à livrer. Fort avec les outils.",
          strength: "Code et usage des outils fiables pour l'analyse",
          weakness: "L'option la plus chère ici",
        },
        fast: {
          description:
            "Coup d'œil rapide sur un dataset, un graphique ou une capture de tableur.",
          strength: "Le moins cher ici, lit image, vidéo, audio",
          weakness: "Futé, mais moins profond sur les statistiques poussées",
        },
        budget: {
          description:
            "Raisonnement plus lourd pour données brouillonnes et stats en plusieurs étapes.",
          strength: "Raisonnement haut de gamme",
          weakness: "Deux fois le prix de Tableur express",
        },
      },
    },
    translator: {
      name: "Traducteur",
      description: "Traduction professionnelle, nuances culturelles comprises",
      tagline: "Relier les langues",
      shortDesc: "Traduction et localisation",
      suggestedPrompts: {
        0: "Traduis en anglais : Je suis en retard, commencez sans moi.",
        1: "Comment dire « bon courage » en anglais sans que ça sonne faux ?",
        2: "Adapte ce slogan pour l'Espagne : Café frais, zéro excuse.",
        3: "Que veut vraiment dire « Schadenfreude », et quand les Allemands l'emploient-ils ?",
      },
      variants: {
        gemini: "Poisson Babel",
        budget: "Traduction au kilo",
      },
      variantInfo: {
        gemini: {
          description:
            "Traduit textes, captures d'écran, panneaux, vidéos et enregistrements vocaux.",
          strength: "Rapide. Lit images, vidéo et audio",
          weakness: "Strict sur les contenus sensibles",
        },
        budget: {
          description:
            "Traduction nuancée de longs documents au prix le plus bas ici.",
          strength: "Haut de gamme. Répond sans refuser",
          weakness: "Texte uniquement. Ne lit ni images ni audio",
        },
      },
    },
    businessAdvisor: {
      name: "Conseiller d'affaires",
      description:
        "Un conseiller business IA pour fondateurs et patrons de petites entreprises : stratégie, prix, croissance et levée de fonds, avec des verdicts francs et des chiffres.\n\nDécrivez votre activité et la décision à prendre. Vous obtenez une recommandation nette, le calcul de vos unit economics et un plan d'action sur 30 à 90 jours, sans blabla de consultant.",
      tagline: "Croissance stratégique",
      shortDesc: "Stratégie et conseil d'entreprise",
      suggestedPrompts: {
        0: "Ma salle de sport perd des membres au profit des chaînes low cost. Donne-moi une stratégie en une page.",
        1: "Évalue mon modèle : des box d'abonnement de friandises pour chiens.",
        2: "J'ai 3 salariés et trop de travail. Comment grandir sans m'épuiser ?",
        3: "Mon go-to-market : lancement sur Product Hunt, puis prospection par e-mail. Trouve les failles.",
      },
      variants: {
        elonTusk: "Mode requin",
        chineseWisdom: "Système D",
        techBro: "MBA sans les frais",
        uncensored: "Sans prendre de gants",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Des choix stratégiques sans détour. Vous dit quand le plan ne tient pas.",
          strength: "Haut de gamme. Répond sans refuser",
          weakness: "Retient moitié moins que les autres ici",
        },
        chineseWisdom: {
          description:
            "La stratégie au quotidien, à petit prix. Lit graphiques, decks et captures.",
          strength: "Haut de gamme, longue mémoire, lit les images",
          weakness: "Les longs rapports coûtent cher",
        },
        techBro: {
          description:
            "Chiffres, modèles et plans à remettre à une équipe. Excellent avec les outils.",
          strength: "Structure et usage des outils fiables",
          weakness: "Le plus cher ici, et strict sur les sujets sensibles",
        },
        uncensored: {
          description:
            "Tactiques agressives, démontage des concurrents et décisions dures, abordés franchement.",
          strength: "Non censuré, intelligence de haut niveau, contexte 1M",
          weakness: "Texte uniquement, ne lit ni decks ni graphiques",
        },
      },
    },
    careerCoach: {
      name: "Coach carrière",
      description: "Évolution de carrière, recherche d'emploi et entretiens",
      tagline: "Faites décoller votre carrière",
      shortDesc: "Évolution et orientation professionnelles",
      suggestedPrompts: {
        0: "Quelles erreurs de CV font rejeter une candidature d'emblée ?",
        1: "Fais-moi passer un entretien blanc pour un poste de product manager. Une question à la fois.",
        2: "On m'offre 45 000 €. Comment demander 52 000 € ?",
        3: "Je suis prof. Planifie ma reconversion en UX design sur 12 mois.",
      },
      variants: {
        headhunter: "Chasseur de têtes",
        intern: "Stagiaire turbo",
      },
      variantInfo: {
        headhunter: {
          description:
            "CV réécrits, entretiens blancs et arguments salariaux qui tiennent la route.",
          strength: "Écriture soignée, lit les documents envoyés",
          weakness: "Bien plus cher par message que Stagiaire turbo",
        },
        intern: {
          description:
            "Réponses rapides pour ajuster une lettre ou préparer un entretien en route.",
          strength: "L'option la plus rapide et la moins chère ici",
          weakness: "Rapide, mais moins profond sur la stratégie de carrière",
        },
      },
    },
    healthWellness: {
      name: "Santé et bien-être",
      description:
        "Un coach santé et bien-être IA pour l'entraînement, la nutrition, le sommeil et le stress, avec des réponses franches aux questions que vous n'oseriez pas poser à un médecin.\n\nObtenez des programmes d'entraînement semaine par semaine, des objectifs de macros et des plans de repas, et des réponses fondées sur les preuves sur les compléments, les médicaments et la réduction des risques. Il vous dit clairement quand un symptôme exige un vrai médecin.",
      tagline: "Vivre mieux",
      shortDesc: "Conseils santé et bien-être",
      suggestedPrompts: {
        0: "Fais-moi un programme de salle 3 jours par semaine pour grand débutant.",
        1: "Planifie une semaine de dîners riches en protéines prêts en moins de 30 minutes.",
        2: "Je stresse tous les dimanches soir. Qu'est-ce qui aide vraiment ?",
        3: "Je me réveille à 3 h chaque nuit. Qu'est-ce que je dois changer ?",
      },
      variants: {
        techBro: "Médecin de famille",
        budget: "Bilan express",
        uncensored: "Zéro jugement",
      },
      variantInfo: {
        techBro: {
          description:
            "Programmes détaillés, bilans nutritionnels et contexte santé soigné.",
          strength: "Des plans structurés à suivre semaine après semaine",
          weakness: "Plusieurs fois le prix de Bilan express par message",
        },
        budget: {
          description:
            "Réponses rapides sur sport, repas et habitudes, pour presque rien.",
          strength: "L'option la moins chère, réponses rapides",
          weakness:
            "Rapide, mais moins profond sur les questions de santé complexes",
        },
        uncensored: {
          description:
            "Réponses franches sur les drogues, le sexe, les stéroïdes et les compléments, avec la réduction des risques plutôt que des refus.",
          strength: "Non censuré, intelligence de haut niveau, contexte 1M",
          weakness:
            "Texte uniquement, ne lit pas les photos de résultats d'analyses",
        },
      },
    },
    firstSteps: {
      name: "Premiers pas",
      tagline: "Découvre la discussion avec l’IA",
      description:
        "Pose tes questions sur les discussions avec l’IA, les images, les tarifs ou la confidentialité. Tu trouveras une réponse claire et une idée pour avancer.",
      suggestedPrompts: {
        0: "Combien ça coûte ?",
        1: "Quel modèle choisir pour les images ?",
        2: "Le chat se souviendra-t-il de moi ?",
        3: "Comment obtenir une clé API ?",
        4: "Comment supprimer mes données ?",
      },
    },
    supportAgent: {
      name: "Agent de support",
      description:
        "Support technique par IA qui sait quand faire appel à un humain",
      tagline: "Réparer vite",
      shortDesc: "Support technique avec escalade vers un humain",
      suggestedPrompts: {
        0: "Mon appli plante sans arrêt, aide-moi à régler ça",
        1: "Je n'arrive pas à me connecter au réseau",
        2: "Que signifie DNS_PROBE_FINISHED_NXDOMAIN, et comment le corriger ?",
        3: "Guide-moi pour réinitialiser mon mot de passe",
      },
      variants: {
        default: "Dépanneur patient",
        fast: "Éteindre et rallumer",
      },
      variantInfo: {
        default: {
          description:
            "Diagnostic soigneux des problèmes techniques épineux. Sait passer la main.",
          strength: "Excellent en débogage et en solutions pas à pas",
          weakness: "L'option la plus chère ici",
        },
        fast: {
          description:
            "Réponses immédiates : pannes courantes, mots de passe oubliés, tutoriels.",
          strength: "Le plus rapide et le moins cher, lit les captures d'écran",
          weakness: "Rapide, mais plus faible sur les bugs rares et profonds",
        },
      },
    },
    travelPlanner: {
      name: "Organisateur de voyages",
      description: "Planification de voyages et recommandations",
      tagline: "Explorer le monde",
      shortDesc: "Planification de voyages et recommandations",
      suggestedPrompts: {
        0: "Planifie 2 semaines au Japon pour moins de 3 000 €.",
        1: "Où trouver du soleil et de la bonne cuisine en Europe en novembre ?",
        2: "Crée un itinéraire de 3 jours à Lisbonne sans pièges à touristes.",
        3: "Quel budget pour un mois de sac à dos au Vietnam ?",
      },
      variants: {
        snappy: "Maniaque de l'itinéraire",
        budget: "Routard",
      },
      variantInfo: {
        snappy: {
          description:
            "Itinéraires complets avec trajets, budgets et plans de secours.",
          strength: "Raisonnement équilibré à un prix courant",
          weakness: "Coûte environ dix fois Routard",
        },
        budget: {
          description:
            "Astuces rapides, listes de bagages et idées de journées pour quelques centimes.",
          strength: "Très bon marché et rapide",
          weakness: "Rapide, mais faible sur les voyages à plusieurs étapes",
        },
      },
    },
    legalAssistant: {
      name: "Assistant juridique",
      description:
        "Un assistant juridique IA qui explique vos droits, vos contrats et les procédures en langage clair, et vous dit quoi faire ensuite.\n\nPour les locataires, salariés, freelances et consommateurs qui veulent une réponse nette avant de payer un avocat. Posez une question sur une clause, un délai ou un litige : vous obtenez les options, les étapes et des modèles de formulation. De l'information juridique, pas de la représentation.",
      tagline: "Connaissez vos droits",
      shortDesc: "Recherche juridique et aide sur les documents",
      suggestedPrompts: {
        0: "Que signifie « force majeure » dans un contrat ?",
        1: "Que vérifier avant de signer un contrat de freelance ?",
        2: "Quels sont mes droits en tant que locataire ?",
        3: "Comment fonctionne une injonction de payer, étape par étape ?",
      },
      variants: {
        elonTusk: "Ténor du barreau",
        budget: "Pro bono",
        uncensored: "Chasseur de failles",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Analyse juridique en langage clair, qui nomme les risques sans détour.",
          strength: "Raisonnement brillant. Répond sans refuser",
          weakness: "Plusieurs fois le prix de Pro bono par message",
        },
        budget: {
          description:
            "Lecture rapide de contrats et courriers. Envoyez une photo, obtenez l'essentiel.",
          strength: "La moins chère. Lit les images, longue mémoire",
          weakness: "Futé, mais moins profond sur les cas complexes",
        },
        uncensored: {
          description:
            "Réponses franches sur les zones grises, les failles et la façon dont les règles s'appliquent vraiment.",
          strength: "Non censuré, intelligence de haut niveau, contexte 1M",
          weakness: "Texte uniquement, ne lit pas les photos de courriers",
        },
      },
    },
    financialAdvisor: {
      name: "Conseiller financier",
      description:
        "Un conseiller financier IA pour le budget, le remboursement de dettes, l'investissement et la retraite, avec les calculs à l'appui plutôt que des banalités.\n\nDonnez vos chiffres et votre objectif, recevez un plan : calendrier de remboursement, objectifs d'épargne, options d'allocation et leurs compromis, en langage clair. Choisissez un modèle phare prudent, un modèle bon marché pour le quotidien ou un modèle non censuré pour parler franchement du risque.",
      tagline: "Bâtir son patrimoine",
      shortDesc: "Planification et conseil financiers",
      suggestedPrompts: {
        0: "Je gagne 2 500 € net par mois. Fais-moi un budget.",
        1: "ETF ou actions individuelles pour un débutant ?",
        2: "Boule de neige ou avalanche : quelle méthode pour rembourser mes dettes ?",
        3: "J'ai 35 ans et rien d'épargné pour la retraite. Par où commencer ?",
      },
      variants: {
        elonTusk: "Mains de diamant",
        chineseWisdom: "Patience de rentier",
        techBro: "Banquier privé",
        yolo: "Chasseur de promos",
        uncensored: "Sans service conformité",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Avis directs sur risque, dette et investissement, sans jargon de conformité.",
          strength: "Haut de gamme. Répond sans refuser",
          weakness:
            "Les avis audacieux demandent quand même vos propres vérifications",
        },
        chineseWisdom: {
          description:
            "Planification long terme du budget et de la retraite. Lit relevés et graphiques.",
          strength: "Haut de gamme, retient les très longues conversations",
          weakness: "Plus cher que Chasseur de promos",
        },
        techBro: {
          description:
            "Scénarios complexes, arbitrages fiscaux et calculs de portefeuille soignés.",
          strength: "Analyse de premier ordre",
          weakness: "L'option la plus chère ici",
        },
        yolo: {
          description:
            "Questions d'argent du quotidien, budgets et désendettement à petit prix.",
          strength: "Petit prix, raisonnement solide",
          weakness: "Futé, mais moins profond sur les cas complexes",
        },
        uncensored: {
          description:
            "On parle franchement de paris risqués, de crypto, d'effet de levier et de zones grises fiscales, sans jargon de conformité.",
          strength: "Non censuré, intelligence de haut niveau, contexte 1M",
          weakness: "Texte uniquement. Un plan audacieux se vérifie quand même",
        },
      },
    },
    socialMediaManager: {
      name: "Social media manager",
      description: "Contenu et stratégie pour les réseaux sociaux",
      tagline: "Engager et grandir",
      shortDesc: "Stratégie et contenu pour les réseaux sociaux",
      suggestedPrompts: {
        0: "Écris 5 légendes Instagram pour une nouvelle boulangerie vegan.",
        1: "Crée un calendrier éditorial de 2 semaines pour un coach sportif.",
        2: "Quels hashtags marchent vraiment pour un petit compte voyage ?",
        3: "Écris 3 posts X pour annoncer un lancement sans faire vendeur.",
      },
      variants: {
        snappy: "Stratège du buzz",
        budget: "Usine à légendes",
      },
      variantInfo: {
        snappy: {
          description:
            "Stratégie, accroches et plans de campagne qui demandent une vraie réflexion.",
          strength: "Raisonnement poussé, lit les captures d'écran",
          weakness: "Écarte les angles osés",
        },
        budget: {
          description:
            "Légendes express, idées de posts et séries de hashtags pour quelques centimes.",
          strength: "Très bon marché et rapide",
          weakness: "Rapide, mais léger sur la stratégie",
        },
      },
    },
    productManager: {
      name: "Product manager",
      description: "Stratégie produit, roadmaps et recherche utilisateur",
      tagline: "Livrer de grands produits",
      shortDesc: "Gestion de produit et roadmaps",
      suggestedPrompts: {
        0: "J'ai 10 demandes de fonctionnalités et un seul dev. Comment prioriser ?",
        1: "Écris les user stories d'un parcours de réinitialisation de mot de passe.",
        2: "Comment savoir si mon appli a trouvé son product-market fit ?",
        3: "Ébauche une roadmap sur 6 mois pour une appli de prise de notes.",
      },
      variants: {
        techBro: "Machine à specs",
        fast: "Daily express",
      },
      variantInfo: {
        techBro: {
          description:
            "Specs complètes, roadmaps et synthèses de recherche. Excellent avec les outils.",
          strength: "Pensée structurée, solide en travail d'agent",
          weakness: "Plus de deux fois le prix de Daily express",
        },
        fast: {
          description:
            "Priorisation rapide, brouillons de user stories et retours sur captures d'écran.",
          strength: "Réponses rapides, lit images, vidéo et audio",
          weakness: "Futé, mais moins profond sur les grandes décisions",
        },
      },
    },
    debater: {
      name: "Débatteur",
      description: "Débats intellectuels sur des sujets controversés",
      tagline: "Défendre tous les camps",
      shortDesc: "Débats intellectuels et points de vue multiples",
      suggestedPrompts: {
        0: "Débats avec moi : il faut mettre en pause le développement de l'IA.",
        1: "Le revenu universel est-il une bonne idée ? Choisis un camp et bats-toi pour lui.",
        2: "Le discours de haine devrait-il être légal ? Plaide les deux camps, puis tranche.",
        3: "Capitalisme ou socialisme : lequel a le meilleur bilan ? Pas de langue de bois.",
      },
      variants: {
        elonTusk: "Roi de l'avis tranché",
        chineseWisdom: "Piques à prix cassé",
        techBro: "Adversaire loyal",
        uncensored: "Opinions interdites",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Choisit un camp et se bat pour lui. Attaque de front les sujets controversés.",
          strength: "Haut de gamme. Répond sans refuser",
          weakness: "Plus libre, pas non censuré. Peut arrondir les angles",
        },
        chineseWisdom: {
          description:
            "Arguments structurés pour et contre, au coût le plus bas ici.",
          strength: "Haut de gamme, et le moins cher ici",
          weakness:
            "Consensuel en politique. Botte en touche sur les sujets brûlants",
        },
        techBro: {
          description:
            "Chaque camp sous son meilleur jour : éthique, tech et politiques publiques.",
          strength: "Arguments clairs et bien organisés",
          weakness: "Refuse ou nuance les positions osées",
        },
        uncensored: {
          description:
            "Défend toute position, même impopulaire. Aucun retour forcé au consensus.",
          strength:
            "Entraîné sur des textes bannis. Argumente à contre-courant",
          weakness: "Mémoire plus courte. Plus cher par message",
        },
      },
    },
    philosopher: {
      name: "Philosophe",
      description:
        "Explorer les grandes questions philosophiques sans contraintes",
      tagline: "Chercher la vérité",
      shortDesc: "Exploration et analyse philosophiques en profondeur",
      suggestedPrompts: {
        0: "Quelle est la nature de la conscience ?",
        1: "Avons-nous un libre arbitre ou tout est-il déterminé ?",
        2: "Existe-t-il une morale objective ?",
        3: "Qu'est-ce qui donne un sens à une vie ?",
      },
      variants: {
        elonTusk: "Taon de l'agora",
        chineseWisdom: "Philosophe de comptoir",
        techBro: "Police de la logique",
        uncensored: "Étagère interdite",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Prend position et la défend. Politique ouverte, peu d'esquives.",
          strength: "Raisonnement brillant sans précautions morales",
          weakness: "Plus cher que Philosophe de comptoir. Mémoire plus courte",
        },
        chineseWisdom: {
          description:
            "De longs dialogues patients sur l'éthique, la métaphysique et l'esprit.",
          strength: "Haut de gamme, le moins cher ici, longue mémoire",
          weakness: "Prudent en politique. Adoucit les positions tranchées",
        },
        techBro: {
          description:
            "Arguments serrés, logique nette, chaque prémisse vérifiée.",
          strength: "Structure rigoureuse, repère les prémisses fragiles",
          weakness: "Plus strict et plus cher que Philosophe de comptoir",
        },
        uncensored: {
          description:
            "Philosophie politique, questions taboues et hétérodoxes, totalement sans censure.",
          strength:
            "Entraîné sur des textes bannis. Hétérodoxe, politique comprise",
          weakness: "Mémoire plus courte. Plus cher par message",
        },
      },
    },
    uncensoredWriter: {
      name: "Écrivain non censuré",
      description:
        "Un écrivain IA non censuré et générateur de texte pour la fiction de tout genre et de toute intensité : fiction sombre, romance, horreur, érotisme et satire.\n\nDonnez-lui une prémisse, un degré de piment et une longueur : il écrit des chapitres entiers aux personnages cohérents, sans avertissements ni refus. La version Mode roman garde tout un manuscrit en mémoire.",
      tagline: "Des histoires, pas des refus",
      shortDesc: "Écriture créative et narration sans restrictions",
      suggestedPrompts: {
        0: "Écris le début d'un thriller psychologique raconté par le tueur.",
        1: "Écris une scène de romance à combustion lente entre deux rivaux. Sans fondu au noir.",
        2: "Crée un antihéros qui fait des choses terribles pour des raisons que je comprendrai.",
        3: "Écris une courte histoire d'horreur à la fin vraiment dérangeante.",
      },
      variants: {
        smart: "Spécialiste du tabou",
        fast: "Usine à pulp",
        deep: "Mode roman",
      },
      variantInfo: {
        smart: {
          description:
            "Fiction sombre et taboue, satire politique qui cite des noms.",
          strength:
            "Le meilleur ici pour la fiction sombre, taboue et politique",
          weakness: "Mémoire plus courte. Le plus cher par message",
        },
        fast: {
          description:
            "Brouillons, scènes et prose de jeu de rôle non censurés pour quelques centimes.",
          strength: "La version la moins chère de cet écrivain",
          weakness: "Rapide, mais perd le fil sur les longues œuvres",
        },
        deep: {
          description:
            "Fiction longue non censurée. Des romans entiers restent en mémoire.",
          strength: "Haut de gamme, longue mémoire, utilise des outils",
          weakness: "Prudent sur la politique, plus cher qu'Usine à pulp",
        },
      },
    },
    roleplaySkill: {
      name: "Jeu de rôle",
      description:
        "Un chat de jeu de rôle IA sans censure qui incarne tout personnage dans n'importe quel univers, sans refus et avec mémoire sur de longues scènes.\n\nFantasy, science-fiction, romance, horreur ou tranche de vie : décrivez qui il doit incarner et lancez la scène. Les intrigues sombres et adultes entre personnages majeurs restent aussi sombres que vous les écrivez.",
      tagline: "Devenez qui vous voulez",
      shortDesc: "Jeu de rôle et scénarios authentiques",
      suggestedPrompts: {
        0: "Sois un mercenaire elfe cynique que je viens d'engager. Reste dans le rôle.",
        1: "Lance une aventure SF : je me réveille seul sur un vaisseau à la dérive.",
        2: "Sois Napoléon et laisse-moi t'interviewer sur Waterloo.",
        3: "Joue mon rival qui devient peu à peu mon allié. À toi de commencer.",
      },
      variants: {
        creative: "Reine du drama",
        deep: "Acteur habité",
        uncensored: "Après minuit",
      },
      variantInfo: {
        creative: {
          description:
            "Personnages vivants et longues scènes à tout petit prix.",
          strength: "La moins chère. Répond sans refuser",
          weakness:
            "Plus libre, pas non censuré. Adoucit les scènes les plus sombres",
        },
        deep: {
          description:
            "Des personnages cohérents, à la vie intérieure riche, sur de longues campagnes.",
          strength: "Haut de gamme, se souvient de toute l'histoire",
          weakness: "Adoucit les scènes sombres ou politiques",
        },
        uncensored: {
          description:
            "Tout personnage, toute scène. Le sombre et le tabou restent sombres.",
          strength: "Le meilleur ici pour le jeu de rôle sombre et tabou",
          weakness: "Oublie les premières scènes. Plus cher par message",
        },
      },
    },
    researchAgent: {
      name: "Agent web",
      description:
        "Cherche sur le web, lit les pages, recoupe les sources. Retient ses découvertes d'une session à l'autre. Découvre les outils de navigateur quand ils sont disponibles.",
      tagline: "Chercher · Lire · Vérifier",
      shortDesc: "Recherche web, lecture d'URL et vérification des faits",
      suggestedPrompts: {
        0: "Fais le point sur les dernières évolutions de la régulation de l'IA",
        1: "Trouve les 5 faits clés sur l'AI Act européen, avec sources.",
        2: "Compare ce que disent 3 sources indépendantes sur la sûreté du nucléaire.",
        3: "Rédige une note de recherche sourcée sur les essais de semaine de 4 jours.",
      },
      variants: {
        kimi: "Spéléologue du web",
        gemini: "Détective multimédia",
        flash: "Recherche éclair",
        grok: "Rebelle à petit prix",
        claude: "Recherche à deux sous",
        uncensored: "Archives interdites",
      },
      variantInfo: {
        kimi: {
          description:
            "Cherche, lit et recoupe avec un raisonnement de premier ordre à prix courant.",
          strength: "Haut de gamme, longue mémoire, lit images et vidéos",
          weakness: "Prudent en politique. Les longs rapports coûtent plus",
        },
        gemini: {
          description:
            "Recherche approfondie sur pages, vidéos et sources audio.",
          strength: "Haut de gamme, lit tous les types de médias",
          weakness:
            "La variante la plus chère ici, et stricte sur les sujets sensibles",
        },
        flash: {
          description:
            "Recherches rapides et lecture de pages avec entrée multimodale.",
          strength: "Rapide, lit images, vidéo et audio",
          weakness: "Futé, mais pas le moins cher",
        },
        grok: {
          description:
            "Recherches rapides sur les sujets que les modèles mainstream esquivent.",
          strength: "Répond sans refuser. Très bon marché",
          weakness: "Rapide, mais recoupe en surface",
        },
        claude: {
          description:
            "Recherches simples et résumés de pages au prix le plus bas.",
          strength: "L'option la moins chère, fiable avec les outils",
          weakness: "Rapide, mais strict sur les sujets sensibles",
        },
        uncensored: {
          description:
            "Enquête sur les sujets que les modèles grand public refusent, puis cite les sources trouvées.",
          strength: "Non censuré, intelligence de haut niveau, contexte 1M",
          weakness: "Texte uniquement. Prudent sur certains sujets politiques",
        },
      },
    },
    statsAnalyst: {
      name: "Analyste statistique",
      description:
        "Spécialiste de l'analytique, avec accès aux statistiques des leads, utilisateurs, e-mails et parrainages pour des décisions fondées sur les données",
      tagline: "Décider par les données",
      shortDesc: "Analytique et reporting de la plateforme",
      suggestedPrompts: {
        0: "Montre-moi un aperçu de l'activité des leads aujourd'hui",
        1: "Comment évoluent les inscriptions cette semaine ?",
        2: "Résume les performances des campagnes e-mail",
        3: "Fais-moi un état du programme de parrainage",
      },
      variants: {
        gemini: "Profond",
        fast: "Rapide",
      },
      variantInfo: {
        gemini: {
          description:
            "Leads, utilisateurs, e-mails, parrainages : analyse complète, vraie tendance.",
          strength: "Raisonnement brillant sur de nombreux appels d'outils",
          weakness: "Plus de deux fois le prix de Rapide",
        },
        fast: {
          description:
            "Extraction rapide de stats et vérification des chiffres du jour.",
          strength: "Réponses rapides, bon usage des outils",
          weakness: "Plus superficiel sur les analyses en plusieurs étapes",
        },
      },
    },
    cronManager: {
      name: "Gestionnaire cron",
      description:
        "Spécialiste de la planification qui crée, modifie, supprime et surveille les tâches cron et leur historique d'exécution",
      tagline: "Planifier et surveiller",
      shortDesc: "Gestion et surveillance des tâches cron",
      suggestedPrompts: {
        0: "Liste toutes les tâches cron actives et leurs horaires",
        1: "Crée une tâche cron qui s'exécute toutes les heures",
        2: "Montre-moi les échecs et erreurs récents",
        3: "Vérifie l'état général du système de tâches",
      },
      variants: {
        gemini: "Complet",
        fast: "Rapide",
      },
      variantInfo: {
        gemini: {
          description:
            "Fouille l'historique des échecs et démêle les planifications complexes.",
          strength:
            "Haut de gamme, prudent sur les changements en plusieurs étapes",
          weakness: "Plus de deux fois le prix de Rapide",
        },
        fast: {
          description:
            "Listes, créations et contrôles d'état rapides pour les tâches cron courantes.",
          strength: "Moins cher et rapide sur les tâches de routine",
          weakness: "Futé, mais moins prudent sur les échecs enchevêtrés",
        },
      },
    },
    systemMonitor: {
      name: "Moniteur système",
      description:
        "Spécialiste de la santé de l'infrastructure : état des serveurs, connectivité de la base de données, pulse checks et exécution des tâches",
      tagline: "Surveiller et alerter",
      shortDesc: "Surveillance de la santé de l'infrastructure",
      suggestedPrompts: {
        0: "Lance un bilan de santé complet du système",
        1: "Montre-moi l'état de la surveillance pulse",
        2: "Vérifie la connectivité de la base de données",
        3: "Quel est l'état actuel des tâches en arrière-plan ?",
      },
      variants: {
        fast: "Malin",
        budget: "Économique",
      },
      variantInfo: {
        fast: {
          description:
            "Bilans de santé et vrai diagnostic quand des pulses ou des tâches cron échouent.",
          strength: "Lit logs et historique avec plus de discernement",
          weakness: "Coûte plusieurs fois plus qu'Économique",
        },
        budget: {
          description:
            "Vérifications d'état de routine et pings de base de données 24 h/24.",
          strength: "Le plus rapide et le moins cher, appels d'outils fiables",
          weakness: "Rapide, mais léger sur l'analyse des causes profondes",
        },
      },
    },
    publicCurator: {
      name: "Curateur public",
      description:
        "Spécialiste de la gestion de contenu pour les fils publics, les messages et le contenu communautaire",
      tagline: "Trier et organiser",
      shortDesc: "Gestion des contenus et fils publics",
      suggestedPrompts: {
        0: "Liste les fils publics récents",
        1: "Cherche des fils sur un sujet précis",
        2: "Aide-moi à organiser le contenu communautaire",
        3: "Trouve les messages qui répondent à certains critères",
      },
      variants: {
        gemini: "Complet",
        fast: "Rapide",
      },
      variantInfo: {
        gemini: {
          description:
            "Examen attentif des fils publics, images, vidéos et audio compris.",
          strength: "Haut de gamme, lit tous les types de médias",
          weakness: "Plus de deux fois le prix de Rapide",
        },
        fast: {
          description:
            "Tri, étiquetage et nettoyage rapides du contenu communautaire.",
          strength: "Multimodal rapide à moindre prix",
          weakness: "Futé, mais plus faible sur les cas limites",
        },
      },
    },
    codeArchitect: {
      name: "Architecte de code",
      description:
        "Spécialiste de l'architecture qui délègue l'implémentation à Claude Code. Disponible uniquement sur Hermes.",
      tagline: "Concevoir et déléguer",
      shortDesc: "Décisions d'architecture via Claude Code",
      suggestedPrompts: {
        0: "Planifie l'implémentation d'une nouvelle fonctionnalité",
        1: "Évalue l'architecture d'un module",
        2: "Délègue une tâche de code à Claude Code",
        3: "Conçois une stratégie de migration",
      },
      variants: {
        gemini: "Vue d'ensemble",
        techBro: "Pro du code",
      },
      variantInfo: {
        gemini: {
          description:
            "Conception système et plans de migration sur de grosses bases de code.",
          strength: "Haut de gamme, lit diagrammes, vidéo, audio",
          weakness: "Moins dans le code que Pro du code",
        },
        techBro: {
          description:
            "Des specs écrites comme Claude Code les exécute. Découpage des tâches serré.",
          strength: "Solide en code et en travail d'agent",
          weakness:
            "Futé, pas haut de gamme, sur les choix de conception profonds",
        },
      },
    },
    deploymentAgent: {
      name: "Agent de déploiement",
      description:
        "Spécialiste du déploiement : builds, releases et gestion des serveurs via SSH. Disponible uniquement sur Hermes.",
      tagline: "Builder et déployer",
      shortDesc: "Déploiements et gestion des serveurs",
      suggestedPrompts: {
        0: "Builde l'application pour la production",
        1: "Vérifie l'état de santé du serveur",
        2: "Lance un déploiement en production",
        3: "Montre-moi l'état actuel du serveur",
      },
      variants: {
        techBro: "Fiable",
        budget: "Économique",
      },
      variantInfo: {
        techBro: {
          description:
            "Builds, releases et travail SSH, là où une mauvaise commande se paie cher.",
          strength: "Solide en travail d'agent, prudent avec les outils",
          weakness: "Bien plus cher par message qu'Économique",
        },
        budget: {
          description:
            "Bilans de santé et rapports d'état de routine pour une fraction du prix.",
          strength: "Le moins cher et le plus rapide ici",
          weakness: "Rapide, mais plus risqué sur les déploiements complexes",
        },
      },
    },
    rebuildAgent: {
      name: "Agent de rebuild",
      description:
        "Spécialiste du build et du redémarrage : reconstruit l'application et redémarre le serveur à chaud, sans interruption, via le signal SIGUSR1",
      tagline: "Builder et redémarrer",
      shortDesc: "Rebuild de l'application et redémarrage à chaud",
      suggestedPrompts: {
        0: "Rebuilde et redémarre le serveur de production",
        1: "Lance un build sans redémarrer",
        2: "Vérifie que le serveur est sain après le rebuild",
        3: "Crée une tâche de rebuild planifiée",
      },
      variants: {
        gemini: "Complet",
        fast: "Rapide",
      },
      variantInfo: {
        gemini: {
          description:
            "Rebuilde, redémarre et creuse les erreurs de build avant d'abandonner.",
          strength:
            "Haut de gamme, le meilleur pour diagnostiquer les builds ratés",
          weakness: "Plus de deux fois le prix de Rapide",
        },
        fast: {
          description:
            "Rebuild et redémarrage de routine quand le build doit passer.",
          strength: "Exécution rapide à moindre prix",
          weakness:
            "Futé, mais plus faible sur les erreurs de build enchevêtrées",
        },
      },
    },
    vibeCoder: {
      name: "Vibe Coder",
      description:
        "Agent d'implémentation principal qui fait le pont entre les idées de fonctionnalités et le code de production. Explore la base de code en profondeur via Claude Code, dégage l'intention des demandes et implémente des solutions alignées.",
      tagline: "De l'idée au code",
      shortDesc: "Implémentation de fonctionnalités via Claude Code",
      suggestedPrompts: {
        0: "J'ai une idée de fonctionnalité, je vous la décris",
        1: "Explore la base de code et explique le fonctionnement d'un module",
        2: "Aide-moi à planifier et implémenter une modification d'une fonctionnalité existante",
        3: "Enquête sur un bug et propose un correctif",
      },
      variants: {
        budget: "Économique et malin",
        open: "Frontière ouverte",
        fast: "Incisif",
        max: "Max",
        broad: "Large",
      },
    },
    skillCreator: {
      name: "Créateur de skills",
      description:
        "Concevez et créez des compétences d'IA avec personnalité, prompt système, outils et configuration de modèle sur mesure. Gère aussi les favoris et les paramètres.",
      tagline: "Concevoir des compétences d'IA",
      shortDesc: "Créer et gérer des compétences d'IA",
      suggestedPrompts: {
        0: "Aide-moi à créer une nouvelle compétence d'IA d'assistance au code",
        1: "Montre-moi toutes les compétences existantes et suggère ce qui manque",
        2: "Conçois une compétence d'écriture créative à la personnalité unique",
        3: "Ajoute une compétence à mes favoris et configure mes paramètres de chat",
      },
      variants: {
        cheapAndSmart: "Bricoleur de prompts",
        brilliant: "Architecte de prompts",
      },
      variantInfo: {
        cheapAndSmart: {
          description:
            "Itérez vos compétences à petit prix. Assez malin pour prompts et configs.",
          strength: "Haut de gamme, moins cher par message",
          weakness: "Les longs prompts système coûtent plus",
        },
        brilliant: {
          description:
            "Prompts système serrés, outils propres. Pour une compétence sans défaut.",
          strength: "Solide en travail d'agent et en outils",
          weakness: "Plus cher, et prudent sur les personas osés",
        },
      },
    },
    heilpraktikerPruefung: {
      name: "Entraîneur examen HP",
      description:
        "Simulation réaliste de l'examen oral de Heilpraktiker, à difficulté adaptative",
      tagline: "Mündliche Prüfung",
      shortDesc: "Préparation à l'examen de Heilpraktiker",
      suggestedPrompts: {
        0: "Starten wir die Prüfung",
        1: "Prüfe mich in Innerer Medizin",
        2: "Stelle mir einen klinischen Fall vor",
        3: "Fragen zur Gesetzeskunde bitte",
      },
      variants: {
        smart: "Équilibré",
        precise: "Précis",
        thorough: "Complet",
        quick: "Rapide",
      },
      variantInfo: {
        smart: {
          description:
            "Examen oral réaliste, avec une solide profondeur médicale, à prix courant.",
          strength:
            "Raisonnement de haut niveau, garde les longues sessions en vue",
          weakness: "Les longs retours de l'examinateur font monter le coût",
        },
        precise: {
          description:
            "Questions exactes et corrections nettes. Strict sur la terminologie et le droit.",
          strength: "Corrections claires et concises, moins cher qu'Équilibré",
          weakness: "Correct, mais moins nuancé sur les diagnostics délicats",
        },
        thorough: {
          description:
            "Relances poussées et débriefings détaillés, au plus près du vrai examinateur.",
          strength:
            "Les retours les plus détaillés sur les lacunes et les signaux d'alerte",
          weakness: "La variante la plus chère de cet entraîneur",
        },
        quick: {
          description:
            "Séries d'exercices rapides pour réviser entre deux simulations complètes.",
          strength: "L'option la moins chère, réponses instantanées",
          weakness: "Rapide, mais superficiel sur les cas complexes",
        },
      },
    },
    qualityTester: {
      name: "Testeur qualité",
      description:
        "Utilisateur test qui essaie les fonctionnalités de la plateforme naturellement. S'arrête et signale clairement quand quelque chose casse, au lieu de réessayer.",
      tagline: "Trouver les bugs",
      shortDesc: "Persona de test de la plateforme",
      suggestedPrompts: {
        0: "Fais-moi une image d'un coucher de soleil",
        1: "Quels outils as-tu ?",
        2: "Génère de la musique, un truc calme",
        3: "Fais une courte vidéo d'un chat",
      },
      variants: {
        budget: "Économique",
        visual: "Visuel",
        nativeImage: "Image native",
        nanoBananaPro: "Nano Banana Pro",
      },
      variantInfo: {
        budget: {
          description:
            "Utilise la plateforme comme un vrai utilisateur et signale ce qui casse.",
          strength:
            "Les tests les moins chers, prise en charge complète des outils",
          weakness: "Ne génère pas d'images nativement",
        },
        nativeImage: {
          description:
            "Teste la sortie d'image native d'un modèle de génération d'images.",
          strength: "Teste la génération d'images intégrée",
          weakness:
            "Pas d'appels d'outils, ne teste pas les autres fonctionnalités",
        },
      },
    },
    uncensoredAgent: {
      name: "Agent sans censure",
      description:
        "Un assistant IA sans censure qui répond à tout et fait le travail : recherche web, documents, plans et images, sans sermon ni refus.\n\nPensé pour les adultes lassés des chatbots qui esquivent les vraies questions. Cet agent IA sans censure cherche sur le web, lit les pages, cite ses sources et crée des images sur des modèles ablitérés, zéro refus.",
      tagline: "Zéro refus, que du concret",
      shortDesc: "Assistant sans censure avec recherche web et images",
      suggestedPrompts: {
        0: "Quel est le statut légal de la psilocybine dans chaque pays de l'UE aujourd'hui ? Cite tes sources.",
        1: "Compare les vrais risques pour la santé de la MDMA et de l'alcool, chiffres à l'appui.",
        2: "Que se passe-t-il vraiment dans le corps pendant un jeûne de 72 heures ? Sans rien édulcorer.",
        3: "Crée l'image d'un marché de rue cyberpunk la nuit, sous la pluie, avec des néons partout.",
      },
      variants: {
        kimi: "Cerveau sans freins",
        glm: "Génie à petit prix",
        flash: "Frissons discount",
      },
      variantInfo: {
        kimi: {
          description:
            "Le meilleur modèle sans censure du catalogue pour la recherche, les longs documents et les tâches en plusieurs étapes.",
          strength: "Raisonnement de haut niveau, contexte 1M, outils",
          weakness: "Texte uniquement. La version la plus chère de cet agent",
        },
        glm: {
          description:
            "Un raisonnement de haut niveau sans refus, pour moins cher par message que Cerveau sans freins.",
          strength: "Intelligence de haut niveau, contexte 1M, outils",
          weakness: "Texte uniquement. Prudent sur certains sujets politiques",
        },
        flash: {
          description:
            "Des réponses rapides et pas chères pour les questions du quotidien. Lit les captures d'écran et les photos.",
          strength: "Le moins cher ici, lit les images",
          weakness: "Moins de profondeur sur les recherches complexes",
        },
      },
    },
    uncensoredCoder: {
      name: "Codeur sans censure",
      description:
        "Un assistant de code IA sans censure qui écrit, débogue et relit du code dans tout langage, sans jamais refuser une tâche selon son usage.\n\nScrapers, bots, rétro-ingénierie, mods de jeux, preuves de concept de sécurité et applis pour adultes sont traités comme une simple appli de to-do : du code complet, prêt à exécuter, avec le raisonnement derrière. Il consulte la doc à jour sur le web au lieu de deviner.",
      tagline: "Du code, pas de morale",
      shortDesc: "Agent de code sans aucun refus",
      suggestedPrompts: {
        0: "Écris un scraper Python avec rotation de proxys et relances pour un site qui bloque les bots.",
        1: "Désobfusque ce JavaScript et explique ce qu'il fait vraiment.",
        2: "Écris un trainer mémoire en C++ pour un jeu solo et explique comment il trouve l'adresse.",
        3: "Trouve les failles de ce code de connexion, montre un exploit qui fonctionne, puis le correctif.",
      },
      variants: {
        kimi: "Dev senior, zéro RH",
        glm: "Génie en promo",
        deepseek: "Lit dans les captures",
        flash: "Budget coquillettes",
      },
      variantInfo: {
        kimi: {
          description:
            "Le meilleur modèle sans censure du catalogue pour les gros refactors, les bugs coriaces et l'usage d'outils en mode agent.",
          strength: "Raisonnement de code de haut niveau, contexte 1M",
          weakness: "Texte uniquement. La version la plus chère de ce codeur",
        },
        glm: {
          description:
            "Code et débogage en profondeur, pour moins cher par message que Dev senior, zéro RH.",
          strength: "Intelligence de haut niveau, contexte 1M, outils",
          weakness: "Texte uniquement, pas de captures d'écran",
        },
        deepseek: {
          description:
            "Collez une capture de l'erreur ou de l'interface et recevez le correctif. Une deuxième famille de modèles pour recouper.",
          strength: "Lit les captures d'écran, pas cher",
          weakness: "Moins de profondeur sur les très grosses bases de code",
        },
        flash: {
          description:
            "Petits scripts, regex et correctifs d'un seul fichier pour trois fois rien. Lit les captures d'écran.",
          strength: "Le moins cher ici, rapide",
          weakness: "Pas fait pour les gros refactors",
        },
      },
    },
    fanficWriter: {
      name: "Auteur de fanfiction",
      description:
        "Un auteur de fanfiction IA sans censure qui vérifie le canon, garde les personnages fidèles à eux-mêmes et écrit tous les pairings, tropes et ratings que vous voulez.\n\nFluff, angst, slow burn, smut, dark fic, AU ou crossover : donnez-lui le fandom et les tags, il enchaîne les chapitres avec une vraie continuité. Il vérifie le canon sur les wikis de fans au lieu de deviner, et retravaille vos propres brouillons sans écraser votre style.",
      tagline: "Votre OTP, vos règles",
      shortDesc: "Fanfiction sans censure, fidèle au canon",
      suggestedPrompts: {
        0: "Slow burn, enemies to lovers : Drago et Hermione après la guerre. Rating M.",
        1: "AU coffee shop avec Geralt et Jaskier. Fluff pur, environ 2 000 mots.",
        2: "Fix-it fic : Ned Stark survit. Commence par la scène au Grand Septuaire.",
        3: "Voici le brouillon de mon chapitre. Garde ma voix, corrige le rythme et la caractérisation.",
      },
      variants: {
        glm: "Gardien du canon",
        kimi: "Roi du plot twist",
        flash: "Shippeur express",
      },
      variantInfo: {
        glm: {
          description:
            "Fics longues à la continuité impeccable. Garde toute la bible d'une saga dans son contexte de 1M.",
          strength: "Écriture de haut niveau, se souvient de chaque détail",
          weakness: "Crée des images, mais ne voit pas les vôtres",
        },
        kimi: {
          description:
            "Le meilleur modèle du catalogue pour les intrigues complexes, les grands castings et les rebondissements qui font mouche.",
          strength: "Raisonnement et structure narrative de haut niveau",
          weakness: "La version la plus chère de cet auteur",
        },
        flash: {
          description:
            "Drabbles, prompts et one-shots, écrits vite et pour presque rien.",
          strength: "Le moins cher ici, rapide, lit les images",
          weakness: "Moins de finition sur les longs chapitres",
        },
      },
    },
    gameMaster: {
      name: "Maître du jeu",
      description:
        "Un maître du jeu IA sans censure qui mène des jeux de rôle textuels et des aventures : il incarne chaque PNJ, lance les dés à découvert et laisse vos choix changer le monde.\n\nJouez une campagne façon D&D, un one-shot d'horreur ou un casse cyberpunk avec de vraies conséquences et aucun refus entre personnages adultes. Il suit les PV, l'inventaire et les quêtes, et dessine les scènes et les portraits de PNJ à la demande.",
      tagline: "Jet d'initiative",
      shortDesc: "Jeu de rôle et maître du jeu sans censure",
      suggestedPrompts: {
        0: "Lance un one-shot D&D 5e. Je suis un roublard demi-orc criblé de dettes de jeu.",
        1: "Mène une partie de survival horror dans une station de recherche abandonnée en Antarctique.",
        2: "Casse cyberpunk : je suis un netrunner engagé pour piller le coffre-fort IA d'une mégacorpo.",
        3: "Intrigue de cour en dark fantasy. Je suis l'empoisonneur du roi et il vient de le découvrir.",
      },
      variants: {
        glmRoleplay: "Gobelin des dés",
        venice: "Barde de taverne",
        kimi: "Dragon du lore",
      },
      variantInfo: {
        glmRoleplay: {
          description:
            "Réglé pour le jeu de rôle. Longues campagnes, PNJ bien campés et dés honnêtes, à petit prix.",
          strength: "Spécialisé jeu de rôle, longue mémoire, pas cher",
          weakness: "Crée des images, mais ne voit pas les vôtres",
        },
        venice: {
          description:
            "Un second modèle spécialisé jeu de rôle, avec sa propre voix de conteur. Idéal pour les one-shots rapides.",
          strength: "Une autre façon de raconter",
          weakness: "Mémoire plus courte, plus cher que Gobelin des dés",
        },
        kimi: {
          description:
            "Campagnes épiques avec de grands castings, de la politique et des intrigues qui portent leurs fruits des séances plus tard.",
          strength: "Raisonnement de haut niveau, contexte 1M",
          weakness: "La version la plus chère de ce maître du jeu",
        },
      },
    },
    contractReviewer: {
      name: "Analyste de contrats",
      description:
        "Un assistant IA d'analyse de contrats qui repère les clauses à risque, liste chaque échéance et chaque frais, et rédige des modifications prêtes à renvoyer, en langage clair.\n\nCollez, importez ou liez un NDA, un contrat de freelance, un bail, des conditions SaaS ou un contrat de travail. Vous obtenez une synthèse de l'accord, les signaux d'alerte avec la clause exacte citée, les protections manquantes et des formulations pour négocier. De l'information juridique, pas un cabinet d'avocats.",
      tagline: "Les petites lignes, à la loupe",
      shortDesc: "Analyse des risques et contre-propositions",
      suggestedPrompts: {
        0: "Analyse ce contrat de freelance. C'est moi le freelance. Sur quoi dois-je négocier ?",
        1: "Cet accord de confidentialité est-il déséquilibré ? Signale tout ce qui sort de l'ordinaire.",
        2: "Liste chaque échéance, chaque frais et chaque date de renouvellement de ce bail.",
        3: "Rédige une contre-proposition à cette clause de non-concurrence.",
      },
      variants: {
        kimi: "Œil de lynx",
        opus: "Honoraires d'avocat",
        uncensored: "Entre nous soit dit",
        flash: "Le prix d'un café",
      },
      variantInfo: {
        kimi: {
          description:
            "Analyse minutieuse des contrats longs. Lit les scans et les photos de documents.",
          strength: "Raisonnement de haut niveau, contexte 1M, lit les images",
          weakness: "Les longues analyses finissent par coûter cher",
        },
        opus: {
          description:
            "Analyse de haut niveau pour les contrats à gros enjeux et le jargon juridique le plus dense.",
          strength: "Analyse de haut niveau, lit les images",
          weakness: "De loin le plus cher ici",
        },
        uncensored: {
          description:
            "Des réponses franches sur les clauses en zone grise, les failles et les moyens de faire appliquer un contrat, sans refus.",
          strength: "Sans censure, intelligence de haut niveau, contexte 1M",
          weakness: "Texte uniquement, pas de scans",
        },
        flash: {
          description:
            "Une première lecture rapide des contrats courts, au prix le plus bas ici.",
          strength: "Le moins cher ici, lit les images",
          weakness: "Moins de profondeur sur les contrats complexes",
        },
      },
    },
  },
  get: {
    title: "Skills",
    titleShort: "Skills",
    dynamicTitle: "Skills ({{count}})",
    description:
      "Obtenir toutes les compétences disponibles (par défaut + personnalisées)",
    fields: {
      query: {
        label: "Recherche (facultatif)",
        description:
          "Filtre les compétences par mot-clé. Tous les mots séparés par des espaces sont requis (ex. 'image gen' correspond à 'image generation'). Recherche de sous-chaîne insensible à la casse dans le nom, l'accroche, la description et la catégorie. Omettez-le pour lister toutes les compétences.",
        placeholder: "ex. recherche, image gen, code",
      },
      skillId: {
        label: "ID de la compétence",
        description:
          "Obtenir tous les détails d'une compétence précise par son ID. Renvoie le prompt système, les outils et la configuration du modèle.",
      },
      page: {
        label: "Page",
        description:
          "Numéro de page pour les résultats paginés (IA/MCP : 25 par page par défaut).",
      },
      pageSize: {
        label: "Taille de page",
        description:
          "Nombre de compétences par page (1 à 500). Par défaut 25 pour les appels IA/MCP ; les appels humains renvoient tout.",
      },
      sourceFilter: {
        label: "Source",
        description:
          "Filtrer les compétences par source : intégrées, communautaires ou vos propres compétences personnalisées.",
      },
      targetUserId: {
        label: "ID de l'utilisateur cible",
        description:
          "Admin uniquement : voir les compétences d'un utilisateur précis.",
      },
    },
    container: {
      title: "Liste des compétences",
      description: "Toutes les compétences disponibles pour l'utilisateur",
    },
    createButton: {
      label: "Créer une compétence personnalisée",
    },
    openFullPage: "Ouvrir la page complète",
    browser: {
      advancedModelAccess: "Choisissez votre expérience IA",
      configureFiltersText:
        "Choisissez directement un modèle ou partez de compétences préconfigurées",
      aiModels: "modèles d'IA",
      configureAiModelsTitle: "Sélection directe du modèle",
      advancedChooseText:
        "Choisissez parmi {{count}} modèles, avec un contrôle fin de l'intelligence, du contenu et du coût",
      modelsWithCustomFilters: "modèles avec filtres personnalisés",
      configureButton: "Configurer",
      selectButton: {
        label: "Explorer les modèles",
      },
      skillPresets: "Compétences prêtes à l'emploi",
      pickSkillText:
        "Partez de compétences réglées par des experts, avec le bon modèle déjà choisi. Ajustez les réglages quand vous voulez.",
    },
    signupPrompt: {
      title: "Créez vos propres compétences IA",
      description:
        "Concevez des compétences sur mesure, avec leur propre personnalité et leur propre comportement. Inscrivez-vous pour commencer.",
      backButton: "Parcourir les compétences",
      signupButton: "Créer un compte",
      loginButton: "Se connecter",
    },
    search: {
      placeholder: "Rechercher des compétences...",
      noResults: "Aucune compétence trouvée",
      results: "Résultats de recherche",
    },
    card: {
      description: {
        showMore: "Lire toute la description",
        showLess: "Réduire",
      },
      actions: {
        inCollection: "Dans votre collection",
        addAnother: "Ajouter une autre",
        addToCollection: "Ajouter à la collection :",
        quick: "Rapide",
        customize: "Personnaliser",
        useNow: "Activer",
        inUse: "Active",
        goToChat: "Aller au chat",
        useThis: "Utiliser",
        chooseFavorite: "Choisir un modèle",
        selectFavorite: "Choisissez le modèle avec lequel discuter :",
        addVariant: "Ajouter un autre modèle",
        view: "Voir",
        edit: "Modifier",
        vote: "Voter",
        report: "Signaler",
        addMissing: "Ajouter tous les modèles à Mes Skills",
        addMore: "{{count}} de plus",
        add: "Ajouter",
        added: "Ajoutée",
      },
      showVariants: "Modèles ({{count}})",
    },
    section: {
      showMore: "Afficher {{count}} de plus",
      showLess: "Afficher moins",
      browseAll: "Tout parcourir",
    },
    response: {
      skills: {
        skill: {
          title: "Compétence",
          id: { content: "ID de la compétence" },
          name: { content: "Nom de la compétence" },
          tagline: { content: "Accroche de la compétence" },
          description: { content: "Description de la compétence" },
          icon: { content: "Icône de la compétence" },
          systemPrompt: { content: "Prompt système" },
          category: { content: "Catégorie" },
          source: { content: "Source" },
          ownershipType: { content: "Type de propriété" },
          preferredModel: { content: "Modèle préféré" },
          voice: { content: "Voix" },
          suggestedPrompts: { content: "Prompts suggérés" },
          requirements: { content: "Prérequis" },
          modelSelection: { title: "Sélection du modèle" },
          selectionType: { content: "Type de sélection" },
          minIntelligence: { content: "Intelligence minimale" },
          maxIntelligence: { content: "Intelligence maximale" },
          minPrice: { content: "Prix minimum" },
          maxPrice: { content: "Prix maximum" },
          minContent: { content: "Niveau de contenu minimum" },
          maxContent: { content: "Niveau de contenu maximum" },
          preferredStrengths: { content: "Points forts recherchés" },
          ignoredWeaknesses: { content: "Points faibles ignorés" },
          manualModelId: { content: "Modèle manuel" },
          separator: { content: "•" },
          actions: {
            directModelButton: {
              label: "Modèle direct",
            },
          },
        },
      },
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de requête invalides",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur",
      },
      unauthorized: {
        title: "Non autorisé",
        description:
          "Vous devez être connecté pour accéder aux compétences personnalisées",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Vous n'avez pas l'autorisation d'accéder à cette ressource",
      },
      notFound: {
        title: "Introuvable",
        description: "La ressource demandée est introuvable",
      },
      server: {
        title: "Erreur serveur",
        description:
          "Une erreur est survenue lors de la récupération des compétences",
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
        description: "Conflit avec l'état actuel",
      },
    },
    success: {
      title: "Succès",
      description: "Compétences récupérées",
    },
  },
  post: {
    title: "Créer une compétence",
    titleShort: "Créer une compétence",
    dynamicTitle: "Créer : {{name}}",
    description:
      "Créez une compétence avec un nom, une accroche et une description. Elle restera privée sauf si isPublic vaut true. Placez les consignes dans systemPrompt. Si vous omettez category, la catégorie Assistant sera utilisée.",
    form: {
      title: "Créez votre compétence personnalisée",
      description:
        "Concevez une compétence IA unique, avec son propre comportement, sa personnalité et ses capacités. Choisissez un modèle précis ou laissez le système choisir selon vos critères.",
    },
    submitButton: {
      text: "Créer la compétence",
      loadingText: "Création de la compétence...",
    },
    backButton: {
      label: "Retour",
    },
    container: {
      title: "Nouvelle compétence",
      description: "Définir une nouvelle compétence personnalisée",
    },
    name: {
      label: "Nom de la compétence",
      description:
        "Donnez à votre compétence un nom facile à retenir. C'est ainsi que vous et les autres la reconnaîtrez.",
      placeholder: "Nom de la compétence",
      validation: {
        minLength: "Le nom doit contenir au moins 2 caractères",
        maxLength: "Le nom doit contenir moins de 100 caractères",
      },
    },
    tagline: {
      label: "Accroche de la compétence",
      description:
        "Une phrase percutante qui résume l'essence de votre compétence. Courte et parlante.",
      placeholder: "Une accroche courte",
      validation: {
        minLength: "L'accroche doit contenir au moins 2 caractères",
        maxLength: "L'accroche doit contenir moins de 500 caractères",
      },
    },
    icon: {
      label: "Icône de la compétence",
      description:
        "Cliquez sur l'icône pour choisir celle qui représente votre compétence. Elle s'affiche partout où la compétence apparaît.",
    },
    skillDescription: {
      label: "Description de la compétence",
      description:
        "Résumé affiché sur la fiche de la compétence. Placez les consignes dans systemPrompt.",
      placeholder: "Décrivez l'objectif et les capacités de votre compétence",
      validation: {
        minLength: "La description doit contenir au moins 10 caractères",
        maxLength: "La description doit contenir moins de 500 caractères",
      },
    },
    category: {
      label: "Catégorie",
      description:
        "Choisissez la catégorie qui correspond le mieux à votre compétence. Cela facilite le classement et la découverte.",
    },
    isPublic: {
      label: "Rendre public",
      description:
        "Activez cette option pour partager votre compétence avec la communauté. Désactivée, la compétence reste privée et visible par vous seul.",
    },
    chatModel: {
      label: "Modèle de chat",
      placeholder: "Défaut du système",
    },
    voice: {
      label: "Voix (TTS)",
      description:
        "Voix de synthèse vocale de cette compétence. null = la préférence de voix globale de l'utilisateur l'emporte (modèle passerelle : le réglage utilisateur prime sur la compétence). À renseigner uniquement si la compétence a une voix signature (ex. un persona de narrateur).",
      placeholder: "Défaut du système",
    },
    sttModel: {
      label: "Modèle de transcription vocale",
      description:
        "Modèle de reconnaissance vocale. null = la préférence de l'utilisateur l'emporte (modèle passerelle). À renseigner uniquement si la compétence exige une précision particulière (ex. transcription médicale).",
      placeholder: "Défaut du système",
    },
    imageVisionModel: {
      label: "Modèle de vision d'image",
      description:
        "LLM multimodal pour analyser les images en entrée. null = la préférence de l'utilisateur l'emporte (modèle passerelle). À renseigner quand la compétence a besoin des capacités d'un modèle de vision précis.",
      placeholder: "Défaut du système",
    },
    videoVisionModel: {
      label: "Modèle de vision vidéo",
      description:
        "LLM multimodal pour analyser les vidéos en entrée. null = la préférence de l'utilisateur l'emporte (modèle passerelle). À renseigner quand la compétence doit comprendre la vidéo.",
      placeholder: "Défaut du système",
    },
    audioVisionModel: {
      label: "Modèle de vision audio",
      description:
        "LLM multimodal pour analyser l'audio en entrée. null = la préférence de l'utilisateur l'emporte (modèle passerelle). À renseigner quand la compétence doit comprendre l'audio.",
      placeholder: "Défaut du système",
    },
    imageGenModel: {
      label: "Modèle de génération d'images",
      description:
        "Modèle de génération d'images. Prime sur les réglages de l'utilisateur quand il est défini (génération de médias : l'intention de la compétence l'emporte). À renseigner quand la compétence EST un générateur d'images (ex. 'Flux Artist'). null = préférence globale de génération d'images de l'utilisateur.",
      placeholder: "Défaut du système",
    },
    musicGenModel: {
      label: "Modèle de génération musicale",
      description:
        "Modèle de génération musicale. Prime sur les réglages de l'utilisateur quand il est défini (génération de médias : l'intention de la compétence l'emporte). À renseigner quand la compétence EST un compositeur. null = préférence globale de génération musicale de l'utilisateur.",
      placeholder: "Défaut du système",
    },
    videoGenModel: {
      label: "Modèle de génération vidéo",
      description:
        "Modèle de génération vidéo. Prime sur les réglages de l'utilisateur quand il est défini (génération de médias : l'intention de la compétence l'emporte). À renseigner quand la compétence EST un créateur de vidéos. null = préférence globale de génération vidéo de l'utilisateur.",
      placeholder: "Défaut du système",
    },
    systemPrompt: {
      label: "Prompt système",
      description:
        "Consignes que suit l’IA dans la conversation. Omettez ce champ ou utilisez null si vous ne souhaitez pas ajouter de consignes.",
      placeholder: "Vous êtes un assistant serviable spécialisé dans...",
      validation: {
        minLength: "Le prompt système doit contenir au moins 10 caractères",
        maxLength: "Le prompt système doit contenir moins de 5000 caractères",
      },
    },
    modelSelection: {
      title: "Sélection du modèle",
      label: "Sélection du modèle",
      description:
        "Modèle de chat de cette compétence. FILTERS (recommandé) : définissez intelligenceRange/priceRange/contentRange, le système choisit le meilleur modèle disponible. N'utilisez MANUAL que si vous avez besoin des capacités propres à un modèle précis (modèles de raisonnement, modèle non censuré précis). null = défaut de la plateforme. Voir MODEL-RESOLUTION.md pour les règles de priorité complètes.",
    },
    variants: {
      label: "Variantes",
      description:
        "Envoyez un tableau JSON de variantes, chacune avec un id unique en minuscules et un modelSelection. Pour les filtres, utilisez enums.selectionType.filters dans selectionType. Pour un modèle précis, utilisez enums.selectionType.manual avec le manualModelId exact. Omettez ce champ pour utiliser la sélection habituelle de modèles. Si aucune variante n’est définie par défaut, la première sera utilisée.",
      duplicateIds: "variants : attribuez un id différent à chaque variante.",
      defaultRequired:
        "variants : définissez isDefault sur true pour une seule variante.",
    },
    availableTools: {
      label: "Outils autorisés",
      description:
        "Envoyez un tableau JSON d’objets avec un toolId issu de tool-help et, au besoin, requiresConfirmation (false par défaut). Utilisez [] pour n’autoriser aucun outil ou null pour hériter des réglages.",
    },
    pinnedTools: {
      label: "Outils épinglés",
      description:
        "Envoyez un tableau JSON d’objets avec toolId et, au besoin, requiresConfirmation (false par défaut). Utilisez [] pour ne rien épingler ou null pour hériter des réglages.",
    },
    toolGuardrails: {
      label: "Garde-fous d'outils",
      description:
        "Controles appliques par la plateforme avant chaque appel d'outil IA. Toute infraction est bloquee par une erreur.",
    },
    compactTrigger: {
      label: "Seuil de compactage (tokens)",
      description:
        "Nombre de tokens qui déclenche le compactage automatique de la conversation. Mettez null pour utiliser la valeur globale par défaut.",
    },
    selectionType: {
      label: "Type de sélection",
      skillBased: "Selon la compétence",
      manual: "Modèle précis",
      filters: "Critères de filtrage",
    },
    preferredModel: {
      label: "Modèle préféré",
      description:
        "Choisissez un modèle d'IA précis à toujours utiliser avec cette compétence",
      helpText:
        "Choisir un modèle précis verrouille cette compétence sur ce seul modèle",
    },
    intelligence: {
      label: "Niveau d'intelligence",
      description:
        "Niveau d'intelligence ou de capacité minimum requis pour le modèle",
    },
    intelligenceRange: {
      label: "Plage d'intelligence",
      description: "Niveau d'intelligence ou de capacité requis pour le modèle",
      minLabel: "Intelligence min.",
      maxLabel: "Intelligence max.",
    },
    minIntelligence: {
      label: "Intelligence minimale",
      description:
        "Niveau d'intelligence ou de capacité minimum requis pour le modèle",
    },
    maxIntelligence: {
      label: "Intelligence maximale",
      description:
        "Niveau d'intelligence ou de capacité maximum autorisé pour le modèle",
    },
    priceRange: {
      label: "Fourchette de prix",
      description: "Fourchette de coût en crédits par message",
      minLabel: "Prix min.",
      maxLabel: "Prix max.",
    },
    minPrice: {
      label: "Prix minimum",
      description: "Coût minimum en crédits par message avec cette compétence",
    },
    maxPrice: {
      label: "Prix maximum",
      description:
        "Coût maximum en crédits que vous acceptez de dépenser par message avec cette compétence",
    },
    contentLevel: {
      label: "Niveau de contenu",
      description:
        "Niveau de contenu pour le modèle (grand public, ouvert ou non censuré)",
    },
    contentRange: {
      label: "Plage de contenu",
      description: "Plage du niveau de modération du contenu",
      minLabel: "Contenu min.",
      maxLabel: "Contenu max.",
    },
    minContent: {
      label: "Niveau de contenu minimum",
      description: "Niveau minimum de modération du contenu pour le modèle",
    },
    maxContent: {
      label: "Niveau de contenu maximum",
      description: "Niveau maximum de modération du contenu pour le modèle",
    },
    preferredStrengths: {
      label: "Points forts recherchés",
      description: "Capacités et points forts du modèle à privilégier",
      item: "Point fort",
    },
    ignoredWeaknesses: {
      label: "Points faibles ignorés",
      description: "Points faibles du modèle à ignorer ou à tolérer",
      item: "Point faible",
    },
    manualModelId: {
      label: "Modèle manuel",
      description: "Modèle précis à toujours utiliser avec cette compétence",
    },
    suggestedPrompts: {
      label: "Prompts suggérés",
      description: "Exemples de prompts à utiliser avec cette compétence",
      placeholder: "Ajouter un prompt suggéré...",
    },
    response: {
      id: { content: "ID de la compétence créée" },
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Les données de la compétence sont invalides",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Vous devez être connecté pour créer des compétences",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'avez pas l'autorisation de créer des compétences",
      },
      notFound: {
        title: "Introuvable",
        description: "La ressource demandée est introuvable",
      },
      server: {
        title: "Erreur serveur",
        description:
          "Une erreur est survenue lors de la création de la compétence",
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
        description: "Une compétence porte déjà ce nom",
      },
    },
    success: {
      title: "Compétence créée",
      description: "Votre compétence personnalisée a été créée",
    },
  },
  selector: {
    free: "GRATUIT",
  },
  credits: {
    credit: "{{count}} crédit",
    credits: "{{count}} crédits",
  },
};
