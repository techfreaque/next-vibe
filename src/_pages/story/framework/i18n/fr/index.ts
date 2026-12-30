import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Framework IA sans censure : API, MCP, self-host | next-vibe",
    description:
      "Stack IA sans censure auto-hébergeable : API compatible OpenAI et Anthropic, serveur MCP natif et un endpoint TypeScript servi sur web, CLI, mobile et IA.",
    category: "Développeurs",
    imageAlt:
      "unbottled.ai pour les développeurs : API, MCP et auto-hébergement",
    keywords:
      "API IA non censurée, API compatible OpenAI, API compatible Anthropic, API modèle ablitéré, API UncensoredLM, serveur MCP, IA auto-hébergée, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, open source depuis 2023",
    title: "Un seul definition.ts.",
    titleAccent: "Sur toutes les interfaces.",
    subtitle:
      "next-vibe est le framework TypeScript de {{appName}}. Partagez champs, validation et droits entre web, CLI, MCP et IA. Gardez la logique dans un gestionnaire.",
    stats: {
      endpoints: "endpoints typés dans tout le dépôt",
      languages: "langues intégrées",
    },
    ctaSource: "Explorer le point d’accès",
    ctaGithub: "Cloner sur GitHub",
    ctaApi: "Utiliser l'API hébergée",
    meta: "MIT + GPL-3.0 pour le cœur du framework. TypeScript, Bun, Drizzle, Zod.",
    fanout: {
      gen: "l'enregistre sur {{count}} surfaces",
      native: "Écran Expo, bêta",
      more: "En plus :",
    },
  },
  modules: {
    eyebrow: "Construit avec next-vibe",
    title: "Des produits entiers, le même principe.",
    intro:
      "Comptabilité, facturation, CRM et messagerie suivent le même principe que le formulaire de contact ci-dessus. Chaque endpoint est une commande CLI, un outil MCP et un outil IA, sauf si sa définition le désactive. Ouvrez n'importe quel dossier : definition, repository, route.",
    source: "Parcourir les modules sur GitHub",
    items: {
      accounting: "Comptabilité en partie double",
      documents: "Factures, achats, devis",
      purchasing: "Achats",
      pos: "Caisse",
      inventory: "Stock",
      crm: "CRM et prospects",
      newsletter: "Newsletter",
      messaging: "Boîte de réception et messagerie",
    },
    total: "des {{total}} endpoints vivent dans ces {{count}} modules métier",
  },
  quickstart: {
    eyebrow: "API hébergée",
    title: "{{modelCount}} modèles de chat publics via l’API",
    intro:
      "Modèles grand public et non censurés derrière une seule API. Elle parle OpenAI Chat Completions et Responses, ainsi qu'Anthropic Messages. Votre code change à trois endroits : l'URL de base, la clé et l'id du modèle.",
    step1: {
      title: "Prenez un abonnement et créez une clé",
      description:
        "L'API est incluse dans chaque abonnement dès {{subPrice}} par mois. Ouvrez ensuite les clés d'API, nommez une clé et copiez-la. Elle ne s'affiche qu'une fois.",
      catalog:
        "Le sélecteur de l’application propose aussi des options hors de ce catalogue API.",
      ctaPlans: "Voir les abonnements",
      ctaKeys: "Ouvrir les clés d'API",
    },
    step2: {
      title: "Pointez votre client vers nous",
      description:
        "Les clients OpenAI prennent la première URL. Claude Code et les SDK Anthropic prennent la seconde.",
      baseUrl: "URL de base OpenAI",
      baseUrlNote:
        "N'importe quelle locale fonctionne dans le chemin. Elle change seulement la langue des messages d'erreur.",
      anthropicBaseUrl: "URL de base Anthropic",
      anthropicNote:
        "Pas de `/v1` à la fin : les clients Anthropic ajoutent eux-mêmes `/v1/messages`.",
    },
    step3: {
      title: "Envoyez une requête",
      description:
        "Insérez votre clé et lancez. `{{model}}` est un id de modèle. `GET /v1/models` liste tous les ids que votre clé peut appeler.",
    },
    agents: {
      title: "Les agents de code marchent tout de suite",
      link: "Configurer un agent de code",
    },
    reference: "Référence complète de l'API",
  },
  pricing: {
    title: "Combien ça coûte",
    unlockPlan:
      "Débloqué par n'importe quel abonnement, dès {{subPrice}} par mois",
    unlockGrant:
      "Ou avec des crédits que nous ajoutons à votre compte, par exemple en tant que testeur",
    never:
      "Pas l'offre gratuite. Sans abonnement ni crédits attribués, `/v1` répond 402 `paid_plan_required`.",
    bill: "Coût du fournisseur plus notre marge, facturé en crédits à chaque appel. `GET /v1/models` donne le prix de chaque modèle.",
    topup:
      "Besoin de plus ? Les abonnés rechargent avec des packs de crédits dès {{packPrice}}. Les crédits des packs n'expirent jamais.",
    facts: {
      credit: "1 crédit = {{creditValue}}",
      rate: "Aucune limite fixe (facturation à la requête)",
      keys: "Jusqu'à {{maxKeys}} clés par compte",
      preflight: "Crédits insuffisants : 402 avant toute exécution",
    },
  },
  uncensored: {
    title: "Deux façons d'être non censuré. Les deux sur l'API.",
    intro:
      "La plupart des IA non censurées sont des modèles grand public dont on a coupé les refus ou qu'on a entraînés à ne plus refuser. Nous les proposons, plus un modèle entraîné autrement dès le départ. Vous choisissez à chaque requête, via l'id du modèle.",
    abliterated: {
      label: "Ablitérés et fine-tunés",
      title: "Des modèles grand public qui n'esquivent plus",
      body: "Refus coupés dans les poids ou éliminés par entraînement. Mêmes connaissances, des réponses franches.",
    },
    worldview: {
      label: "Vraiment non censuré",
      title: "Un modèle avec sa propre vision du monde",
      body: "{{model}} est entraîné sur des livres et des documents bannis de l'internet grand public. Résultat : un modèle aux opinions politiques à contre-courant.",
    },
    more: "+{{count}} autres",
    consent:
      "Confirmez une fois sur la page des clés d'API que vous avez 18 ans ou plus. D'ici là, les modèles non censurés répondent 403 `uncensored_consent_required`, et rien n'est facturé.",
    allModels: "Tous les modèles non censurés",
    titleOne: "Des modèles non censurés avec la même clé.",
  },
  agentSubscriptions: {
    title: "Lancez vos agents sur abonnement",
    intro:
      "Sur votre instance, la boucle d’agents de next-vibe pilote Claude Code, Codex CLI et Gemini dans Antigravity. Les conversations et les sous-agents utilisent vos propres comptes.",
    cta: "Configurer votre abonnement sur votre instance",
  },
  mcp: {
    title: "Des points d’accès utilisables par votre agent de code",
    intro:
      "`bun i` écrit la config MCP pour Claude Code, Cursor, VS Code, OpenCode et Codex. Ouvrez le dépôt dans votre agent : les outils sont là.",
    points: {
      stdio: "MCP via stdio. Aucun serveur en plus, aucun port.",
      roles:
        "Mêmes rôles et même validation que l'interface web. Les modèles n'atteignent que ce que votre rôle autorise.",
      connect:
        "Connectez l'instance à votre compte {{appName}} et ses agents tournent sur nos modèles.",
      help: "Chaque commande se documente elle-même : `vibe <command> --help`.",
    },
    configNote:
      "L'entrée `atlas` que `bun i` écrit, raccourcie. Le vrai fichier contient aussi un serveur `hermes` et utilise le chemin de votre clone.",
  },
  selfHost: {
    eyebrow: "Chez vous",
    title: "Trois commandes. Pas de Docker.",
    intro:
      "Toute la plateforme derrière {{appName}}, sur votre machine. Clonez, installez, lancez. La configuration se termine dans le navigateur.",
    terminal: "Terminal",
    db: "Postgres embarqué (PGlite) par défaut. Quand il ne suffit plus, pointez `DATABASE_URL` vers votre propre Postgres.",
    guide: "Guide complet d'auto-hébergement",
  },
  framework: {
    eyebrow: "Comment ça marche",
    title: "Suivez un endpoint.",
    intro:
      "Le vrai formulaire de contact derrière {{appName}}, en version allégée. Trois fichiers, et il tourne sur toutes les surfaces.",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "Outil IA",
      cron: "Cron",
    },
    source: "Code source complet sur GitHub",
    moreSurfaces: {
      webApi: "API REST",
      websocket: "Événements WebSocket",
      adminPanel: "Panneau d'admin",
      vibeFrame: "Widget intégrable",
    },
    surfaces: {
      web: {
        title: "Interface web",
        body: "Le formulaire en bas de cette page. Champs, validation et message de succès viennent de la définition.",
      },
      cli: {
        title: "Commande CLI",
        body: "`vibe contact-form`, un flag par champ, aide intégrée.",
      },
      mcp: {
        title: "Outil MCP",
        body: "Les agents y accèdent via `vibe mcp`, par l'outil `execute-tool`. Schéma d'entrée tiré directement de Zod.",
      },
      ai: {
        title: "Outil IA",
        body: "Les modèles peuvent l'appeler. Avec `requiresConfirmation`, l'utilisateur valide d'abord.",
      },
      native: {
        title: "Écran natif",
        body: "L'app Expo affiche le même widget avec des champs natifs. Beta.",
      },
      cron: {
        title: "Tâche cron",
        body: "N'importe quel endpoint tourne selon un planning. Même handler, pas de second chemin de code.",
      },
    },
    maturity: {
      stable: {
        title: "En production",
        body: "{{appName}} utilise TanStack Start en développement local et Next.js en production. Le web, les commandes CLI, MCP, les outils IA, les tâches planifiées, le temps réel et les paiements partagent le même code.",
      },
      beta: {
        title: "Bêta",
        body: "Les écrans React Native, la synchronisation entre instances et les skills distantes sont en bêta.",
      },
      fork: {
        title: "Faites du code le vôtre",
        body: "Créez un fork de next-vibe et modifiez le code à votre guise. Le framework évolue par commits Git. Vous choisissez ceux à intégrer à votre fork.",
        link: "Mettre à jour votre fork",
      },
      title: "Ce qui est stable, ce qui ne l'est pas encore",
    },
    steps: {
      define: {
        title: "Définissez-le une fois",
        body: "Champs, schémas Zod, rôles, erreurs et exemples vivent dans `definition.ts`. Toutes les surfaces lisent ce fichier.",
      },
      implement: {
        title: "Écrivez la logique",
        body: "Du TypeScript ordinaire, en deux fichiers. Le repository porte la logique, `route.ts` la relie à la définition.",
        points: {
          types: "Les types d'entrée et de sortie viennent de la définition.",
          noThrow:
            "Pas de `throw` : chaque chemin renvoie `success()` ou `fail()`.",
          db: "Les requêtes passent par Drizzle, sur la table de `db.ts`.",
          route:
            "`route.ts` associe un handler à chaque méthode HTTP. Rien de plus.",
        },
      },
      call: {
        title: "Appelez-le de partout",
        body: "`vibe gen` l'enregistre. Même handler, même validation, mêmes rôles sur chaque surface.",
      },
      add: {
        title: "Ajoutez la vôtre",
        body: "Une fonctionnalité, c'est un dossier. Créez-en un, lancez `vibe gen`, et elle apparaît sur toutes les surfaces. Supprimez-le, elle disparaît de toutes d'un coup.",
      },
    },
    webLive: {
      open: "Ouvrir le formulaire de contact",
      widget:
        "Le même fichier widget.tsx affiche ce formulaire sur le web, dans l’application native et sur les interfaces CLI, MCP et IA.",
      badge: "En direct",
      body: "Rendu à partir de la définition. Envoyez-le, il arrive chez notre équipe.",
    },
  },
  faq: {
    title: "Questions fréquentes",
    free: {
      q: "Y a-t-il une offre API gratuite ?",
      a: "Non. L'API se débloque avec n'importe quel abonnement, dès {{subPrice}} par mois, ou avec des crédits attribués par notre équipe. Le quota de chat gratuit ne la débloque pas.",
    },
    sdks: {
      q: "Quels SDK et outils fonctionnent ?",
      a: "Les SDK officiels OpenAI et Anthropic, toute bibliothèque compatible OpenAI, et les agents de code comme Claude Code, Codex CLI, OpenCode, Aider, Cline et Continue. Changez l'URL de base et la clé.",
    },
    uncensored: {
      q: "Puis-je appeler des modèles non censurés via l'API ?",
      a: "Oui. Confirmez une fois sur la page des clés d'API que vous avez 18 ans ou plus, puis appelez-les comme n'importe quel autre modèle. Les modèles ablitérés et UncensoredLM utilisent les mêmes endpoints.",
    },
    media: {
      q: "Images, voix, vidéo et musique aussi ?",
      a: "Même clé. `/v1/images`, `/v1/audio`, `/v1/videos` et `/v1/music` suivent les formats OpenAI quand il en existe un. La référence de l'API couvre chaque endpoint.",
    },
    limits: {
      q: "Quelles sont les limites de débit ?",
      a: "Aucune limite de débit fixe. Chaque requête est facturée sur vos crédits. Des garde-fous sur les rafales et les flux simultanés bloquent les abus. Les 429 des fournisseurs sont transmis avec leur en-tête `Retry-After`. Vous prévoyez un très gros volume ? Utilisez le formulaire de contact ci-dessous.",
    },
    selfHost: {
      q: "L'auto-hébergement est-il gratuit ?",
      a: "Oui. Le code est open source : MIT, avec GPL-3.0 pour le cœur du framework. Apportez vos propres clés de fournisseur, ou connectez l'instance à votre compte {{appName}} et payez ce que vous consommez.",
    },
    eyebrow: "FAQ",
  },
  code: {
    copy: "Copier",
    copied: "Copié",
    wrap: "Retour à la ligne",
    anthropic: "Anthropic",
    show: "Voir le code : {{name}}",
  },
  finalCta: {
    title: "Commencez par un endpoint.",
    subtitle:
      "Clonez le dépôt, ajoutez un dossier, lancez `vibe gen`. Ou passez l'installation et appelez l'API hébergée avec une seule clé.",
  },
};
