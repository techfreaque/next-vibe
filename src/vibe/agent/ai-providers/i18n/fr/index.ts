import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    fiveHourQuotas: "Quotas de cinq heures des forfaits IA",
    weeklyQuotas: "Quotas hebdomadaires des forfaits IA",
  },
  tags: { providers: "Fournisseurs d’IA" },
  "claude-code": "Claude Code",
  codex: "Codex",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  list: {
    removeKey: "Supprimer la clé",
    models: "Modèles : {{count}}.",
    more: "Autres fournisseurs : {{group}}",
    connected: "Connectés",
    title: "Fournisseurs d’IA",
    description:
      "Tous vos fournisseurs d’IA au même endroit : connexions, quotas, clés API et soldes. Ce qui demande votre attention passe en premier.",
    refresh: "Vérifier à nouveau",
    refreshDescription:
      "Interroger tous les fournisseurs au lieu de reprendre les valeurs de la dernière minute.",
    subscriptions: "Abonnements de programmation sur ce serveur",
    subscriptionsHint:
      "Comptes Claude, Codex et Antigravity utilisés par les agents de l’administrateur.",
    servers: "Serveurs d’IA personnels",
    facts: "Lieu et contrat",
    editFacts: "Lieu et contrat",
    quotas: "Quotas",
    keys: "Clés API",
    writable: "Les clés peuvent être enregistrées ici",
    attention: "À traiter",
    rules: "Règles d’utilisation",
    back: "Retour",
    signedOut: "Déconnecté",
    signedIn: "Connecté",
    signIn: "Se connecter",
    signInAgain: "Se reconnecter",
    addAccount: "Ajouter un compte",
    addKey: "Ajouter une clé",
    replaceKey: "Remplacer la clé",
    topUp: "Recharger le solde",
    moreActions: "Plus pour {{name}}",
    openAccount: "Ouvrir le compte",
    readOnly:
      "Ce serveur lit ses clés dans son environnement. Modifiez-les là-bas.",
    balance: "Solde {{amount}}",
    credits: "{{amount}} crédits",
    lowBelow: "Bas à {{amount}} ou moins",
    pausedUntil: "En pause jusqu’à {{time}}",
    asOf: "Relevé {{time}}",
    search: "Rechercher un fournisseur ou une offre",
    noMatch: "Aucun fournisseur ne correspond à la recherche.",
    states: {
      removed: "Supprimée, utilisée jusqu’au redémarrage",
      rejected: "Clé refusée",
      empty: "Solde épuisé",
      paused: "Refusé par le fournisseur",
      low: "Solde bas",
      unreachable: "Injoignable",
      restart: "Enregistrée, active après redémarrage",
      working: "Fonctionne",
      saved: "Enregistrée, non testée",
      missing: "Aucune clé",
    },
  },
  key: {
    remove: {
      done: "Clé supprimée. Redémarrez le serveur pour qu’il cesse de l’utiliser.",
      submit: "Supprimer la clé",
      description:
        "La clé est supprimée ici. Après le prochain redémarrage, les modèles proposés uniquement par ce fournisseur ne répondent plus. Chez le fournisseur, la clé reste valable jusqu’à ce que vous la supprimiez.",
      title: "Supprimer la clé du fournisseur",
    },
    bringsSome: "Modèles avec cette clé : {{count}}, dont {{models}}.",
    brings: "Cette clé apporte : {{models}}.",
    title: "Clé du fournisseur",
    description:
      "Teste une clé API auprès du fournisseur puis l’enregistre. Une clé refusée n’est pas enregistrée.",
    envKey: "Réglage",
    envKeyDescription:
      "Nom du réglage de la clé, par exemple OPENROUTER_API_KEY.",
    apiKey: "Clé API",
    apiKeyDescription:
      "Testée avec une requête gratuite avant l’enregistrement.",
    provider: "Fournisseur",
    checked: "Testée par le fournisseur",
    balance: "Solde",
    submit: "Tester et enregistrer",
    checking: "Vérification de la clé…",
    saved: "Clé enregistrée.",
    savedWorks: "{{provider}} a accepté la clé. Elle est enregistrée.",
    savedUnchecked:
      "La clé {{provider}} est enregistrée. Ce fournisseur n’offre pas de test gratuit : la première requête dira si elle fonctionne.",
    restart: "Redémarrez le serveur pour l’utiliser.",
    restartInSetup:
      "À la fin de la configuration, le serveur redémarre et l’utilise. Vous n’avez rien d’autre à faire pour l’instant.",
    getKey: "Obtenir une clé chez {{provider}}",
    errors: {
      unknownProvider: "Aucun fournisseur ne correspond à ce réglage.",
      rejected:
        "{{provider}} a refusé cette clé. Rien n’a été modifié. Vérifiez que vous l’avez copiée en entier.",
    },
  },
  accounts: {
    title: "Comptes Claude",
    description:
      "Affiche les comptes Claude utilisables par les agents, leur quota et celui que prendra la prochaine exécution.",
    intro:
      "Chaque exécution prend le compte à consommer le plus vite pour atteindre 100 % avant sa remise à zéro hebdomadaire. Une conversation en cours garde son compte tant que son cache est actif.",
    refresh: "Mesurer à nouveau",
    refreshDescription:
      "Vérifie les comptes dont la dernière mesure date d’au moins une heure. Coûte une courte réponse par compte. Un relevé antérieur à une réinitialisation est revérifié aussitôt.",
    account: "Compte",
    email: "E-mail",
    main: "Compte principal",
    numbered: "Compte {{number}}",
    add: "Ajouter un compte",
    next: "Prochain utilisé",
    signedOut: "Non connecté",
    signInAgain: "Se reconnecter",
    unmeasured: "Aucune mesure depuis une heure.",
    providers: {
      "claude-code": "Claude Code",
      codex: "Codex",
      antigravity: "Antigravity",
    },
    signIn: {
      newLink: "Obtenir un nouveau lien",
      titleFor: "Se connecter à {{provider}}",
      provider: "Abonnement",
      providerDescription:
        "Abonnement auquel se connecter. Claude Code si le champ est vide.",
      finish: "Terminer la connexion",
      finishDescription:
        "Pour Codex : à activer une fois le code saisi sur le site.",
      introSingle:
        "Vous recevez un lien pour vous connecter avec votre compte. Si vous êtes déjà connecté, la nouvelle connexion remplace l’ancienne.",
      stepOpenSingle: "1. Ouvrez le lien et connectez-vous.",
      userCode: "Code pour le site",
      stepUserCode: "2. Saisissez ce code sur la page :",
      stepReturn: "3. Revenez ici quand la page indique que c’est terminé.",
      signedInButton: "Je suis connecté",
      title: "Se connecter à un abonnement",
      description:
        "Connecte Claude, Codex ou Antigravity, ou ajoute un compte Claude. Sans code, renvoie un lien. Rappelez ensuite l’outil avec le code affiché par le navigateur ou, pour Codex, avec finish.",
      accountDescription:
        "Numéro du compte à reconnecter. Laissez vide pour en ajouter un.",
      intro:
        "Vous recevez un lien pour vous connecter avec le compte à ajouter. Vos autres comptes restent connectés.",
      getLink: "Obtenir le lien",
      gettingLink: "Récupération du lien…",
      stepOpen: "1. Ouvrez le lien et connectez-vous avec le compte à ajouter.",
      openLink: "Ouvrir la page de connexion",
      stepCode: "2. Copiez le code affiché sur la page et collez-le ici.",
      code: "Code",
      codeDescription:
        "Le code affiché par le navigateur. Il sert une fois, uniquement pour le dernier lien.",
      done: "{{account}} est connecté. Les prochaines exécutions peuvent l’utiliser.",
    },
    remove: {
      title: "Retirer le compte Claude",
      description:
        "Déconnecte le compte sur cette machine et supprime ses sessions d’agent enregistrées. Les chats sont conservés.",
      accountDescription: "Numéro du compte à retirer.",
      submit: "Retirer",
      done: "Compte retiré.",
    },
    errors: {
      waiting:
        "La connexion n’est pas encore terminée. Saisissez le code sur la page, puis réessayez.",
      unsupported:
        "La connexion ne fonctionne pas ici sous Windows. Lancez le serveur sous Linux ou macOS.",
      noCli:
        "{{provider}} n’est pas installé sur cette machine. Installez-le d’abord.",
      mainAccount:
        "Le compte principal est déjà connecté. Pour en changer, lancez `claude auth login` dans un terminal.",
      unknownAccount: "Ce compte n’existe pas.",
      noLink: "{{provider}} n’a pas renvoyé de lien. {{detail}}",
      expired: "Ce lien a expiré. Demandez-en un nouveau.",
      rejected:
        "Échec de la connexion. {{detail}} Demandez un nouveau lien et réessayez.",
      duplicate:
        "{{email}} est déjà connecté. Passez d’abord à l’autre compte Claude dans le navigateur.",
    },
  },
  usage: {
    title: "Quotas des agents de code",
    description:
      "Consultez les quotas hebdomadaires et sur cinq heures, les dates de réinitialisation et le rythme cible. Repérez le fournisseur qui dispose du plus de quota cette semaine.",
    refresh: "Actualiser les quotas",
    refreshDescription:
      "Mesure Antigravity immédiatement. Claude Code et Codex ne sont vérifiés que si leur dernier relevé date d’au moins une heure. Un relevé antérieur à une réinitialisation est revérifié aussitôt.",
    weekly: "Semaine",
    fiveHour: "Cinq heures",
    capturedAt: "Heure du relevé",
    snapshotAgeHours: "Âge du relevé en heures",
    stale: "Relevé périmé",
    probeError: "Échec du dernier relevé de quota",
    recommend: "Fournisseur recommandé",
    unavailable: "Indisponible",
    windowSummary:
      "{{title}} · {{used}} % utilisés · cible {{target}} · réinitialisation {{reset}}",
    windowReset: "{{title}} · réinitialisé, pas encore mesuré",
    windowSummaryNoTarget:
      "{{title}} · {{used}} % utilisés · réinitialisation {{reset}}",
    snapshot: "Relevé à {{at}}",
    recommended: "Plus grand quota hebdomadaire restant : {{provider}}",
    recommendOwner: "Recommandé pour le propriétaire",
    recommendedOwner: "Recommandation interactive propriétaire : {{provider}}",
    evaluatedAt: "Évalué à",
    policy: "Politique de lissage",
    reserve: "Réserve propriétaire",
    reserveSummary: "{{percent}} % réserve",
    override: "Dérogation active",
    overrideActive: "{{mode}} jusqu'à {{expiresAt}}",
    overrideNone: "Aucune",
    status: "Statut",
    ceiling: "Plafond autonome {{ceiling}} %",
    manageProviders: "Fournisseurs d’IA",
    managePolicy: "Paramètres de politique",
    overrideModes: {
      "free-today": "Libre aujourd'hui",
      "burn-until-reset": "Consommer jusqu'à réinitialisation",
      pause: "En pause",
    },
    reasons: {
      eligible: "Éligible",
      paused: "En pause",
      unknown: "Quota inconnu",
      exhausted: "Épuisé",
      reserve: "Réserve propriétaire",
      pace: "Au-dessus du rythme",
      source_weekly_budget: "Budget hebdomadaire atteint",
    },
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Une valeur manque ou n’est pas valide.",
    },
    network: {
      title: "Pas de connexion",
      description: "Le serveur est injoignable.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour gérer les fournisseurs.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Seuls les admins peuvent gérer les fournisseurs.",
    },
    notFound: {
      title: "Introuvable",
      description: "Ce fournisseur n’existe pas.",
    },
    server: {
      title: "Erreur du serveur",
      description: "Impossible de charger ou d’enregistrer les fournisseurs.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Un problème inattendu est survenu.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vos modifications ne sont pas enregistrées.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Les réglages ont changé entre-temps. Rechargez et réessayez.",
    },
  },
};
