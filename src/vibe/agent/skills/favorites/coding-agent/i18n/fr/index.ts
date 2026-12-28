import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    setup: "Configuration",
  },
  get: {
    title: "Ton agent de code",
    description:
      "Configure un agent de code qui tourne sur ton propre abonnement Claude, ChatGPT ou Gemini.",
    intro:
      "Sers-toi de l'abonnement que tu paies déjà. L'agent travaille dans le dossier de ton projet et ses réponses ne coûtent aucun crédit.",
  },
  post: {
    title: "Enregistrer l'agent de code",
    description:
      "Enregistre un agent sur ton propre abonnement comme favori Vibe Coder.",
    saved: "Agent enregistré",
  },
  fields: {
    provider: {
      label: "Ton abonnement",
      description: "L'abonnement sur lequel tourne l'agent.",
    },
    cwd: {
      label: "Dossier du projet",
      description:
        "Chemin complet du dossier où l'agent travaille sur cet ordinateur.",
    },
    sandbox: {
      label: "Que peut-il faire ?",
      description: "Ce que l'agent peut modifier sur cet ordinateur.",
    },
    effort: {
      label: "Effort de réflexion",
      description:
        "Plus il est élevé, plus l'agent réfléchit et plus ton abonnement s'épuise vite. La valeur par défaut convient à la plupart des tâches.",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro ou Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus ou Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro ou Ultra",
    },
  },
  access: {
    "read-only": {
      label: "Lecture seule",
      description: "Il lit tes fichiers et répond. Il ne modifie rien.",
    },
    "workspace-write": {
      label: "Modifier ce projet",
      description: "Il modifie uniquement les fichiers du dossier du projet.",
    },
    "danger-full-access": {
      label: "Accès complet",
      description:
        "Il peut modifier tous les fichiers et lancer toutes les commandes sur cet ordinateur.",
    },
  },
  effort: {
    auto: "Par défaut",
    low: "Faible",
    medium: "Moyen",
    high: "Élevé",
    xhigh: "Très élevé",
    max: "Maximal",
    ultra: "Ultra",
  },
  state: {
    signedInAs: "Connecté : {{email}}",
    signedIn: "Connecté",
    signedOut: "Non connecté",
    notInstalled: "Non installé",
  },
  setup: {
    installHint:
      "{{name}} n'est pas encore sur cet ordinateur. Installe-le, puis rouvre cette page.",
    install: "Installer {{name}}",
    signIn: "Se connecter",
    signInHint:
      "Connecte-toi avec ton compte {{plan}}. Ça prend environ une minute.",
    save: "Enregistrer et utiliser",
    saving: "Enregistrement…",
    ready: "{{name}} est prêt et sélectionné pour ton prochain chat.",
    startChat: "Démarrer un chat",
    edit: "Modifier les réglages",
  },
  errors: {
    validation: {
      title: "Requête invalide",
      description: "Vérifie le dossier et le niveau d'accès.",
    },
    network: {
      title: "Erreur de connexion",
      description: "Rien n'a été enregistré. Vérifie ta connexion et réessaie.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connecte-toi pour configurer un agent.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Seuls les administrateurs peuvent configurer un agent.",
    },
    notFound: {
      title: "Agent introuvable",
      description: "Cet agent n'existe plus. Configure-le à nouveau.",
    },
    server: {
      title: "Un problème est survenu",
      description: "Rien n'a été enregistré. Réessaie.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Rien n'a été enregistré. Réessaie.",
    },
    unsaved: {
      title: "Modifications non enregistrées",
      description: "Tes modifications ne sont pas encore enregistrées.",
    },
    conflict: {
      title: "Agent modifié",
      description: "L'agent a été modifié ailleurs. Recharge et réessaie.",
    },
    folderMissing:
      "Le dossier {{folder}} n'existe pas sur cet ordinateur. Vérifie le chemin.",
    access:
      "{{name}} ne peut pas être limité ainsi sur cet ordinateur. Choisis un autre niveau d'accès.",
  },
};
