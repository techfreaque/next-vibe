import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Hébergez votre chat IA avec ChatGPT, Claude et Gemini",
    description:
      "Utilisez ChatGPT, Claude ou Gemini dans votre propre chat IA, avec sous-agents et tâches planifiées. Accédez aux modèles non censurés via {{appName}}.",
    category: "Auto-hébergement",
    imageAlt: "Auto-héberger {{appName}} sur votre machine",
    keywords:
      "auto-hébergement, self-host, chat IA auto-hébergé, next-vibe, {{appName}}, open source, IA privée, IA locale, IA non censurée, comptabilité auto-hébergée, ERP open source, CRM auto-hébergé",
  },
  hero: {
    badge: "Gratuit et open source",
    title: "Vos abonnements IA.",
    titleHighlight: "Votre propre chat.",
    subtitle:
      "Hébergez votre chat IA et reliez votre compte {{appName}} pour accéder aux modèles non censurés. Utilisez Codex (ChatGPT), Claude Code (Claude) ou Gemini (Google) avec votre compte actuel pour discuter, lancer des sous-agents et planifier des tâches sans frais supplémentaires par jeton pour les exécutions couvertes par l’abonnement.",
    ctaStart: "Télécharger l'installateur",
    ctaGithub: "Voir sur GitHub",
  },
  subscriptions: {
    heroCta: "Voir les modèles par compte",
    title: "Partez du compte que vous avez",
    intro:
      "L’application lance le client en ligne de commande sur votre machine. Le fournisseur auprès duquel vous vous connectez fournit le modèle et fixe le quota.",
    table: {
      account: "Compte",
      models: "Modèle et CLI",
      work: "Usages",
      activities: "Chat, sous-agents, développement et tâches planifiées",
      rows: {
        chatgpt: {
          account: "Abonnement ChatGPT",
          model: "GPT-6.2 Sol",
          cli: "Codex CLI",
        },
        claude: {
          account: "Abonnement Claude",
          model: "Claude Haiku 5.5",
          cli: "Claude Code",
        },
        google: {
          account: "Compte Google",
          model: "Gemini 4 Neon",
          cli: "Antigravity",
        },
      },
    },
    setup: {
      title: "Reliez votre compte par la CLI",
      steps: {
        login: {
          title: "Connectez-vous sur la machine",
          body: "Installez la CLI et connectez-vous sous le compte système qui exécute l’application. Lancez `codex login` pour ChatGPT, connectez-vous dans Claude Code pour Claude ou lancez `agy acp --login` pour Google.",
        },
        wizard: {
          title: "Terminez la configuration",
          body: "L’assistant vérifie que Claude Code est installé. Il ne vérifie la connexion à aucune CLI. Si vous utilisez uniquement ces modèles, passez l’étape du compte et des clés API.",
        },
        pick: {
          title: "Choisissez votre modèle",
          body: "Ouvrez une conversation privée en tant qu’administrateur et sélectionnez un modèle Codex, Claude Code ou Gemini dans Antigravity.",
        },
      },
      cta: "Télécharger et installer l’application",
    },
    usage: {
      title: "Suivez le coût de chaque réponse",
      body: "Sous la réponse, le propriétaire voit la source, le coût de l’exécution (0 USD avec un abonnement) et la variation du quota hebdomadaire quand elle a pu être mesurée.",
      alt: "Utilisation de l’abonnement Codex sous une réponse. L’exécution coûte 0 dollar.",
      caption:
        "Capture d’Atlas pendant la lecture dans le chat d’une réponse Codex enregistrée.",
      pacing:
        "Réglez le rythme de consommation et gardez une réserve pour vous sur chaque abonnement. Le quota non consommé reste disponible jusqu’à sa remise à zéro.",
    },
    limits:
      "Ces modèles exigent un compte administrateur. Les conditions et quotas du fournisseur s’appliquent. Nous avons testé Claude Code, Codex et Gemini dans Antigravity en direct. Pour OpenCode et Claude dans Antigravity, les tests ont utilisé des enregistrements.",
  },
  subscriptionGuide: {
    meta: {
      title: "Utilisez ChatGPT, Claude ou Gemini dans votre chat",
      description:
        "Reliez votre abonnement ChatGPT ou Claude, ou votre compte Google, à votre propre chat IA. Découvrez la connexion par CLI, les quotas et l’accès.",
    },
    title: "Votre abonnement IA dans votre propre chat",
    intro:
      "Vous avez déjà un compte ChatGPT, Claude ou Google ? Connectez-vous dans le client CLI correspondant et choisissez son modèle sur votre instance.",
    link: "Lire le guide de configuration",
    cta: "Comparer les comptes et configurer le chat",
    faqTitle: "Comment utiliser votre abonnement",
    framework: "Voir comment tourne la boucle d’agents",
    faq: {
      chatgpt: {
        q: "Puis-je utiliser mon abonnement ChatGPT dans mon propre chat ?",
        a: "Oui. Installez Codex CLI sur la machine qui exécute l’application. Lancez `codex login`, connectez-vous à ChatGPT et choisissez un modèle Codex dans une conversation privée en tant qu’administrateur.",
      },
      claude: {
        q: "Comment utiliser mon abonnement Claude ?",
        a: "Installez Claude Code sur la machine et connectez-vous. L’assistant vérifie que Claude Code est installé. Une fois la configuration terminée, choisissez un modèle Claude Code dans le sélecteur.",
      },
      gemini: {
        q: "Comment utiliser Gemini avec mon compte Google ?",
        a: "Installez la CLI Antigravity sur la machine et lancez `agy acp --login`. Connectez-vous à Google, puis choisissez Gemini dans Antigravity dans le sélecteur.",
      },
      charges: {
        q: "Est-ce que je repaie les jetons ?",
        a: "L’exécution puise dans le quota du fournisseur. Le solde local du propriétaire reste intact et le chat affiche un coût de 0 USD sous la réponse. Il affiche aussi la variation du quota hebdomadaire quand elle est mesurable.",
      },
      access: {
        q: "Les autres utilisateurs peuvent-ils choisir ces modèles ?",
        a: "Le sélecteur et les appels du chat exigent un compte administrateur pour ces modèles. La politique d’usage conserve les autorisations par utilisateur. Un compte administrateur reste requis même avec une autorisation.",
      },
      models: {
        q: "Le même chat propose-t-il des modèles non censurés ?",
        a: "Oui. Reliez un compte {{appName}} et choisissez un modèle non censuré du catalogue. Codex, Claude et Gemini gardent le comportement de leur modèle et obéissent aux conditions de leur fournisseur.",
      },
    },
  },
  diagram: {
    link: "Une seule connexion",
    instance: {
      label: "Tourne chez vous",
      title: "Votre instance",
      points: {
        chats: "Chats, comptabilité et clients dans votre propre Postgres",
        files: "Fichiers envoyés et médias générés sur votre disque",
        tools: "Thea, les tâches cron et tous les outils IA",
        admin: "Votre admin, vos règles.",
      },
    },
    account: {
      label: "Tourne sur {{appName}}",
      title: "Votre compte",
      points: {
        models: "{{modelCount}} modèles, facturés sur vos crédits",
        keys: "Aucune clé de fournisseur",
      },
    },
  },
  suite: {
    eyebrow: "Ce que vous installez",
    title: "Bien plus qu'une app de chat.",
    intro:
      "Un code. Une base de données. Un admin. Chaque module est livré dans la même installation.",
    link: "Voir toute la suite de gestion",
    cards: {
      ai: {
        title: "Chat IA",
        body: "{{modelCount}} modèles, mémoire, recherche web et chats incognito. Plus image, vidéo, musique et voix.",
      },
      agents: {
        title: "Un agent qui travaille",
        body: "Thea, l'agent intégré, exécute des tâches planifiées et utilise SSH, un navigateur et votre messagerie comme outils.",
      },
      books: {
        title: "Comptabilité et ERP",
        body: "Grand livre en partie double, factures clients et fournisseurs, achats, stock et caisse.",
      },
      customers: {
        title: "Clients",
        body: "CRM avec import CSV, newsletters en double opt-in, une boîte unique pour e-mail, SMS, Telegram et WhatsApp.",
      },
      payments: {
        title: "Paiements",
        body: "Paiement par Stripe et crypto pour des offres d'abonnement, avec webhooks et remboursements.",
      },
      build: {
        title: "Vos propres fonctions",
        body: "Un fichier de définition devient une page web, une commande CLI, un outil MCP et un outil IA.",
      },
    },
  },
  start: {
    eyebrow: "Pour les développeurs",
    title: "Vous préférez le terminal ?",
    intro:
      "Clonez, installez, lancez. Trois commandes, puis le navigateur prend le relais. Aucun fichier de config à modifier.",
    terminal: {
      eyebrow: "Dans le terminal",
      title: "Démarrer votre instance",
      copyAll: "Tout copier",
      copy: "Copier",
      copied: "Copié",
      rows: {
        clone: "Récupérer le code",
        install: "Ouvrez le dossier next-vibe dans le terminal, puis installez",
        dev: "Démarrer. La base et les données initiales se mettent en place seules.",
      },
      facts: {
        docker: "Pas de Docker",
        postgres: "Pas d'install Postgres",
        config: "Pas de .env à bricoler",
      },
    },
    prereqs: {
      summary: "Nouvelle machine ? Installez d'abord git et Bun",
      body: "Une fois par machine. Il vous faut git et Bun 1.4. Choisissez votre système.",
      newTerminal:
        "Ouvrez ensuite un nouveau terminal pour que git et bun soient dans votre PATH.",
    },
    browser: {
      eyebrow: "Dans le navigateur",
      title: "L'assistant de configuration fait le reste",
      recommended: "Recommandé",
      steps: {
        open: {
          title: "Ouvrez {{url}}",
          body: "Une instance neuve ouvre l'assistant de configuration toute seule. Cliquez sur « Lancer la configuration ».",
        },
        admin: {
          title: "Créez votre accès admin",
          body: "Votre e-mail, votre mot de passe. Il remplace l'accès par défaut. Les clés de sécurité sont déjà générées.",
        },
        ai: {
          title: "Utilisez votre compte IA",
          body: "Pour un abonnement via la CLI, connectez-vous sur la machine et passez cette étape. Pour le catalogue {{appName}}, connectez-vous ici avec votre compte.",
        },
        extras: {
          title: "Les extras, quand vous en avez besoin",
          body: "E-mail, paiements Stripe, stockage S3. Tout est optionnel. Passez et revenez plus tard.",
        },
      },
      done: "Terminez la configuration. Discutez.",
    },
  },
  ai: {
    eyebrow: "Connecter l'IA",
    title: "Reliez d’autres fournisseurs d’IA",
    intro:
      "Reliez votre compte {{appName}} pour accéder au catalogue et à ses modèles non censurés, ou utilisez votre propre clé API.",
    account: {
      badge: "Recommandé",
      title: "Votre compte {{appName}}",
      body: "Connectez-vous une fois dans l'assistant. Chaque conversation tourne sur votre instance, chaque appel de modèle tourne sur {{appName}} et puise dans vos crédits.",
      points: {
        models: {
          title: "{{modelCount}} modèles",
          body: "Grand public, ouverts et non censurés. Le même catalogue que sur {{appName}}.",
        },
        local: {
          title: "L'historique reste chez vous",
          body: "Les fils sont stockés dans votre base. Seuls les appels aux modèles passent par {{appName}}. La synchro reste coupée tant que vous ne l'activez pas.",
        },
        sync: {
          title: "Votre config vous suit",
          body: "Mémoires, documents, skills et favoris se synchronisent par défaut. Un interrupteur pour chacun.",
        },
        paid: {
          title: "Tout achat débloque l'accès",
          body: "Un abonnement ou n'importe quel pack de crédits. Jusqu'à trois instances par compte.",
        },
      },
      cta: "Créer votre compte {{appName}}",
      pricing: "Voir les offres",
    },
    keys: {
      title: "Vos propres clés de fournisseur",
      body: "Sans compte {{appName}}. Collez une clé à la même étape et payez le fournisseur directement.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Obtenir une clé OpenRouter",
    },
  },
  own: {
    eyebrow: "Votre serveur, vos règles",
    title: "Votre stack. Votre filtre.",
    subtitle:
      "Votre Postgres, vos fichiers, vos logs. Vous choisissez les modèles et le niveau de filtrage entre vous et eux.",
    cards: {
      api: {
        title: "Votre API, en prime",
        body: "Chaque module est une commande CLI et un outil MCP sur votre instance. Scriptez-le ou branchez-y votre agent.",
      },
      filter: {
        title: "Votre niveau de filtrage",
        body: "Modèles grand public, ouverts ou non censurés. Vous décidez par skill et par fil. Aucune équipe de modération dans la boucle.",
      },
      code: {
        title: "Code ouvert, aucun verrou",
        body: "Le même code que {{appName}}, public sur GitHub. Lisez-le, modifiez-le, forkez-le.",
      },
    },
  },
  server: {
    eyebrow: "Mise en production",
    title: "Passez-le sur un serveur.",
    intro:
      "Même clonage, même installation. Puis un build de production à la place du serveur de dev.",
    terminalTitle: "Sur votre serveur",
    rows: {
      start: "Premier démarrage : build de production",
      update: "Après une mise à jour du code : redéploiement sans coupure",
    },
    points: {
      proxy: "Pointez Caddy ou nginx sur le port 3000 pour le HTTPS.",
      env: "Le même assistant à la première visite. Vous préférez les variables d'environnement ? Définissez-les dans votre déploiement et redémarrez.",
      connect:
        "Votre compte {{appName}} se connecte depuis le serveur exactement comme sur votre portable.",
      db: "Postgres embarqué (PGlite) par défaut. En production, pointez DATABASE_URL vers votre propre Postgres.",
    },
  },
  developers: {
    title: "Envie de construire dessus ?",
    body: "Chaque module, c'est du TypeScript normal dans le dépôt. Forkez-le, étendez-le ou écrivez le vôtre.",
    cta: "Voir comment marche next-vibe",
  },
  help: {
    title: "Bloqué, ou installation pour une équipe ?",
    description:
      "Aide à l'installation, déploiements d'équipe, intégrations sur mesure. Un humain lit chaque message.",
  },
};
