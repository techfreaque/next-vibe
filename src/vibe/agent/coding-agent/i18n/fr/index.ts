import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "Inactif",
  running: "En cours",
  completed: "Terminé",
  interrupted: "Interrompu",
  failed: "Échec",
  "read-only": "Lecture seule",
  "workspace-write": "Écriture dans le projet",
  "danger-full-access": "Accès complet",
  start: "Démarrage",
  message: "Message",
  tool: "Activité de l’outil",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "Suivre les agents de code",
      description:
        "Le terminal diffuse les événements au format JSON, ligne par ligne. Reprenez la lecture depuis un curseur sur n’importe quelle interface.",
      all: "Tous les agents",
      since: "Après le curseur",
      sinceDescription:
        "Utilisez le dernier curseur renvoyé pour reprendre la lecture. Indiquez 0 pour repartir du début.",
      poll: "Consulter une page",
      pollDescription:
        "Renvoie une page et le curseur suivant, puis termine la commande.",
      events: "Événements",
      cursor: "Curseur",
      nextCursor: "Curseur suivant",
      more: "D’autres événements sont disponibles",
      turnId: "ID du tour",
      at: "Heure",
      type: "Événement",
      text: "Message ou activité de l’outil",
      invalidFilter: "Sélectionnez un agent ou tous les agents.",
      readFailed: "Impossible de lire le journal des agents de code.",
    },
    accounts: {
      title: "Comptes Claude",
      description:
        "Affiche les comptes Claude utilisables par les agents, leur quota et celui que prendra la prochaine exécution.",
      intro:
        "Chaque exécution prend le compte à consommer le plus vite pour atteindre 100 % avant sa remise à zéro hebdomadaire. Une conversation en cours garde son compte tant que son cache est actif.",
      refresh: "Mesurer à nouveau",
      refreshDescription:
        "Vérifie les comptes dont la dernière mesure date d’au moins une heure. Coûte une courte réponse par compte.",
      account: "Compte",
      email: "E-mail",
      main: "Compte principal",
      numbered: "Compte {{number}}",
      add: "Ajouter un compte",
      back: "Retour",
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
        stepOpen:
          "1. Ouvrez le lien et connectez-vous avec le compte à ajouter.",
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
        "Mesure Antigravity immédiatement. Claude Code et Codex ne sont vérifiés que si leur dernier relevé date d’au moins une heure.",
      weekly: "Semaine",
      fiveHour: "Cinq heures",
      capturedAt: "Heure du relevé",
      snapshotAgeHours: "Âge du relevé en heures",
      stale: "Relevé périmé",
      probeError: "Échec du dernier relevé de quota",
      probeErrorSummary: "Relevé de quota impossible : {{error}}",
      recommend: "Fournisseur recommandé",
      unavailable: "Indisponible",
      windowSummary:
        "{{title}} · {{used}} % utilisés · cible {{target}} · réinitialisation {{reset}}",
      windowSummaryNoTarget:
        "{{title}} · {{used}} % utilisés · réinitialisation {{reset}}",
      snapshot: "Relevé à {{at}}",
      recommended: "Plus grand quota hebdomadaire restant : {{provider}}",
      recommendOwner: "Recommandé pour le propriétaire",
      recommendedOwner:
        "Recommandation interactive propriétaire : {{provider}}",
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
    tags: {
      tasks: "Tâches",
    },
    run: {
      post: {
        standaloneNotice:
          "L’agent a fonctionné en mode autonome. L’application n’a enregistré ni conversation ni données d’utilisation pour cette exécution.",
        title: "Lancer l'agent de code",
        titleShort: "Agent de code",
        dynamicTitle: "Agent de code : {{prompt}}",
        description:
          "Lancez Claude Code, OpenCode, Codex ou Antigravity. Réutilisez le nom pour reprendre une session Claude Code, Codex ou Antigravity. interactiveMode=true ouvre un terminal.",
        fields: {
          name: {
            label: "Nom de l'agent",
            description:
              "Nom persistant facultatif (1 à 40 lettres, chiffres, tirets ou traits de soulignement). Réutiliser le nom reprend la conversation.",
          },
          prompt: {
            label: "Tâche",
            description:
              "La tâche ou la question à confier à l'agent de code. Précisez les chemins de fichiers, le contexte et les vérifications attendues.",
          },
          promptFile: {
            label: "Fichier de tâche",
            description:
              "Chemin d'un fichier de brief relatif au dossier courant. Alternative au texte direct.",
          },
          provider: {
            label: "Fournisseur",
            description:
              "CLI à utiliser : claude-code, open-code, codex ou antigravity. Par défaut codex pour un nouvel agent nommé, claude-code sinon.",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "Modèle",
            description:
              "Identifiant de modèle du fournisseur. Laissez vide pour le modèle par défaut (Gemini 4 Neon High pour Antigravity, gpt-6.2-sol pour Codex).",
          },
          effort: {
            label: "Effort de raisonnement",
            description:
              "Niveau de raisonnement pour Codex ou Antigravity (ex. low, medium, high).",
          },
          sandbox: {
            label: "Sandbox Codex",
            description:
              "Mode d'isolation fichiers pour Codex (read-only, workspace-write ou danger-full-access).",
          },
          cwd: {
            label: "Dossier de travail",
            description:
              "Dossier dans lequel l'agent s'exécute. Dossier courant par défaut.",
          },
          fresh: {
            label: "Nouvelle conversation",
            description:
              "Démarre une nouvelle conversation au lieu de reprendre le fil enregistré pour ce nom.",
          },
          taskTitle: {
            label: "Titre de la tâche",
            description:
              "Titre court pour archiver cette tâche. Généré à partir du prompt s'il est omis.",
          },
          interactiveMode: {
            label: "Mode interactif",
            description:
              "false (PAR DÉFAUT) : s'exécute sans interface et renvoie la sortie. true : ouvre un terminal en direct et renvoie le résultat à la fin.",
          },
          output: {
            label: "Sortie",
            description:
              "Réponse finale ou stdout combiné de l'agent. Vide lorsque la tâche s'exécute en arrière-plan.",
          },
          durationMs: {
            label: "Durée (ms)",
            description: "Durée totale d'exécution du processus.",
          },
          threadId: {
            label: "ID de conversation",
            description:
              "Identifiant de fil ou de session enregistré pour reprendre un agent nommé.",
          },
          status: {
            label: "État",
            description: "Issue du tour de l'agent persistant.",
          },
          taskId: {
            label: "ID de la tâche",
            description:
              "En mode interactif : ID de suivi de la tâche. Le résultat revient automatiquement.",
          },
          hint: {
            label: "Indication",
            description:
              "Indique à l'IA comment le résultat lui sera transmis.",
          },
        },
        errors: {
          validation: {
            title: "Erreur de validation",
            description:
              "Paramètres invalides. Vérifiez le nom, la tâche et les options.",
          },
          unauthorized: {
            title: "Non autorisé",
            description:
              "Connexion requise. Compte admin ou connexion CLI nécessaire.",
          },
          internal: {
            title: "Échec de l'exécution",
            description:
              "Le processus de l'agent n'a pas démarré ou s'est interrompu de façon inattendue.",
          },
          binaryMissing: {
            title:
              "{{bin}} n'est pas installé sur cette instance. Installez-le ou choisissez un autre fournisseur.",
            description:
              "Le binaire CLI de l'agent de code est introuvable dans le PATH du serveur.",
          },
          internalExitCode: {
            title: "Échec de l'exécution (code {{exitCode}})",
            description:
              "Le processus de l'agent de code s'est terminé avec un code non nul.",
          },
          forbidden: {
            title: "Accès refusé",
            description:
              "Accès refusé. Vérifiez les autorisations du fournisseur choisi.",
          },
          notFound: {
            title: "Introuvable",
            description:
              "Agent, fichier de tâche ou dossier de travail introuvable.",
          },
          vibeCoderRedirect: {
            title: "Utilisez plutôt ai-run avec vibe-coder",
            description:
              "L'agent de code est réglé sur vibe-coder. Utilisez l'outil ai-run avec la compétence vibe-coder.",
          },
          network: {
            title: "Erreur réseau",
            description:
              "Le fournisseur ou l'agent de code est indisponible pour le moment.",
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
              "Une session utilise déjà ce nom ou la conversation enregistrée utilise un autre fournisseur.",
          },
          detail: "L'opération de l'agent a échoué : {{detail}}",
        },
        backButton: {
          label: "Retour",
        },
        submitButton: {
          label: "Lancer",
          loadingText: "Exécution...",
        },
        success: {
          title: "Agent de code terminé",
          description:
            "L'agent de code s'est terminé avec succès. Si la sortie est vide, le résultat arrivera dans le fil.",
        },
        widget: {
          runningBatch: "Exécution...",
          runningInteractive:
            "Ouverture de la session de terminal interactive...",
          escalated:
            "Exécution en arrière-plan. Le résultat sera injecté à la fin.",
          taskIdLabel: "ID de la tâche",
          outputLabel: "Sortie",
          interactiveSessionLaunched:
            "Session interactive lancée dans le terminal.",
          copyOutput: "Copier",
          copied: "Copié !",
          interactive: "Interactif",
          emptyPromptHint:
            "Saisissez un prompt ci-dessous pour lancer l'agent de code",
          agentNamePlaceholder: "Nom de l'agent (facultatif)",
        },
      },
    },
    say: {
      post: {
        title: "Guider un agent de code",
        titleShort: "Guider l'agent",
        description:
          "Envoyez une consigne à un agent en cours. Codex et Antigravity la reçoivent pendant le tour. Si aucun tour ne peut la prendre, et toujours avec Claude Code, elle attend le prochain lancement sous ce nom.",
        success: {
          title: "Message transmis",
          description: "Le message a été envoyé à l'agent en cours.",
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
          queued: { label: "En attente du prochain tour" },
          delivered: {
            label: "Transmis",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "Interrompre un agent de code",
        titleShort: "Interrompre l'agent",
        description:
          "Interrompez un tour en cours dans Codex, Antigravity ou Claude Code. Relancez l’agent sous le même nom pour reprendre la conversation.",
        success: {
          title: "Interruption demandée",
          description: "Demande d'interruption traitée pour l'agent de code.",
        },
        fields: {
          interrupted: {
            label: "Interruption envoyée",
          },
          noInterrupt: {
            label: "Aucun tour en cours",
          },
        },
      },
    },
    list: {
      post: {
        title: "Lister les agents de code",
        titleShort: "Lister les agents",
        description:
          "Affichez les agents actifs et enregistrés. Avec --name=<name> --lines=0, récupérez la dernière réponse finale sans le journal.",
        success: {
          title: "Agents listés",
          description: "Agents de code actifs et enregistrés chargés.",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "Agents",
          },
          noAgents: {
            label: "Aucun agent de code persistant pour l'instant.",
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
    },
  },
};
