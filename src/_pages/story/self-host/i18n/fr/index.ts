import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Hébergez votre chat IA avec ChatGPT, Claude et Gemini",
    description:
      "Utilisez votre compte ChatGPT, Claude ou Google dans votre propre chat IA, avec sous-agents et tâches planifiées. Modèles non censurés via {{appName}}.",
    category: "Auto-hébergement",
    imageAlt: "Auto-héberger {{appName}} sur votre machine",
    keywords:
      "auto-hébergement, self-host, chat IA auto-hébergé, next-vibe, {{appName}}, open source, IA privée, IA locale, IA non censurée, comptabilité auto-hébergée, ERP open source, CRM auto-hébergé",
  },
  hero: {
    badge: "Gratuit et open source",
    title: "Votre propre chat IA.",
    titleHighlight: "Avec l'abonnement IA que vous payez déjà.",
    subtitle:
      "Chats, agents et tâches planifiées tournent sur votre abonnement ChatGPT, Claude ou Google, sans frais par jeton, sur votre portable ou votre serveur. Modèles non censurés dès {{subPrice}} par mois.",
    ctaStart: "Télécharger l'installateur",
    ctaGithub: "Voir sur GitHub",
    copyLink: "Copier le lien pour votre ordinateur",
    copied: "Copié. Ouvrez-le sur votre ordinateur.",
    ctaMeta: "Windows, macOS et Linux. Prêt en 5 à 15 minutes, environ 5 Go.",
    facts: {
      free: "Installation gratuite",
      noKey: "Aucune clé API requise",
      uncensored: "Modèles non censurés en une connexion",
      data: "Vos chats restent dans votre base de données",
    },
    receipt: {
      caption:
        "La ligne grise est un reçu que vous seul voyez : 0 USD payé avec votre abonnement ChatGPT, {{value}} au tarif API.",
      question:
        "Mon conteneur Postgres redémarre toutes les nuits à 3 h et le log indique out of memory. La machine a 4 Go. Je commence par où ?",
      answer:
        "Un plantage à 3 h, c'est le signe d'une tâche planifiée, pas du trafic normal. Vérifiez dans cet ordre :\n\n1. **Ce qui tourne à 3 h.** `crontab -l` et `systemctl list-timers`. Les sauvegardes et les `VACUUM` sont les suspects habituels.\n2. **Les réglages mémoire de Postgres.** Avec 4 Go, gardez `shared_buffers` autour de 1 Go et `maintenance_work_mem` à 256 Mo maximum.\n3. **La limite du conteneur.** Sans `mem_limit`, c'est le noyau qui choisit sa victime. Fixez-en une pour que ce soit la tâche qui échoue, pas la base.\n\nEnvoyez-moi la crontab et je trouve la tâche.",
    },
  },
  proof: {
    since: "Open source depuis {{sinceYear}} (next-vibe)",
    same: "Le code qui fait tourner {{appName}}",
    license: "MIT + GPL-3.0 (cœur du framework)",
  },
  power: {
    ctaNote: "Installez d'abord, choisissez votre IA dans l'assistant",
    eyebrow: "Choisissez votre IA",
    title: "Gardez votre abonnement. Ajoutez ce qui lui manque.",
    intro:
      "Chaque option fonctionne seule. Combinez-les sur une même instance et choisissez le modèle dans chaque conversation.",
    plans: {
      title: "ChatGPT, Claude ou Google",
      body: "L'application lance sur votre machine la CLI du fournisseur. Vous vous connectez une fois, la CLI apporte les modèles.",
      cli: "via {{cli}}",
      modelCount: "{{count}} modèles",
      signIn: "Connexion sur la machine",
      rows: {
        chatgpt: { account: "Abonnement ChatGPT", cli: "Codex CLI" },
        claude: { account: "Abonnement Claude", cli: "Claude Code" },
        google: {
          account: "Compte Google",
          cli: "Antigravity",
          note: "Antigravity fait aussi tourner les modèles Claude sur votre quota Google.",
        },
      },
      cost: "Aucun frais par jeton sur ces exécutions. Le quota de votre abonnement s'applique.",
      admin:
        "Seul votre compte admin utilise ces abonnements. Les conditions du fournisseur s'appliquent.",
    },
    account: {
      badge: "Non censuré",
      title: "Un compte {{appName}}",
      body: "Une connexion dans l'assistant, et votre instance reçoit tout le catalogue, modèles non censurés compris. Chaque appel de modèle est décompté de vos crédits.",
      points: {
        models:
          "Modèles grand public, ouverts et non censurés dans un seul catalogue",
        local:
          "Vos conversations restent dans votre base. Leur synchro est désactivée par défaut.",
        sync: "Mémoires, documents, skills et favoris se synchronisent. Un interrupteur pour chacun.",
        paid: "Activé par n'importe quel abonnement {{appName}} ou pack de crédits. Jusqu'à {{maxConnections}} instances par compte.",
      },
      cta: "Modèles non censurés dès {{subPrice}}",
    },
    keys: {
      title: "Vos propres clés API",
      body: "Pas de compte chez nous. Collez une clé dans l'assistant et payez le fournisseur directement.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
    },
  },
  control: {
    eyebrow: "Gardez la main",
    title: "Fixez vos limites une fois. Voyez le coût de chaque réponse.",
    intro:
      "Quand des agents travaillent la nuit, le quota hebdomadaire fond vite. Quatre réglages le gardent sous contrôle.",
    cards: {
      receipt: {
        title: "Chaque réponse affiche son coût",
        body: "Sous chaque réponse : quel abonnement ou quelle clé a payé, le coût réel et le prix catalogue. Et la part de votre quota hebdomadaire, quand la CLI la remonte.",
      },
      pace: {
        title: "Les tâches de nuit ne vident pas votre semaine",
        body: "Donnez aux tâches de fond une part quotidienne de chaque abonnement. Ce qu'elles n'utilisent pas reste disponible jusqu'à la remise à zéro.",
      },
      reserve: {
        title: "Vos propres chats ont toujours de la place",
        body: "Gardez une part de chaque abonnement pour vous. Les tâches de fond s'arrêtent avant d'y toucher.",
      },
      override: {
        title: "Besoin de plus aujourd'hui ? Levez la limite.",
        body: "Mettez un abonnement en pause, augmentez la part du jour jusqu'à minuit ou laissez les tâches finir le reste avant la remise à zéro.",
      },
    },
    data: {
      title: "Ce qui quitte votre machine",
      local: {
        label: "Reste chez vous",
        points: {
          chats: "Chats, mémoires et fichiers envoyés",
          books: "Comptabilité, clients et factures",
          logs: "Logs, tâches et réglages",
        },
      },
      remote: {
        label: "Sort",
        points: {
          calls:
            "Le prompt de chaque appel de modèle, vers le fournisseur choisi",
          sync: "Les éléments synchronisés, si vous reliez un compte {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Ce que vous installez",
    title: "Chat, agent et gestion de l'entreprise en une seule installation.",
    intro:
      "Un code, une base de données, un accès admin. Tout ce qui suit est inclus dans le téléchargement.",
    link: "Voir toute la suite de gestion",
    chat: {
      title: "Chat IA",
      stat: "modèles avec un compte {{appName}}",
      body: "Grand public, ouverts et non censurés. Changez de modèle à chaque chat, la conversation reste.",
      rows: {
        memory: {
          label: "Mémoire",
          text: "Retient ce que vous lui dites, d'un chat à l'autre",
        },
        search: {
          label: "Recherche web",
          text: "Répond avec des sources à jour",
        },
        media: {
          label: "Médias",
          text: "Images, vidéo et musique dans le même chat",
        },
      },
    },
    agent: {
      title: "Thea, l'agent intégré",
      body: "Donnez à Thea une tâche et un horaire. Thea travaille avec SSH, un navigateur et vos e-mails, puis rend compte dans le chat.",
      jobs: {
        inbox: {
          when: "Chaque jour 07:00",
          task: "Trier la boîte mail, préparer les réponses",
        },
        server: {
          when: "Chaque nuit 03:30",
          task: "Vérifier le disque et les sauvegardes via SSH",
        },
        prices: {
          when: "Lun 09:00",
          task: "Comparer les prix des concurrents dans le navigateur",
        },
      },
      note: "Ce sont des exemples. Vous décrivez la tâche avec vos mots et choisissez l'heure.",
    },
    cards: {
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
        body: "Paiement par Stripe et crypto pour ce que vous vendez, avec webhooks et remboursements.",
      },
      build: {
        title: "Vos propres fonctions",
        body: "Un fichier de définition devient une page web, une commande CLI, un outil MCP et un outil IA.",
      },
    },
  },
  downloadMobile:
    "L'installateur est une application de bureau. Ouvrez cette page sur votre ordinateur pour l'installer.",
  start: {
    eyebrow: "Pour les développeurs",
    title: "Trois commandes, puis le navigateur.",
    intro:
      "Clonez, installez, lancez. L'assistant de configuration s'ouvre tout seul. Aucun fichier de config à modifier. Sur un serveur, remplacez la dernière commande par un build de production.",
    local: "Sur votre portable",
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
          title: "Branchez votre IA",
          body: "Vous passez par un abonnement en CLI ? Connectez-vous sur la machine et sautez cette étape. Pour les modèles non censurés, connectez-vous ici avec votre compte {{appName}}.",
        },
        extras: {
          title: "Les extras, quand vous en avez besoin",
          body: "E-mail, paiements Stripe, stockage S3. Tout est optionnel. Passez et revenez plus tard.",
        },
      },
      done: "Terminez la configuration. Discutez.",
    },
  },
  server: {
    title: "Passez-le sur un serveur",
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
  faq: {
    eyebrow: "Questions",
    title: "Avant d'installer",
    items: {
      free: {
        q: "C'est vraiment gratuit ?",
        a: "Oui. Le code est public sur GitHub : MIT, avec GPL-3.0 pour le cœur du framework. Vous ne payez que l'IA que vous utilisez : votre forfait ChatGPT, Claude ou Google, vos propres clés API ou des crédits {{appName}}.",
      },
      tokens: {
        q: "Je repaie les jetons alors que j'ai déjà un abonnement ChatGPT ou Claude ?",
        a: "Non. Une exécution sur abonnement consomme le quota de votre offre et enregistre 0 USD de coût réel. Le reçu sous la réponse indique la part du quota hebdomadaire utilisée, quand la CLI la communique.",
      },
      team: {
        q: "Les autres utilisateurs de mon instance peuvent-ils profiter de mon abonnement ?",
        a: "Pas dans le chat. Les modèles sur abonnement exigent un accès administrateur. Les autres utilisateurs discutent avec les modèles {{appName}} ou vos clés API, et paient en crédits sur votre instance.",
      },
      uncensored: {
        q: "Comment accéder aux modèles non censurés ?",
        a: "Reliez un compte {{appName}} dans l'assistant de configuration. N'importe quel abonnement {{appName}} ou pack de crédits active sur votre instance tout le catalogue de {{modelCount}} modèles.",
      },
      requirements: {
        q: "De quoi a-t-il besoin pour tourner ?",
        a: "Windows 10 ou 11, macOS ou Linux, avec environ 5 Go d'espace disque. L'installateur récupère git, Bun et l'application. Postgres est intégré.",
      },
    },
  },
  final: {
    title: "Votre propre chat IA n'est plus qu'à un téléchargement.",
    subtitle:
      "Téléchargez, connectez votre IA dans l'assistant, posez votre première question. Vos chats restent dans votre propre base.",
  },
  help: {
    title: "Bloqué, ou installation pour une équipe ?",
    description:
      "Aide à l'installation, déploiements d'équipe, intégrations sur mesure. Un humain lit chaque message.",
    cta: "Écrivez-nous",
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
        a: "Oui. Installez Codex CLI sur la machine qui exécute l’application. Lancez `codex login`, connectez-vous à ChatGPT et choisissez {{models}} dans une conversation privée en tant qu’administrateur.",
      },
      claude: {
        q: "Comment utiliser mon abonnement Claude ?",
        a: "Installez Claude Code sur la machine et connectez-vous. L’assistant vérifie que Claude Code est installé. Une fois la configuration terminée, choisissez {{models}} dans le sélecteur.",
      },
      google: {
        q: "Comment utiliser mon compte Google avec Antigravity ?",
        a: "Installez la CLI Antigravity sur la machine et lancez `agy acp --login`. Connectez-vous à Google, puis choisissez {{models}} dans le sélecteur.",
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
};
