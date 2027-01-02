// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/fr";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Choisir un endpoint...",
    searchEndpoints: "Rechercher des endpoints...",
    value: "{{value}}",
    selectEndpointHint:
      "Choisissez un endpoint pour configurer ses paramètres.",
    resolvingEndpoint: "Résolution de l'endpoint...",
    preCallsDescription:
      "Appels d'outils exécutés avant le prompt. Leurs résultats sont injectés comme contexte.",
    addPreCall: "Ajouter un pré-appel",
    preCalls: "Pré-appels",
    instructions: "Instructions",
    instructionsTooltip: "Remplacer les instructions système",
    preCallsTooltip: "Appels d'outils exécutés en amont",
    more: "Plus",
    moreTooltip: "Options avancées",
    ownPlan: "Mon abonnement",
    ownPlanTooltip:
      "Lancer sur ton propre abonnement Claude, ChatGPT ou Gemini",
    emptyState: {
      title: "Choisissez une compétence ou un favori pour commencer",
      description:
        "Utilisez le sélecteur ci-dessous pour choisir une compétence ou charger un favori enregistré. Le modèle est résolu automatiquement.",
    },
    noResponse: "Aucune réponse",
    steps: "Étapes : {{steps}}",
    notSaved: "Non enregistré : {{path}}. {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "skill ",
      promptHint:
        "entrée : envoyer  ·  échap : quitter  ·  tab : changer de champ",
      promptPlaceholder: "Saisissez votre prompt...",
      skillLabel: "skill : {{skill}}",
    },
  },
  answered: "Réponse donnée",
  noFinalAnswer: "Pas de réponse finale",
  stoppedByProvider: "Arrêtée par le fournisseur",
  idle: "Inactif",
  running: "En cours",
  completed: "Terminé",
  interrupted: "Interrompu",
  failed: "Échec",
  start: "Démarrage",
  message: "Message",
  tool: "Activité de l’outil",
  category: "Agent",
  tags: {
    tasks: "Tâches",
  },
  agent: {
    name: {
      label: "Nom de l'agent",
      description:
        "Nom persistant facultatif (1 à 40 lettres, chiffres, tirets ou traits de soulignement). Réutiliser le nom reprend la conversation.",
    },
    title: "Titre",
    status: "État",
    cwd: "Dossier de travail",
    threadId: "ID de conversation",
    model: "Modèle",
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Vérifiez le nom, la tâche et les options.",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Connectez-vous pour travailler avec vos agents.",
      },
      internal: {
        title: "Échec de l'exécution",
        description:
          "L’agent n’a pas pu démarrer ou s’est arrêté de façon inattendue.",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Ces agents appartiennent à quelqu’un d’autre.",
      },
      notFound: {
        title: "Introuvable",
        description:
          "Agent, fichier de tâche ou dossier de travail introuvable.",
      },
      network: {
        title: "Erreur réseau",
        description:
          "Le modèle ou son fournisseur est injoignable pour le moment.",
      },
      unknown: {
        title: "Erreur inconnue",
        description:
          "Une erreur inattendue s'est produite pendant l'exécution.",
      },
      unsaved: {
        title: "Modifications non enregistrées",
        description: "Conflit avec des modifications non enregistrées.",
      },
      conflict: {
        title: "Conflit",
        description:
          "L’agent est encore en cours ou n’a pas confirmé la dernière demande.",
      },
      confined:
        "Cette exécution travaille dans {{folder}}. L’agent qu’elle lance reçoit le même dossier et le même accès, ou moins. N’indiquez que des chemins à l’intérieur, sans sandbox plus large ni terminal.",
      busy: "{{name}} est encore en cours. Écrivez-lui avec agent-say, arrêtez-le ou prenez un autre nom.",
      missing:
        "Aucun agent ne s’appelle {{name}} sur cette instance. Un nom ne vaut que sur l’instance qui a lancé l’agent.",
      missingSimilar:
        "Aucun agent ne s’appelle {{name}} sur cette instance. Noms proches ici : {{names}}.",
      outOfPublicReach:
        "{{name}} n'est pas un agent lancé par ce chat. D'autres personnes peuvent lire ses réponses, il n'atteint donc que ses propres agents.",
      outOfReach:
        "{{name}} n'est pas un agent lancé par cette exécution. Une exécution qui travaille dans {{folder}} n'atteint que ses propres agents, et seulement ceux qui ont le même dossier et le même accès, ou moins.",
      stopPending:
        "{{name}} n’a pas encore confirmé l’arrêt. Arrêtez-le à nouveau.",
      message:
        "Écrivez un message ou indiquez un fichier, pas les deux. Un message compte au plus 16 384 caractères.",
    },
  },
  say: {
    title: "Écrire à un agent en cours",
    titleShort: "Écrire à l’agent",
    description:
      "Écrivez à l’un de vos agents, par son nom ou l’identifiant de sa conversation. S’il est en cours, il lit le message après l’outil qu’il utilise et en tient compte aussitôt. Sinon, le message est enregistré et il le lira quand vous le relancerez avec ai-run.",
    notRunning:
      "{{name}} n’est pas en cours. Votre message est enregistré dans sa conversation. Lancez-le avec ai-run pour qu’il le lise et y réponde.",
    success: {
      title: "Message transmis",
      description: "L'agent en cours a reçu le message.",
    },
    fields: {
      message: {
        label: "Message",
        description: "Instruction à injecter dans le tour actif.",
      },
      messageFile: {
        label: "Fichier du message",
        description:
          "Chemin d'un fichier contenant le message, relatif au dossier courant.",
      },
      queued: {
        label: "En attente de la prochaine étape ou du prochain lancement",
      },
      hint: {
        label: "Remarque",
      },
      delivered: {
        label: "Transmis",
      },
    },
  },
  stop: {
    title: "Arrêter un agent",
    titleShort: "Arrêter l’agent",
    description:
      "Arrêtez le tour d'un agent en cours et toutes les commandes qu'il exécute. Relancez-le sous le même nom pour reprendre.",
    success: {
      title: "Agent arrêté",
      description: "Le tour et ses commandes sont terminés.",
    },
    fields: {
      interrupted: {
        label: "Arrêté",
      },
      noInterrupt: {
        label: "Aucun tour en cours",
      },
    },
  },
  list: {
    title: "Agents IA",
    titleShort: "Agents IA",
    description:
      "Affichez les agents actifs et enregistrés. Avec --name=<name> --lines=0, récupérez la dernière réponse finale sans le journal.",
    success: {
      title: "Agents listés",
      description: "Agents en cours et enregistrés chargés.",
    },
    fields: {
      agents: {
        label: "Agents",
      },
      noAgents: {
        label: "Aucun agent nommé pour l’instant.",
      },
      lines: {
        label: "Lignes de trace",
        description:
          "Indiquez 0 avec le nom de l’agent pour obtenir sa dernière réponse finale sans le journal.",
      },
      tail: {
        label: "Dernières traces",
      },
      emptyTail: {
        label: "La trace est vide.",
      },
      lastMessage: {
        label: "Dernière réponse",
      },
      lastError: {
        label: "Dernière erreur",
      },
      startedAt: {
        label: "Début",
      },
      finishedAt: {
        label: "Fin",
      },
    },
  },
  follow: {
    title: "Suivre les agents",
    description:
      "Le terminal diffuse les événements au format JSON, ligne par ligne. Reprenez la lecture depuis un curseur sur n’importe quelle interface.",
    since: "Après le curseur",
    sinceDescription:
      "Utilisez le dernier curseur renvoyé pour reprendre la lecture. Indiquez 0 pour repartir du début.",
    before: "Avant le curseur",
    beforeDescription:
      "Lit les événements qui précèdent ce curseur. Indiquez « end » pour les plus récents.",
    earlierCursor: "Curseur des événements précédents",
    showEarlier: "Afficher les précédents",
    noEvents: "Aucun événement pour l’instant.",
    poll: "Consulter une page",
    pollDescription:
      "Renvoie une page et le curseur suivant, puis termine la commande.",
    events: "Événements",
    cursor: "Curseur",
    nextCursor: "Curseur suivant",
    more: "D’autres événements sont disponibles",
    at: "Heure",
    type: "Événement",
    text: "Message ou activité de l’outil",
    readFailed: "Impossible de lire les discussions des agents.",
  },
  models: { names: modelTranslations.names },
};
