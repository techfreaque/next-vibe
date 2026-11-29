import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  app: {
    title: "unbottled.ai Installer",
    name: "unbottled.ai",
    tagline: "construit sur next-vibe",
  },
  rail: {
    steps: {
      welcome: "Bienvenue",
      folder: "Dossier",
      tools: "Outils",
      source: "Téléchargement",
      configure: "Configuration",
      launch: "Lancement",
      finish: "Terminé",
    },
    language: "Langue",
    themeLight: "Mode clair",
    themeDark: "Mode sombre",
    version: "Version {{version}}",
  },
  common: {
    back: "Retour",
    continue: "Continuer",
    retry: "Réessayer",
    showDetails: "Afficher les détails",
    hideDetails: "Masquer les détails",
    pending: "En attente",
    working: "En cours",
    done: "Terminé",
    failed: "Échec",
    skipped: "Ignoré",
    copy: "Copier",
    copied: "Copié",
    recommended: "Recommandé",
    whatNow: "Comment corriger",
    noOutput: "Aucune sortie pour l'instant.",
  },
  welcome: {
    title: "Votre propre plateforme d'IA. Sur votre machine.",
    subtitle:
      "Cet installateur met en place unbottled.ai en quelques clics. Sans terminal, sans mot de passe système.",
    points: {
      tools: {
        title: "Récupère les outils",
        body: "Vérifie git et Bun. Installe ce qui manque dans votre dossier utilisateur.",
      },
      folder: {
        title: "Télécharge unbottled.ai",
        body: "Dans le dossier de votre choix. Une copie standard, ou une copie privée sur votre GitHub.",
      },
      run: {
        title: "Lance et vous connecte",
        body: "Crée votre accès admin, connecte votre IA et ouvre unbottled.ai dans votre navigateur.",
      },
    },
    duration:
      "Compter 5 à 15 minutes selon votre connexion. Prévoyez environ 5 Go d'espace disque libre.",
    start: "Lancer l'installation",
  },
  launcher: {
    resetDone: "Nouveau mot de passe enregistré. Connectez-vous avec.",
    resetSave: "Enregistrer et redémarrer",
    newPassword: "Nouveau mot de passe admin",
    resetPassword: "Réinitialiser le mot de passe admin",
    updateFailed:
      "La mise à jour a échoué. Votre copie a des modifications locales ou pas de connexion.",
    updated: "Mis à jour et lancé.",
    update: "Mettre à jour",
    title: "unbottled.ai",
    subtitle: "Votre copie sur cet ordinateur.",
    folder: "Dossier",
    address: "Adresse",
    running: "En marche",
    stopped: "Arrêté",
    start: "Lancer unbottled.ai",
    starting: "Lancement de unbottled.ai",
    open: "Ouvrir unbottled.ai",
    stop: "Arrêter",
    failed: "unbottled.ai n'a pas démarré.",
    another: "Installer une autre copie",
  },
  folder: {
    useInside: "Utiliser un nouveau dossier à l'intérieur",
    title: "Où installer unbottled.ai ?",
    subtitle:
      "Choisissez un dossier nouveau ou vide. Un dossier unbottled.ai existant convient aussi : l'installation continue avec lui et n'écrase rien.",
    label: "Dossier d'installation",
    browse: "Parcourir",
    pickerTitle: "Choisir le dossier unbottled.ai",
    status: {
      new: "Nouveau dossier. Il sera créé pour vous.",
      empty: "Dossier vide. Prêt à démarrer.",
      checkout:
        "unbottled.ai est déjà là. Vos fichiers restent intacts, l'installation continue avec cette copie.",
      occupied:
        "Ce dossier contient d'autres fichiers. Choisissez un dossier vide ou nouveau.",
      file: "C'est un fichier, pas un dossier. Choisissez un autre emplacement.",
      unwritable:
        "Vous ne pouvez pas écrire à cet emplacement. Choisissez un dossier dans votre répertoire personnel.",
    },
  },
  tools: {
    title: "Récupération des outils",
    subtitle:
      "unbottled.ai a besoin de git et de Bun. Ce qui manque s'installe dans votre dossier utilisateur, sans droits administrateur.",
    git: {
      title: "git",
      body: "Télécharge unbottled.ai et ses mises à jour.",
    },
    bun: {
      title: "Bun",
      body: "Fait tourner unbottled.ai. Un runtime JavaScript rapide.",
    },
    ready: "Les deux outils sont prêts.",
  },
  source: {
    preparing: "Préparation du téléchargement",
    subtitleRunning:
      "Téléchargement en cours. Vous pouvez continuer, cela avance tout seul.",
    title: "Télécharger unbottled.ai",
    subtitle:
      "Choisissez le type de copie. La copie standard convient à presque tout le monde.",
    public: {
      title: "Copie standard",
      body: "Télécharge unbottled.ai depuis GitHub. Récupérez les mises à jour quand vous voulez.",
    },
    private: {
      title: "Copie privée sur votre GitHub",
      body: "Pour ceux qui modifient le code. Demande un compte GitHub gratuit. Les mises à jour arrivent toujours.",
      noAccount: "Pas de compte GitHub ? Créez-en un",
    },
    summary: {
      public: "Copie standard depuis GitHub",
      private: "Copie privée sur votre GitHub : {{repo}}",
    },
    existing:
      "Utilisation de la copie unbottled.ai déjà présente dans {{dir}}.",
    github: {
      checking: "Vérification de la connexion GitHub",
      missing:
        "GitHub CLI n'est pas encore installé. L'installateur le télécharge dans votre dossier utilisateur.",
      install: "Obtenir GitHub CLI",
      installing: "Téléchargement de GitHub CLI",
      installFailed: "Échec du téléchargement de GitHub CLI : {{error}}",
      signInTitle: "Connexion à GitHub",
      signInBody:
        "Autorisez cet installateur sur github.com. unbottled.ai ne stocke rien.",
      signIn: "Se connecter avec GitHub",
      codeLabel: "Votre code à usage unique",
      openGithub: "Copier le code et ouvrir GitHub",
      waiting: "En attente de votre autorisation sur github.com",
      signInFailed: "La connexion GitHub n'a pas abouti. Réessayez.",
      signedIn: "Connecté en tant que {{user}}",
      repoName: "Nom du dépôt",
      repoHint: "Créé en tant que dépôt privé sur votre compte.",
      repoInvalid:
        "Utilisez des lettres, chiffres, points, tirets ou tirets bas.",
      needSignIn: "Connectez-vous d'abord à GitHub.",
    },
    progress:
      "{{received}} sur environ {{total}} Mo, {{speed}} Mo/s, encore environ {{minutes}} min",
    progressReceived: "{{received}} sur environ {{total}} Mo",
    cancel: "Annuler",
    cancelled:
      "Téléchargement annulé. Les fichiers partiels ont été supprimés.",
    start: "Télécharger",
    startPrivate: "Télécharger et créer la copie privée",
    tasks: {
      clone: {
        title: "Télécharger unbottled.ai",
        body: "Environ 1 Go.",
      },
      github: {
        title: "Créer la copie privée",
        body: "Nouveau dépôt privé, puis envoi.",
      },
      dependencies: {
        title: "Installer les paquets",
        body: "Les bibliothèques sur lesquelles tourne unbottled.ai.",
      },
    },
    ready: "unbottled.ai est téléchargé et prêt à être configuré.",
  },
  configure: {
    title: "Faites-en le vôtre",
    subtitle:
      "Votre IA et votre accès admin. Stockés uniquement dans votre dossier unbottled.ai.",
    admin: {
      title: "Accès admin de votre copie",
      body: "Un nouvel accès pour unbottled.ai sur cet ordinateur. Pas votre compte unbottled.ai.",
      email: "E-mail",
      emailPlaceholder: "vous@exemple.fr",
      password: "Mot de passe",
      passwordPlaceholder: "8 caractères minimum",
      show: "Afficher le mot de passe",
      hide: "Masquer le mot de passe",
      useAccountEmail: "Utiliser mon e-mail unbottled.ai",
    },
    ai: {
      title: "Connexion IA",
      unbottled: {
        title: "Compte unbottled.ai",
        short: "Vos crédits, tous les modèles",
        body: "Le compte que vous utilisez déjà sur unbottled.ai. Aucune clé API à gérer.",
        email: "E-mail unbottled.ai",
        password: "Mot de passe unbottled.ai",
        signup: "Pas encore de compte ? Créez-en un gratuitement",
      },
      keys: {
        title: "Vos propres clés API",
        short: "Utilisez vos propres clés",
        body: "Ajoutez des clés de n'importe quel fournisseur pris en charge. Tout est facultatif : une seule suffit pour démarrer.",
        filled: "{{count}} ajoutées",
      },
      later: {
        title: "Configurer plus tard",
        short: "Connecter dans l'app",
        body: "Démarrez sans IA. Connectez un fournisseur dans l'app quand vous voulez.",
      },
    },
    keep: {
      title: "Garder mes réglages actuels",
      body: "Ce dossier est déjà configuré. L'accès admin et les clés IA restent tels quels.",
    },
    checking: "Vérification de votre connexion unbottled.ai",
    errors: {
      email: "Saisissez une adresse e-mail valide.",
      password: "8 caractères minimum.",
      unbottled: "Saisissez votre e-mail et votre mot de passe unbottled.ai.",
      unbottledInvalid: "E-mail ou mot de passe unbottled.ai incorrect.",
      unbottledUnreachable:
        "Impossible de joindre unbottled.ai pour le moment. Continuez et connectez-le plus tard dans l'app, ou réessayez.",
      keys: "Ajoutez au moins une clé ou choisissez Configurer plus tard.",
    },
    submit: "Enregistrer et lancer",
  },
  launch: {
    title: "Lancement de unbottled.ai",
    subtitle:
      "Le premier démarrage compile tout une fois. Comptez une minute ou deux.",
    tasks: {
      config: {
        title: "Enregistrer les réglages",
        body: "Enregistrés dans votre dossier unbottled.ai.",
      },
      server: {
        title: "Lancer unbottled.ai",
        body: "Tourne uniquement sur cet ordinateur.",
      },
      account: {
        title: "Connecter unbottled.ai",
        body: "Relie votre compte à cette copie.",
      },
    },
    accountFailed:
      "Impossible de connecter votre compte unbottled.ai. Vérifiez l'e-mail et le mot de passe, ou connectez-le plus tard dans l'app.",
    skipAccount: "Connecter plus tard",
    ready: "unbottled.ai tourne.",
  },
  finish: {
    title: "unbottled.ai tourne",
    subtitle: "Ouvrez unbottled.ai et connectez-vous avec votre accès admin.",
    address: "Adresse",
    folder: "Dossier",
    adminLogin: "Accès admin",
    privateRepo: "Dépôt privé",
    open: "Ouvrir unbottled.ai",
    openFolder: "Ouvrir le dossier",
    stop: "Arrêter unbottled.ai",
    stopped:
      "unbottled.ai est arrêté. Rouvrez cet installateur pour le lancer.",
    close: "Fermer l'installateur",
    background:
      'unbottled.ai continue de tourner quand vous fermez cette fenêtre. Avec "Démarrer à l\'ouverture de session" activé, il revient aussi après un redémarrage.',
  },
  autostart: {
    title: "Démarrer à l'ouverture de session",
    body: "unbottled.ai démarre en arrière-plan quand vous ouvrez votre session.",
  },
  errors: {
    generic: "Une erreur est survenue.",
    unexpected: "Erreur inattendue : {{error}}",
  },
};
