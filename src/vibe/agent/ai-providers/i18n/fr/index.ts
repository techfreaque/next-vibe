import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { providers: "Fournisseurs d’IA" },
  list: {
    title: "Fournisseurs d’IA",
    description:
      "Tous vos fournisseurs d’IA au même endroit : connexions, quotas, clés API et soldes. Ce qui demande votre attention passe en premier.",
    refresh: "Vérifier à nouveau",
    refreshDescription:
      "Interroger tous les fournisseurs au lieu de reprendre les valeurs de la dernière minute.",
    subscriptions: "Abonnements",
    quotas: "Quotas",
    keys: "Clés API",
    writable: "Les clés peuvent être enregistrées ici",
    attention: "À traiter",
    rules: "Règles d’utilisation",
    back: "Retour",
    notInstalled: "Non installé sur ce serveur",
    signedOut: "Déconnecté",
    signedIn: "Connecté",
    signIn: "Se connecter",
    signInAgain: "Se reconnecter",
    addAccount: "Ajouter un compte",
    addKey: "Ajouter une clé",
    replaceKey: "Remplacer la clé",
    openAccount: "Ouvrir le compte",
    readOnly:
      "Ce serveur lit ses clés dans son environnement. Modifiez-les là-bas.",
    balance: "Solde {{amount}}",
    credits: "{{amount}} crédits",
    lowBelow: "Bas en dessous de {{amount}}",
    pausedUntil: "En pause jusqu’à {{time}}",
    asOf: "Relevé {{time}}",
    states: {
      rejected: "Clé refusée",
      empty: "Solde épuisé",
      paused: "Refusé par le fournisseur",
      low: "Solde bas",
      unreachable: "Injoignable",
      restart: "Enregistrée, active après redémarrage",
      working: "Fonctionne",
      saved: "Enregistrée, pas de test gratuit",
      missing: "Aucune clé",
    },
  },
  key: {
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
    saved: "Clé enregistrée.",
    savedWorks: "{{provider}} a accepté la clé. Elle est enregistrée.",
    savedUnchecked:
      "La clé {{provider}} est enregistrée. Ce fournisseur n’offre pas de test gratuit : la première requête dira si elle fonctionne.",
    restart: "Redémarrez le serveur pour l’utiliser.",
    getKey: "Obtenir une clé chez {{provider}}",
    errors: {
      unknownProvider: "Aucun fournisseur ne correspond à ce réglage.",
      rejected:
        "{{provider}} a refusé cette clé. Rien n’a été modifié. Vérifiez que vous l’avez copiée en entier.",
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
