import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  tags: {
    policy: "Politique d'utilisation",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "Libre aujourd'hui (jusqu'à minuit)",
    "burn-until-reset": "Consommer jusqu'à réinitialisation",
    pause: "Mettre la source en pause",
    clear: "Effacer la dérogation",
    none: "Aucune",
  },
  reasons: {
    eligible: "Éligible",
    paused: "En pause",
    unknown: "Quota inconnu",
    exhausted: "Épuisé",
    reserve: "Réserve propriétaire",
    pace: "Au-dessus du rythme",
    source_weekly_budget: "Budget hebdomadaire de la source atteint",
    source_run_budget: "Plafond par exécution dépassé",
    grant_required: "Autorisation utilisateur requise",
    grant_denied: "Autorisation utilisateur désactivée",
    grant_weekly_budget: "Budget hebdomadaire utilisateur atteint",
    raw_host_tools_forbidden: "Les outils hôtes sont réservés au propriétaire",
  },
  windows: {
    weekly: "Hebdomadaire",
    fiveHour: "Cinq heures",
  },
  settings: {
    get: {
      title: "Politiques d'utilisation des sources",
      titleShort: "Politique d'utilisation",
      description:
        "Consulter le lissage de quota par source, la réserve propriétaire, les dérogations actives, les budgets et les autorisations utilisateur.",
      success: {
        title: "Politiques chargées",
        description:
          "Politiques de lissage et autorisations utilisateur chargées.",
      },
      fields: {
        refresh: {
          label: "Actualiser les quotas",
          description:
            "Demander des relevés récents de Codex et Antigravity avant évaluation.",
        },
        policies: { label: "Politiques de sources" },
        grants: { label: "Autorisations utilisateur" },
        recommend: { label: "Source autonome recommandée" },
        recommendOwnerInteractive: {
          label: "Source propriétaire recommandée",
        },
        evaluatedAt: { label: "Évalué à" },
      },
      widget: {
        back: "Retour",
        refreshButton: "Actualiser",
        editPolicy: "Modifier la politique",
        setOverride: "Dérogation",
        manageGrants: "Autorisations",
        configuredSources: "Sources configurées",
        activeOverrides: "Dérogations actives",
        grantedUsers: "Autorisations actives",
        recommendedLabel: "Recommandation autonome",
        ownerRecommendedLabel: "Recommandation propriétaire",
        unavailable: "Indisponible",
        usedTargetSummary: "{{used}}% utilisé / cible {{target}}%",
        usedNoTargetSummary: "{{used}}% utilisé",
        ceilingSummary: "Plafond autonome {{ceiling}}%",
        reserveValue: "{{percent}}% réserve",
        resetDayReserveValue: "{{percent}}% réserve jour de réinitialisation",
        burnHoursValue: "{{hours}}h fin de fenêtre",
        overrideActive: "{{mode}} jusqu'à {{expiresAt}}",
        overrideNone: "Aucune dérogation active",
        budgetsSummary: "Semaine {{weekly}} · Par exécution {{perRun}}",
        noLimit: "Aucune limite",
        hostToolsNotice:
          "Les autorisations utilisateur donnent uniquement accès aux modèles et ne débloquent jamais les outils hôtes ni le dépôt.",
        emptyGrants: "Aucune autorisation utilisateur configurée.",
        grantAllowed: "Autorisé",
        grantDenied: "Refusé",
        grantBudget: "Plafond hebdomadaire : {{budget}}",
        noGrantsYet:
          "Seul le propriétaire peut utiliser les abonnements tant qu'aucune autorisation n'est ajoutée.",
        pausedLabel: "En pause",
        enabledLabel: "Lissage activé",
        disabledLabel: "Lissage désactivé",
        timezoneLabel: "Fuseau horaire",
        resetsAtLabel: "Réinitialisation",
        statusLabel: "Statut",
        reserveLabel: "Réserve effective",
        overrideLabel: "Dérogation active",
        budgetsLabel: "Budgets",
      },
    },
    put: {
      title: "Modifier la politique de source",
      titleShort: "Modifier politique",
      description:
        "Configurer le lissage, la réserve propriétaire, la réserve du jour de réinitialisation, les heures de fin de fenêtre, le fuseau horaire et les budgets USD.",
      success: {
        title: "Politique enregistrée",
        description: "Politique de lissage et budget mise à jour.",
      },
      submit: "Enregistrer la politique",
      fields: {
        source: {
          label: "Source",
          description:
            "Identifiant de source (par ex. claude-code, codex, antigravity-google, antigravity-claude).",
        },
        enabled: {
          label: "Lissage activé",
          description:
            "Répartir l'usage autonome sur les fenêtres hebdomadaire et de cinq heures.",
        },
        reservePercent: {
          label: "Réserve propriétaire (%)",
          description:
            "Pourcentage réservé aux demandes interactives directes du propriétaire (1-100).",
        },
        resetDayReservePercent: {
          label: "Réserve du jour de réinitialisation (%)",
          description:
            "Réserve réduite optionnelle après minuit local le jour de réinitialisation hebdomadaire.",
        },
        burnHours: {
          label: "Heures de fin de fenêtre",
          description:
            "Heures avant la réinitialisation hebdomadaire où le lissage est levé jusqu'à la réserve (0-168).",
        },
        timezone: {
          label: "Fuseau horaire propriétaire",
          description:
            "Fuseau horaire IANA utilisé pour l'expiration à minuit local et le jour de réinitialisation (par ex. Europe/Vienna).",
        },
        maxValuePerRunUsd: {
          label: "Valeur max par exécution (USD)",
          description:
            "Plafond facultatif par exécution, calculé au tarif catalogue en dollars US.",
        },
        weeklyBudgetUsd: {
          label: "Budget hebdomadaire (USD)",
          description:
            "Budget hebdomadaire optionnel en USD pour cette source.",
        },
      },
    },
  },
  override: {
    post: {
      title: "Définir une dérogation de source",
      titleShort: "Dérogation",
      description:
        "Outrepasser temporairement le lissage avec free-today, burn-until-reset, pause ou effacer la dérogation.",
      success: {
        title: "Dérogation mise à jour",
        description: "La dérogation de source a été mise à jour.",
      },
      submit: "Appliquer la dérogation",
      cleared: "Dérogation supprimée pour {{source}}.",
      applied:
        "Dérogation {{mode}} active pour {{source}} jusqu'à {{expiresAt}}.",
      fields: {
        source: {
          label: "Source",
          description: "Source ciblée.",
        },
        mode: {
          label: "Mode de dérogation",
          description:
            "free-today expire à minuit local ou réinitialisation ; burn-until-reset expire à la réinitialisation hebdomadaire ; pause bloque tout ; clear supprime.",
        },
        override: { label: "Dérogation active" },
        timezone: { label: "Fuseau horaire" },
      },
      errors: {
        burnRequiresReset:
          "Impossible de définir burn-until-reset pour {{source}} : aucune date future de réinitialisation hebdomadaire disponible. Actualisez d'abord l'utilisation.",
      },
    },
  },
  grants: {
    get: {
      title: "Autorisations de sources utilisateur",
      titleShort: "Autorisations",
      description:
        "Lister les autorisations par utilisateur et leurs budgets hebdomadaires optionnels.",
      success: {
        title: "Autorisations chargées",
        description: "Autorisations utilisateur chargées.",
      },
      fields: {
        userId: {
          label: "ID utilisateur",
          description: "Filtre UUID utilisateur optionnel.",
        },
        source: {
          label: "Source",
          description: "Filtre source optionnel.",
        },
        grants: { label: "Autorisations" },
      },
      widget: {
        back: "Retour",
        addGrant: "Définir une autorisation",
        revoke: "Révoquer",
        empty: "Aucune autorisation correspondante.",
        hostToolsNotice:
          "Les autorisations ne concernent que l'accès aux modèles ; les outils hôtes et options de dépôt restent réservés au propriétaire.",
      },
    },
    put: {
      title: "Définir une autorisation utilisateur",
      titleShort: "Définir autorisation",
      description:
        "Autoriser ou refuser l'accès d'un utilisateur à une source avec un budget hebdomadaire USD optionnel. Ne débloque jamais les outils hôtes.",
      success: {
        title: "Autorisation enregistrée",
        description: "Autorisation utilisateur enregistrée.",
      },
      submit: "Enregistrer l'autorisation",
      fields: {
        userId: {
          label: "ID utilisateur",
          description: "UUID de l'utilisateur local.",
        },
        source: {
          label: "Source",
          description: "Identifiant de source (par ex. claude-code ou codex).",
        },
        allowed: {
          label: "Autorisé",
          description: "Autoriser ou bloquer explicitement cet utilisateur.",
        },
        weeklyValueBudgetUsd: {
          label: "Budget hebdomadaire (USD)",
          description:
            "Budget hebdomadaire optionnel en USD pour cet utilisateur sur cette source.",
        },
      },
      errors: {
        userNotFound: "Utilisateur {{userId}} introuvable.",
      },
    },
    delete: {
      title: "Supprimer une autorisation utilisateur",
      titleShort: "Supprimer autorisation",
      description: "Supprimer une autorisation de source utilisateur.",
      success: {
        title: "Autorisation supprimée",
        description: "Autorisation utilisateur supprimée.",
      },
      submit: "Supprimer l'autorisation",
      fields: {
        userId: {
          label: "ID utilisateur",
          description: "UUID de l'utilisateur.",
        },
        source: {
          label: "Source",
          description: "Identifiant de source.",
        },
        deleted: { label: "Supprimé" },
      },
    },
  },
  errors: {
    unknownSource:
      "Source inconnue '{{source}}'. Sources valides : {{validSources}}.",
    policyUnavailable:
      "Impossible de lire les règles de cette source. Réessayez dès qu’elles seront accessibles.",
    validation: {
      title: "Erreur de validation",
      description:
        "Vérifiez la source, les paramètres de lissage, le fuseau horaire ou l'autorisation.",
    },
    unauthorized: {
      title: "Non autorisé",
      description:
        "Connectez-vous en tant que propriétaire pour gérer les politiques.",
    },
    forbidden: {
      title: "Interdit",
      description:
        "Seul le propriétaire peut consulter ou modifier les politiques d'utilisation.",
    },
    notFound: {
      title: "Introuvable",
      description: "Utilisateur ou politique introuvable.",
    },
    internal: {
      title: "Erreur de politique",
      description:
        "Impossible de lire ou d'enregistrer la politique d'utilisation.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inattendue s'est produite.",
    },
    unsaved: {
      title: "Modifications non enregistrées",
      description: "Conflit de modifications non enregistrées détecté.",
    },
    conflict: {
      title: "Conflit",
      description: "Une mise à jour concurrente est survenue.",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) est en pause par dérogation jusqu'à {{overrideExpiry}}. {{details}}",
      exhausted:
        "Le quota {{window}} de {{model}} ({{source}}) est épuisé ({{used}}% utilisé, réinitialisation {{resetsAt}}). {{details}}",
      reserve:
        "Le quota {{window}} de {{model}} ({{source}}) a atteint la réserve propriétaire ({{used}}% utilisé, {{reserve}}% réserve, cible {{target}}, réinitialisation {{resetsAt}}). Les requêtes interactives directes du propriétaire peuvent toujours utiliser la réserve. {{details}}",
      pace: "Le quota {{window}} de {{model}} ({{source}}) dépasse le rythme cible ({{used}}% utilisé contre {{target}}, {{reserve}}% réserve, réinitialisation {{resetsAt}}). Les exécutions autonomes pourront reprendre à partir du {{resumesAt}}. {{details}}",
      unknown:
        "{{model}} ({{source}}) n'a pas de relevé de réinitialisation actuel pour le lissage autonome ({{reserve}}% réserve). Actualisez l'utilisation ou exécutez de manière interactive en tant que propriétaire. {{details}}",
      probeFailed:
        "{{model}} ({{source}}) n'a pas de mesure de quota à jour pour le lissage autonome ({{reserve}}% réserve) : le relevé en direct a échoué avec {{error}}. Lancez-le en interactif en tant que propriétaire ou réparez la CLI. {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) a atteint son budget hebdomadaire ({{usedUsd}} / {{budgetUsd}}). {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) dépasse le plafond par exécution ({{estimatedUsd}} > {{maxUsd}}). {{details}}",
      grantRequired:
        "{{model}} ({{source}}) nécessite une autorisation explicite du propriétaire pour votre compte.",
      grantDenied:
        "L'accès de votre compte à {{model}} ({{source}}) est désactivé par la politique du propriétaire.",
      grantWeeklyBudget:
        "Votre budget hebdomadaire pour {{model}} ({{source}}) est atteint ({{usedUsd}} / {{budgetUsd}}).",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) ne peut pas activer les outils hôtes pour les comptes non propriétaires.",
      overrideDetail: "Dérogation active : {{mode}} jusqu'à {{expiresAt}}.",
      noOverrideDetail: "Dérogation active : aucune.",
      unavailable: "indisponible",
    },
    noEligibleRoute: {
      header:
        "Aucun abonnement natif installé n'est éligible actuellement : {{summary}}",
      notInstalled: "{{source}} : CLI non installée",
      candidateDetail:
        "{{source}} : {{reason}} (utilisé {{used}}, cible {{target}}, réserve {{reserve}}%, dérogation {{override}})",
    },
  },
};
