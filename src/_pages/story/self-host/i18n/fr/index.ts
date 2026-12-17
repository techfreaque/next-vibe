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
    badge: "Open source depuis {{sinceYear}}",
    title: "Votre propre chat IA.",
    titleHighlight: "Avec l'abonnement IA que vous payez déjà.",
    subtitle:
      "Chats, agents et tâches planifiées tournent sur votre abonnement ChatGPT, Claude ou Google, sans frais par jeton. Les modèles non censurés sont à une connexion près.",
    ctaStart: "Télécharger",
    ctaGithub: "Voir sur GitHub",
    copyLink: "Copier le lien pour votre ordinateur",
    copied: "Copié. Ouvrez-le sur votre ordinateur.",
    ctaMeta:
      "Gratuit sur Windows, macOS et Linux. Prêt en 5 à 15 minutes, environ 5 Go.",
    noPlan:
      "Pas d'abonnement IA ? Prenez un compte {{appName}} avec des modèles non censurés, dès {{subPrice}} par mois",
    receipt: {
      caption:
        "Exemple de reçu visible par le propriétaire : {{cost}} de frais sur l’abonnement ChatGPT, {{value}} au tarif de l’API.",
      question:
        "Fais le tri dans ma boîte mail chaque matin à {{time}} {{timezone}}. Dis-moi à quels messages je dois répondre et prépare les réponses.",
      answer:
        "J’ai enregistré {{count}} réponses dans les brouillons de ta messagerie. Je vérifierai à nouveau ta boîte de réception demain à {{time}} {{timezone}}.",
      taskName: "Revue matinale de la boîte mail",
      taskPrompt:
        "Parcours les messages non lus reçus au cours des 24 dernières heures. Ouvre ceux qui demandent plus de contexte. Enregistre les réponses nécessaires dans les brouillons et indique combien tu en as enregistrées.",
      drafts: {
        dentist: {
          subject: "Rendez-vous chez le dentiste",
          snippet:
            "Nous devons déplacer votre rendez-vous. Mardi prochain vous conviendrait-il ?",
          reply:
            "Merci de m’avoir prévenu. Quels créneaux sont libres mardi prochain ?",
        },
        school: {
          subject: "Accompagnement de la sortie scolaire",
          snippet:
            "Pourriez-vous nous accompagner lors de la sortie ? Merci de nous répondre d’ici vendredi.",
          reply:
            "Merci de m’avoir proposé de participer. Sur quels horaires avez-vous besoin d’aide ?",
        },
      },
    },
  },
  proof: {
    same: "Le code qui fait tourner {{appName}}",
    license: "MIT + GPL-3.0 (cœur du framework)",
  },
  power: {
    eyebrow: "Choisissez votre IA",
    title: "Gardez votre abonnement. Ajoutez ce qui lui manque.",
    intro:
      "Chaque option fonctionne seule. Combinez-les sur une même instance et choisissez le modèle dans chaque conversation.",
    shot: {
      alt: "L'assistant de configuration {{appName}}, étape 3 : connecter un fournisseur d'IA",
      caption:
        "Assistant de configuration, étape 3 sur 3. Il a trouvé Claude Code sur cette machine : pas besoin de clé API.",
    },
    plans: {
      title: "ChatGPT, Claude ou Google",
      body: "L'application lance sur votre machine la CLI du fournisseur. Vous vous connectez une fois, la CLI apporte les modèles.",
      cli: "via {{cli}}",
      rows: {
        chatgpt: { account: "Abonnement ChatGPT", cli: "Codex CLI" },
        claude: { account: "Abonnement Claude", cli: "Claude Code" },
        google: {
          account: "Compte Google",
          cli: "Antigravity",
        },
      },
      cost: "Aucun frais par jeton sur ces exécutions. Le quota de votre abonnement s'applique.",
      admin:
        "L'app passe par la CLI officielle du fournisseur, connectée à votre compte. Seul votre compte admin peut l'utiliser.",
    },
    account: {
      badge: "Non censuré",
      title: "Un compte {{appName}}",
      body: "Une connexion dans l'assistant, et votre instance reçoit tout le catalogue, modèles non censurés compris. Chaque appel de modèle est décompté de vos crédits.",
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
        body: "Sous chaque réponse : quel abonnement ou quelle clé a payé, le coût réel et le prix catalogue.",
      },
      pace: {
        title: "Les tâches de nuit ne vident pas votre semaine",
        body: "Les tâches de fond reçoivent une part quotidienne de chaque abonnement. Ce qu'elles laissent aujourd'hui reste pour plus tard.",
      },
      reserve: {
        title: "Vos propres chats ont toujours de la place",
        body: "Gardez une part de chaque abonnement pour vous. Les tâches de fond s'arrêtent avant d'y toucher.",
      },
      override: {
        title: "Besoin de plus aujourd'hui ? Levez la limite.",
        body: "Mettez un abonnement en pause, augmentez sa part du jour jusqu'à minuit ou libérez le reste avant la remise à zéro.",
      },
    },
    data: {
      title: "Vos données résident sur votre instance.",
      body: "Votre instance garde ses données dans sa propre base, sur votre disque ou votre serveur.",
      local: {
        label: "Reste chez vous",
        points: {
          chats: "Chats, mémoires et fichiers envoyés",
          books: "Comptabilité, clients et factures",
          logs: "Logs, tâches et réglages",
        },
      },
      remote: {
        label: "Quitte votre machine",
        points: {
          calls:
            "Instructions et pièces jointes envoyées au fournisseur de modèle de votre choix",
          sync: "Données que vous choisissez de synchroniser avec une autre instance {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Ce que vous installez",
    title: "Chat, agent et gestion de l'entreprise en une seule installation.",
    intro:
      "Un code, une base de données, un accès admin. Tout ce qui suit est inclus dans le téléchargement.",
    link: "Voir la suite de gestion",
    modules: { title: "Également inclus" },
    chat: {
      title: "Chat IA",
      stat: "modèles avec un compte {{appName}}",
      body: "Grand public, ouverts et non censurés. Changez de modèle à chaque chat, la conversation reste.",
      rows: {
        memory: {
          label: "Mémoire et fichiers",
          text: "Se souvient des échanges précédents et peut lire, créer et modifier vos fichiers.",
        },
        browserDesktop: {
          label: "Navigateur et bureau",
          text: "Effectue des recherches sur le Web, pilote son propre navigateur et contrôle votre bureau sous Windows ou Linux avec KDE Wayland.",
        },
        media: {
          label: "Médias",
          text: "Images, vidéo et musique dans le même chat",
        },
      },
    },
    agent: {
      title: "Thea, l'agent intégré",
      body: "Décrivez les tâches à planifier avec vos propres mots. Thea peut utiliser votre messagerie, intervenir via SSH et lancer des agents qui modifient le code et exécutent les tests.",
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
      note: "La tâche peut s’exécuter ici ou sur une autre instance que vous avez connectée. Thea vous donne le résultat dans le chat.",
    },
    cards: {
      books: {
        title: "Comptabilité et ERP",
        body: "Grand livre, factures clients et fournisseurs, stock et caisse.",
      },
      customers: {
        title: "Clients",
        body: "CRM, newsletters, une boîte unique pour e-mail, SMS et WhatsApp.",
      },
      payments: {
        title: "Paiements",
        body: "Paiement par Stripe et crypto, remboursements compris.",
      },
      build: {
        title: "Vos propres fonctions",
        body: "Un seul fichier devient une page, une commande CLI et un outil IA.",
      },
    },
  },
  downloadMobile:
    "L'installateur est une application de bureau. Ouvrez cette page sur votre ordinateur pour l'installer.",
  start: {
    eyebrow: "Pour les développeurs",
    title: "Trois commandes, puis le navigateur.",
    intro:
      "Clonez, installez, lancez. L'assistant de configuration s'ouvre tout seul sur {{url}}. Aucun fichier de configuration à modifier.",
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
  },
  server: {
    title: "Sur un serveur",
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
      tokens: {
        q: "Je repaie les jetons alors que j'ai déjà un abonnement ChatGPT ou Claude ?",
        a: "Non. Une exécution sur abonnement consomme le quota de votre offre et enregistre 0 USD de coût réel. Le reçu sous la réponse indique la part du quota hebdomadaire utilisée, quand la CLI la communique.",
      },
      terms: {
        q: "Ai-je le droit d'utiliser mon abonnement ChatGPT ou Claude de cette façon ?",
        a: "L'application lance la CLI du fournisseur (Codex, Claude Code ou Antigravity), connectée à votre compte, comme vous le feriez dans un terminal. Les conditions du fournisseur s'appliquent comme d'habitude. C'est pour cela que seul votre accès admin peut utiliser ces abonnements.",
      },
      gpu: {
        q: "Faut-il une carte graphique ?",
        a: "Non. Les modèles tournent sur les serveurs des fournisseurs : OpenAI, Anthropic, Google ou le catalogue {{appName}}. Un portable ordinaire suffit.",
      },
      updates: {
        q: "Comment recevoir les mises à jour ?",
        a: "Sur votre ordinateur, le lanceur a un bouton de mise à jour qui récupère le dernier code sur GitHub. Sur un serveur, lancez `git pull`, puis `vibe rebuild` pour une mise à jour sans interruption.",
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
    title: "Votre propre chat IA en 15 minutes.",
    subtitle:
      "Installez-le sur votre ordinateur, branchez votre IA dans l'assistant, posez votre première question.",
  },
  help: {
    title: "Bloqué, ou installation pour une équipe ?",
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
