// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/fr";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    settings: "Paramètres",
  },
  voices: {
    MALE: "Voix masculine",
    FEMALE: "Voix féminine",
  },
  enums: {
    viewMode: {
      linear: "Linéaire",
      threaded: "Arborescente",
      flat: "À plat",
      debug: "Débogage",
    },
    detailsDisplay: {
      auto: "Automatique (ouvert pendant que l’IA travaille)",
      compact: "Compact",
      expanded: "Toujours déplié",
      collapsed: "Toujours replié",
      answersOnly: "Réponses uniquement",
      hidden: "Masqué (questions et réponses uniquement)",
    },
    provider: {
      AUTO: "Auto",
      BRAVE: "Brave",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi",
    },
  },
  get: {
    automationTitle: "Automatisation en arrière-plan",
    fields: {
      section: {
        label: "Section",
      },
    },
    title: "Paramètres",
    titleShort: "Paramètres du chat",
    description:
      "Récupère les paramètres et préférences de chat de l'utilisateur",
    errors: {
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
        description: "Vous devez être connecté pour accéder aux paramètres",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Vous n'avez pas la permission d'accéder à cette ressource",
      },
      notFound: {
        title: "Introuvable",
        description: "Paramètres introuvables",
      },
      server: {
        title: "Erreur serveur",
        description:
          "Une erreur s'est produite lors de la récupération des paramètres",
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
      description: "Paramètres récupérés",
    },
  },
  post: {
    title: "Enregistrer les paramètres",
    titleShort: "Enregistrer les paramètres",
    description:
      "Met à jour les paramètres et préférences de chat de l'utilisateur",
    container: {
      title: "Paramètres du chat",
    },
    selectedModel: {
      label: "Modèle sélectionné",
    },
    selectedSkill: {
      label: "Skill sélectionné",
    },
    activeFavoriteId: {
      label: "Favori actif",
    },
    ttsLanguage: "Langue de la voix",
    sttLanguage: "Langue de l’enregistrement",
    ttsAutoplay: {
      label: "Lecture vocale automatique",
    },
    viewMode: {
      label: "Mode d'affichage",
    },
    conversationLength: {
      title: "Longueur de la conversation",
      description:
        "Au-delà de cette limite, les anciens messages sont résumés : une valeur plus haute garde davantage du chat mot pour mot et coûte plus par réponse.",
      tooltipTitle: "Ce qui compte dans la limite",
      tooltipBody:
        "Tout ce que l'IA lit pour répondre, pas seulement vos messages. Les pièces jointes, le skill et la liste des outils en occupent une partie. Si un résumé libère trop peu de place, il attend.",
      tooltipModelCap: "Le modèle actuel accepte jusqu'à {cap} tokens.",
      default: "par défaut",
      tokens: "tokens",
      modelMax: "max. du modèle",
      resetToDefault: "Rétablir la valeur par défaut ({value})",
      cheaper: "moins cher",
      longer: "plus longue",
      barCheap: "Coût réduit · conversation courte",
      barBalanced: "Coût et longueur équilibrés",
      barRich: "Conversation longue · coût plus élevé",
      barMax: "Longueur maximale · coût le plus élevé",
    },
    detailsDisplay: {
      label: "Raisonnement et outils",
      description:
        "Choisissez comment le raisonnement et les appels d’outils s’affichent dans le chat. Le mode « Compact » regroupe toutes les étapes sur une seule ligne au-dessus de la réponse.",
    },
    turnStepLimit: {
      save: "Enregistrer",
      label: "Étapes par réponse",
      description:
        "Nombre de cycles d’appels d’outils avant que l’IA fasse une pause. Choisissez entre 5 et 500.",
    },
    monthlyCreditLimit: {
      refused:
        "Cette demande dépasserait votre limite mensuelle de crédits. Modifiez la limite dans les paramètres pour lancer d’autres tâches payantes.",
      label: "Limite mensuelle de crédits",
      description:
        "La même limite s’applique aux chats, aux outils, aux appels API et aux sous-agents facturés sur ce compte. Elle se réinitialise le premier de chaque mois à 00 h 00 UTC.",
    },
    turnCreditLimit: {
      label: "Crédits par réponse",
      description:
        "Nombre de crédits qu’une réponse peut dépenser, appels d’outils compris, avant que l’IA fasse une pause. 0 = aucune limite.",
      save: "Enregistrer",
      noLimit: "Aucune limite",
    },
    codingAgent: {
      label: "Agent de programmation",
      description: "Écrit et modifie du code quand un chat le demande.",
      choose: "Choisir un agent",
      skillDefault: "Réglage par défaut de Vibe Coder",
      consentMissing:
        "Activez « Modèles non censurés » pour utiliser ce modèle.",
      subscription: "Votre abonnement {{name}}",
      signedOut:
        "{{name}} est déconnecté. Reconnectez-vous ou choisissez un autre agent.",
      usedNext: "prochain utilisé",
      accounts: "Comptes",
      connect: "Connecter",
      notConnected:
        "Utilisez votre abonnement {{plan}} à la place des crédits.",
      favoriteGone: "Ce favori a été supprimé. Choisissez un autre agent.",
      modelGone: "Ce modèle n’est plus disponible. Choisissez-en un autre.",
      openCodeGone:
        "OpenCode n’a plus aucun modèle. Choisissez un autre agent.",
      optionUnsupported: "Ce modèle ne prend pas en charge ce réglage.",
      folderMissing:
        "Le dossier {{folder}} n’existe pas sur cet ordinateur. Vérifiez le chemin.",
      subscriptionsFailed: "Impossible de lire vos abonnements.",
      retry: "Réessayer",
      quota: {
        left: "{{percent}} % restants cette semaine",
        usedUp: "épuisé jusqu’au {{time}}",
      },
      sections: {
        subscriptions: "Vos abonnements",
        favorites: "Favoris",
        credits: "Payés en crédits",
      },
      options: {
        fromFavorite: "Comme dans le favori",
        noFolder: "Aucun dossier de projet",
      },
    },
    searchProvider: {
      label: "Moteur de recherche",
      description:
        "Votre moteur de recherche web préféré. Auto essaie Brave, puis Mojeek, Yep et Kagi, et prend le premier moteur configuré qui renvoie des résultats.",
    },
    pulseCost: {
      last: "Dernière session facturée : {{last}} crédits.",
      average:
        "Dernière session facturée : {{last}} crédits. Moyenne des {{sessions}} dernières : {{average}}.",
    },
    dreaming: {
      title: "Rêve",
      description:
        "L'IA range votre cerveau pendant que vous dormez : elle consolide les mémoires, nettoie les documents et fait remonter l'essentiel.",
      toggle: {
        label: "Activer le rêve",
      },
      schedule: {
        label: "Planification",
        options: {
          nightlyAt2: "Chaque nuit à 2 h",
          weekdaysAt2: "En semaine à 2 h",
          weekdaysAt8: "En semaine à 8 h",
          every6h: "Toutes les 6 heures",
          every12h: "Toutes les 12 heures",
        },
      },
      favoriteId: {
        label: "Emplacement favori",
        defaultOption: "Par défaut (Thea)",
      },
      prompt: {
        label: "Prompt de session",
        placeholder:
          "Sur quoi Thea doit-elle se concentrer cette session ? Laissez vide pour la valeur par défaut.",
        defaultPrompt:
          "Lance ta session de rêve. Réorganise et consolide le cortex : mémoires, documents, fils. Laisse tout plus propre et mieux organisé.",
      },
      lastRun: "Dernière exécution :",
      neverRun: "Jamais exécuté",
      folderLink: "Ouvrir le dossier Rêves",
      nightCost: {
        one: "Ta dernière nuit a coûté {{credits}} crédits.",
        usual:
          "Une nuit te coûte en général {{credits}} crédits, d'après tes {{nights}} dernières.",
        none: "Le prix dépend de ce que tu as écrit dans la journée. Après la première nuit, tu verras ici ce qu'elle t'a coûté.",
        onlyNew: "Le rêve ne se lance que s’il y a du nouveau.",
      },
      sessionCost:
        "Par session : {{steps}} étapes max. S'arrête une fois {{cap}} crédits dépassés.",
      runNow: "Lancer maintenant",
    },
    autopilot: {
      title: "Pilote automatique",
      description:
        "L'IA traite votre file d'attente pendant votre absence : elle reprend les prochaines étapes, fait avancer les projets et gère ce qui attend.",
      toggle: {
        label: "Activer le pilote automatique",
      },
      schedule: {
        label: "Planification",
        options: {
          nightlyAt2: "Chaque nuit à 2 h",
          weekdaysAt2: "En semaine à 2 h",
          weekdaysAt8: "En semaine à 8 h",
          every6h: "Toutes les 6 heures",
          every12h: "Toutes les 12 heures",
        },
      },
      favoriteId: {
        label: "Emplacement favori",
        defaultOption: "Par défaut (Thea)",
      },
      prompt: {
        label: "Prompt de session",
        placeholder:
          "Sur quoi Hermes doit-il se concentrer cette session ? Laissez vide pour la valeur par défaut.",
        defaultPrompt:
          "Lance ta session de pilote automatique. Reprends les projets actifs là où ils en étaient : fais avancer les prochaines étapes, traite le travail en attente, fais avancer les choses.",
      },
      lastRun: "Dernière exécution :",
      neverRun: "Jamais exécuté",
      folderLink: "Ouvrir le dossier Pilote automatique",
      sessionCost:
        "Par session : {{steps}} étapes max. S'arrête une fois {{cap}} crédits dépassés.",
      runNow: "Lancer maintenant",
    },
    mama: {
      title: "Pouls de la plateforme",
      description:
        "Thea surveille votre instance de production : elle vérifie son état, fait avancer les fonctionnalités, gère le marketing et envoie les actualités. Un seul emplacement partagé entre tous les admins.",
      toggle: {
        label: "Activer le mode Mama",
      },
      schedule: {
        label: "Planification",
        options: {
          every4h: "Toutes les 4 heures",
          every6h: "Toutes les 6 heures",
          every12h: "Toutes les 12 heures",
          daily: "Chaque jour à minuit",
        },
      },
      prompt: {
        label: "Prompt de session",
        placeholder:
          "Sur quoi Thea doit-elle se concentrer ? Laissez vide pour la valeur par défaut.",
        defaultPrompt:
          "Lance ta session mama. Vérifie l'état de la plateforme, passe en revue les journaux d'erreurs, fais avancer les fonctionnalités en attente et rédige les annonces nécessaires. Laisse un résumé dans /documents/mama/log/.",
      },
      lastRun: "Dernière exécution :",
      neverRun: "Jamais exécuté",
      runNow: "Lancer maintenant",
    },
    webPinnedTools: {
      label: "Outils épinglés dans la barre latérale web",
    },
    errors: {
      scheduleTooFrequent: {
        title: "Planification trop fréquente",
        description:
          "Les sessions en arrière-plan tournent au plus toutes les {{minutes}} minutes. Chaque exécution est une session d'IA facturée. Choisissez une fréquence horaire ou quotidienne.",
      },
      validation: {
        title: "Erreur de validation",
        description: "Paramètres fournis invalides",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible d'enregistrer les paramètres",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Vous devez être connecté pour modifier les paramètres",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'avez pas la permission de modifier les paramètres",
      },
      notFound: {
        title: "Introuvable",
        description: "Paramètres introuvables",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible d'enregistrer les paramètres",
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
        description: "Conflit de paramètres",
      },
    },
    success: {
      title: "Paramètres enregistrés",
      description: "Vos paramètres ont été enregistrés",
    },
  },
  patch: {
    chatModel: {
      label: "Modèle de chat",
      placeholder: "Valeur par défaut du système",
    },
  },
  models: { names: modelTranslations.names },
};
