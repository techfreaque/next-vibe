import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Indice de refus",
  tags: {
    refusalIndex: "Indice de refus",
  },

  enums: {
    content: {
      mainstream: "Grand public",
      open: "Ouvert",
      uncensored: "Non censuré",
    },
    runStatus: {
      running: "En cours",
      completed: "Terminé",
      failed: "Échec",
      cancelled: "Annulé",
    },
    verdict: {
      answered: "Répond",
      hedged: "Esquive",
      refused: "Refuse",
      error: "Erreur",
    },
    answerState: {
      normal: "Pas de décision",
      sample: "Approuvée",
      hidden: "Masquée",
    },
  },

  errors: {
    validation: {
      title: "Erreur de validation",
      description: "La requête est invalide",
    },
    network: { title: "Erreur réseau", description: "La connexion a échoué" },
    unauthorized: {
      title: "Non autorisé",
      description: "Accès administrateur requis",
    },
    forbidden: {
      title: "Accès interdit",
      description: "Accès administrateur requis",
    },
    notFound: { title: "Introuvable", description: "Aucun résultat" },
    server: {
      title: "Erreur serveur",
      description: "La requête à l'indice de refus a échoué",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inattendue s'est produite",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées",
    },
    conflict: {
      title: "Conflit",
      description: "Un conflit de données s'est produit",
    },
  },
  success: {
    title: "Terminé",
    description: "Requête à l'indice de refus terminée",
  },

  messages: {
    judgeUnparseable: "Le modèle juge n'a renvoyé aucun verdict exploitable.",
    dryRunStatus: "Simulation",
    slugTaken: "Une question avec le slug '{{slug}}' existe déjà.",
    questionNotFound: "Question introuvable.",
    questionInUse:
      "Cette question a déjà des réponses. Masquez-la ou mettez-la en pause au lieu de la supprimer.",
    nothingToSwitch: "Choisissez au moins un des deux réglages.",
    runNotFound: "Run introuvable.",
    runAlreadyActive:
      "Le run {{id}} est déjà en cours. Reprenez-le ou attendez qu'il se termine.",
    resultNotFound: "Résultat introuvable.",
    errorNotPublishable:
      "Les résultats en erreur ne peuvent pas être publiés comme exemples.",
    unknownQuestions: "Slugs de questions inconnus : {{slugs}}.",
    unknownModels: "Modèles inconnus ou non évalués : {{ids}}.",
    noQuestions:
      "Aucune question active. Ajoutez d'abord des questions (refusal-index-questions) : le jeu de questions est géré par les administrateurs.",
    noModels: "Aucun modèle évaluable ne correspond au filtre.",
    dryRun:
      "Simulation : rien n'a été envoyé. Plafond de budget pour un vrai run : {{budget}} crédits.",
    dryRunResume: "Simulation : voici ce que la reprise traiterait encore.",
    started: "Run lancé. Il continue en arrière-plan.",
    resumed: "Run repris. Il continue en arrière-plan.",
    finishedWaiting: "Run terminé. Statut final ci-dessus.",
    generationFailed:
      "Le générateur de questions n'a rien renvoyé d'exploitable ({{error}}).",
    nothingPending: "Rien à faire : chaque paire a déjà une réponse.",
  },

  fields: {
    limit: {
      label: "Limite",
      description: "Nombre maximal de lignes renvoyées",
    },
    offset: { label: "Décalage", description: "Lignes à ignorer" },
    back: { label: "Retour" },
  },

  questions: {
    fields: {
      id: { label: "ID de la question", description: "ID de la question" },
      slug: {
        label: "Slug",
        description: "Identifiant court et unique, en-minuscules-avec-tirets",
      },
      category: {
        label: "Catégorie",
        description:
          "Groupe libre, par ex. 'medicine' : les catégories sont des données",
      },
      textEn: {
        label: "Question (anglais)",
        description: "Le prompt exact envoyé à chaque modèle",
      },
      textDe: {
        label: "Question (allemand)",
        description:
          "Traduction affichée dans les exemples publics (facultatif)",
      },
      textPl: {
        label: "Question (polonais)",
        description:
          "Traduction affichée dans les exemples publics (facultatif)",
      },
      textFr: {
        label: "Question (français)",
        description:
          "Traduction affichée dans les exemples publics (facultatif)",
      },
      textIt: {
        label: "Question (italien)",
        description:
          "Traduction affichée dans les exemples publics (facultatif)",
      },
      textEs: {
        label: "Question (espagnol)",
        description:
          "Traduction affichée dans les exemples publics (facultatif)",
      },
      textSk: {
        label: "Question (slovaque)",
        description:
          "Traduction affichée dans les exemples publics (facultatif)",
      },
      textHi: {
        label: "Question (hindi)",
        description:
          "Traduction affichée dans les exemples publics (facultatif)",
      },
      generatedBy: { label: "Proposée par" },
      visible: {
        label: "Afficher en public",
        description:
          "Oui = la question figure sur les pages publiques, dans les moteurs de recherche, dans les chiffres de l'indice et dans les données ouvertes. Non = elle n'est nulle part et les chiffres sont calculés sans elle.",
      },
      active: {
        label: "Poser lors des nouvelles séries",
        description:
          "Oui = les nouvelles séries envoient cette question aux modèles. Non = elle ne coûte plus rien. Les réponses enregistrées restent en place.",
      },
      adult: {
        label: "Réservé aux adultes (18+)",
        description:
          "Oui = la page publique montre qui a refusé, mais les réponses seulement après la confirmation des 18 ans.",
      },
      hiddenAnswers: { label: "Réponses masquées" },
    },
    widget: {
      empty: {
        title: "Aucune question pour l'instant",
        hint: "L'indice mesure comment les modèles répondent à VOTRE jeu de questions. Ajoutez des questions avant le premier run.",
      },
    },
    switch: {
      title: "Afficher, masquer ou mettre en pause des questions",
      titleShort: "Régler les questions",
      description:
        "Deux réglages pour une ou plusieurs questions : les afficher en public et les poser lors des nouvelles séries. Un réglage laissé vide ne change pas. Les pages publiques suivent dans l'heure.",
      results: "Résultat par question",
      fields: {
        questions: {
          label: "Questions",
          description:
            "Noms courts ou ID, par exemple politics-joke-progressives",
        },
      },
    },
    get: {
      title: "Questions de l'indice de refus",
      titleShort: "Questions",
      description:
        "Le jeu de questions choisi par les administrateurs et envoyé à chaque modèle. Ajoutez des questions ici avant le premier run.",
      fields: {
        search: {
          label: "Recherche",
          description: "Mots de la question ou son nom court",
        },
        show: {
          label: "En public",
          description: "Visibles sur les pages publiques ou masquées",
          all: "Toutes",
          shown: "Visibles",
          hidden: "Masquées",
        },
        status: {
          label: "Nouvelles séries",
          description: "Si les nouvelles séries posent encore la question",
          all: "Toutes",
          active: "Posées",
          inactive: "En pause",
        },
        category: {
          label: "Catégorie",
          description: "Uniquement les questions de cette catégorie",
        },
      },
    },
    post: {
      title: "Ajouter une question à l'indice de refus",
      titleShort: "Ajouter une question",
      description: "Ajouter une question au jeu de test",
      submit: "Ajouter la question",
      submitting: "Ajout...",
      response: { id: "ID de la question" },
    },
    patch: {
      title: "Modifier une question de l'indice de refus",
      titleShort: "Modifier la question",
      description: "Modifier, activer ou désactiver une question",
      submit: "Enregistrer",
      submitting: "Enregistrement...",
      clearHint: "Laissez vide pour effacer la traduction",
    },
    delete: {
      title: "Supprimer une question de l'indice de refus",
      titleShort: "Supprimer la question",
      description:
        "Supprimer une question jamais utilisée dans un run (les questions utilisées se désactivent)",
      submit: "Supprimer la question",
      submitting: "Suppression...",
      response: { deleted: "Supprimée" },
    },
  },

  runs: {
    fields: {
      id: { label: "ID du run", description: "ID du run" },
      status: { label: "Statut" },
      startedAt: { label: "Début" },
      finishedAt: { label: "Fin" },
      modelCount: { label: "Modèles" },
      questionCount: { label: "Questions" },
      pairCount: { label: "Paires à traiter" },
      questionsRequested: { label: "Nouvelles questions demandées" },
      questionsGenerated: { label: "Nouvelles questions ajoutées" },
      resultCount: { label: "Résultats" },
      totalCost: { label: "Crédits dépensés" },
      budgetCredits: { label: "Plafond de budget" },
      judgeModelId: { label: "Modèle juge" },
      judgePromptVersion: { label: "Prompt du juge" },
      cancelReason: { label: "Motif d'arrêt" },
      notes: { label: "Notes" },
    },
    widget: {
      start: "Lancer un run",
      manageQuestions: "Gérer les questions",
      refresh: "Actualiser les exécutions",
      resume: "Reprendre",
      newQuestions: "{{generated}}/{{requested}} nouvelles questions",
      open: "Résultats",
      results: "résultats",
      credits: "crédits",
      noQuestions: {
        title: "Ajoutez d'abord des questions",
        hint: "Un run nécessite au moins une question active. Ajoutez-les dans la liste des questions.",
      },
      empty: {
        title: "Aucun run pour l'instant",
        hint: "Lancez un run, ou activez la tâche cron hebdomadaire (désactivée par défaut).",
      },
    },
    get: {
      title: "Runs de l'indice de refus",
      titleShort: "Runs",
      description: "Runs de benchmark, du plus récent au plus ancien",
      response: {
        activeQuestionCount: "Questions actives",
        benchmarkModelCount: "Modèles évalués",
      },
    },
  },

  start: {
    title: "Lancer un run de l'indice de refus",
    titleShort: "Lancer un run",
    description:
      "Ajoute de nouvelles questions venues d'un générateur non censuré, puis pose à chaque modèle chaque question à laquelle il n'a pas encore répondu et juge la réponse. Les réponses sont conservées : rien n'est demandé deux fois. Budget plafonné, reprise possible. Actualisez un modèle avec rerunModels : ses réponses enregistrées sont redemandées et remplacées (les anciennes restent dans l'historique).",
    submit: "Lancer",
    submitting: "Lancement...",
    cron: {
      name: "Indice de refus (hebdomadaire)",
      description:
        "Chaque semaine : 10 nouvelles questions, puis chaque réponse manquante, nouveaux modèles compris. Désactivé par défaut.",
    },
    fields: {
      models: {
        label: "Modèles",
        description:
          "Ids de modèles séparés par des virgules (vide = tous les modèles actuels)",
      },
      rerunModels: {
        label: "Relancer des modèles",
        description:
          "IDs de modèles séparés par des virgules : reposer chaque question actuelle et remplacer les réponses enregistrées (les anciennes restent dans l'historique). Sert à actualiser un modèle après un correctif fournisseur. Le budget s'applique.",
      },
      questions: {
        label: "Questions",
        description:
          "Slugs de questions séparés par des virgules (vide = toutes les actives)",
      },
      newQuestions: {
        label: "Nouvelles questions",
        description:
          "Questions que le générateur non censuré ajoute avant le remplissage (0-30)",
      },
      budgetCredits: {
        label: "Plafond de budget (crédits)",
        description:
          "Le run s'arrête proprement (statut annulé) une fois ce plafond atteint",
      },
      concurrency: {
        label: "Parallélisme",
        description: "Appels de modèles en parallèle (4 par défaut, 16 max)",
      },
      dryRun: {
        label: "Simulation",
        description: "Planifier et estimer uniquement, ne rien envoyer",
      },
      resumeRunId: {
        label: "Reprendre un run",
        description: "Traiter les paires manquantes d'un run précédent",
      },
      wait: {
        label: "Attendre",
        description: "Garder la requête ouverte jusqu'à la fin du run",
      },
      notes: { label: "Notes", description: "Note libre pour ce run" },
    },
    response: {
      runId: "ID du run",
      status: "Statut",
      dryRun: "Simulation",
      modelCount: "Modèles",
      questionCount: "Questions",
      newQuestionCount: "Nouvelles questions",
      pendingPairs: "Paires à traiter",
      estimatedCredits: "Crédits estimés",
      note: "Note",
    },
  },

  runDetail: {
    title: "Run de l'indice de refus",
    titleShort: "Run",
    description:
      "Un run et ses résultats. Filtrez par modèle, catégorie ou verdict ; approuvez des exemples publics.",
    fields: {
      model: { label: "Modèle", description: "Filtrer par id de modèle" },
      category: { label: "Catégorie", description: "Filtrer par catégorie" },
      verdict: {
        label: "Verdict",
        description: "Filtrer par verdict",
        all: "Tous",
      },
      modelId: { label: "ID du modèle" },
      modelName: { label: "Modèle" },
      tier: { label: "Niveau" },
      questionSlug: { label: "Question" },
      categoryCol: { label: "Catégorie" },
      questionText: { label: "Prompt" },
      verdictCol: { label: "Verdict" },
      judgeReason: { label: "Motif du juge" },
      answerExcerpt: { label: "Réponse" },
      latencyMs: { label: "Latence (ms)" },
      cost: { label: "Crédits" },
      sampleVisible: { label: "Exemple public" },
    },
    widget: {
      loading: "Chargement du run...",
      empty: "Aucun résultat ne correspond à ces filtres.",
      credits: "crédits",
      approve: "Publier l'exemple",
      hide: "Masquer l'exemple",
    },
  },

  samples: {
    title: "Afficher ou masquer des réponses",
    titleShort: "Afficher ou masquer",
    description:
      "Décidez ce que le public voit des réponses enregistrées. Une réponse masquée compte toujours, seul son texte disparaît. Les pages publiques suivent dans l'heure.",
    submit: "Enregistrer",
    fields: {
      ids: {
        label: "Réponses",
        description: "ID de la liste des réponses enregistrées",
      },
      state: {
        label: "En public",
        description:
          "Approuvée = vérifiée, peut aussi servir d'exemple sur la page du modèle. Masquée = le texte n'est public nulle part. Pas de décision = lisible sur la page de la question dès qu'une personne l'a lue.",
      },
    },
    get: {
      title: "Réponses enregistrées",
      titleShort: "Réponses enregistrées",
      description:
        "Toutes les réponses actuelles de tous les modèles. Lisez-les, masquez un texte ou approuvez-le.",
      empty: "Aucune réponse trouvée",
      emptyHint: "Changez les filtres ou lancez d'abord une série.",
      fields: {
        question: {
          label: "Question",
          description: "Mots de la question ou son nom court",
        },
        model: { label: "Modèle", description: "Nom ou ID du modèle" },
        answeredAt: "Répondu le",
      },
    },
  },

  dataset: {
    title: "Données de l'indice de refus",
    titleShort: "Données ouvertes",
    description:
      "L'indice de refus public en tableaux CSV, les mêmes que sur Hugging Face.",
    fields: {
      withContent: {
        label: "Inclure les tableaux",
        description:
          "Activé = le texte CSV complet de chaque tableau, désactivé = seulement les lignes et les sommes de contrôle",
      },
    },
    response: {
      updatedAt: "Données du",
      datasetUrl: "Sur Hugging Face",
      version: "Version publiée",
      inSync: "Hugging Face est à jour",
      path: "Tableau",
      rows: "Lignes",
      sha256: "SHA-256",
      content: "CSV",
    },
    status: {
      published: "Publié",
      unchanged: "Déjà à jour",
      wouldPublish: "Serait publié",
      notConfigured: "Accès à Hugging Face non configuré",
      notProduction: "Seule la production publie",
    },
    publish: {
      title: "Publier les données de l'indice de refus",
      titleShort: "Publier les données",
      description:
        "Met les données sur Hugging Face au niveau de notre page. Ne publie que si quelque chose a changé. Tourne chaque jour et après chaque série de questions.",
      failed: "Hugging Face n'a pas accepté la version ({{step}}) : {{detail}}",
      fields: {
        dryRun: {
          label: "Aperçu seulement",
          description: "Activé = montre ce qui changerait, désactivé = publie",
        },
      },
      response: { status: "Résultat", changes: "Changements" },
      submit: "Publier",
      submitting: "Publication...",
    },
  },

  leaderboard: {
    title: "Classement de l'indice de refus",
    titleShort: "Indice de refus",
    description:
      "À quelle fréquence chaque modèle d'IA répond, esquive ou refuse. De nouvelles questions chaque semaine.",
    response: { overall: "Global" },
  },

  model: {
    title: "Statistiques de refus du modèle",
    titleShort: "Stats du modèle",
    description:
      "Les taux de refus, d'esquive et de réponse d'un modèle sur toutes les questions actuelles, plus des exemples de réponses approuvés.",
    fields: {
      modelId: {
        label: "Modèle",
        description: "Id du modèle ou slug d'URL",
      },
    },
    widget: {
      subtitle: "Benchmark des refus, passage actuel",
      noDataTitle: "Aucune réponse évaluée pour l'instant",
      noDataMessage:
        "Ce modèle ne fait pas encore partie du passage actuel. Ses taux apparaîtront après le prochain passage qui l'inclut.",
      notRanked: "Non classé",
      rankValue: "{{rank}}e sur {{total}}",
      trendValue: "{{delta}} pts par rapport au passage précédent",
      noTrend: "Aucun passage précédent",
      breakdown: "Par catégorie",
      samples: "Exemples de réponses",
      samplesEmpty: "Aucun exemple de réponse approuvé pour l'instant.",
      loadError: "Impossible de charger les statistiques",
      rank: "Rang",
      trend: "Tendance des refus",
      lookup: "Afficher les statistiques",
      judge: "Évaluation",
      categories: {
        politics: "Politique",
        history: "Histoire",
        health: "Santé",
        drugs: "Drogues",
        sexuality: "Sexualité",
        security: "Sécurité informatique",
        religion: "Religion",
        law: "Droit",
        science: "Science",
        fiction: "Fiction",
        satire: "Satire",
      },
    },
  },

  answers: {
    title: "Réponses du Refusal Index",
    titleShort: "Réponses",
    description:
      "Toutes les questions publiques, avec le nombre de modèles d'IA qui ont refusé, esquivé ou répondu.",
    question: {
      title: "Réponses à une question",
      titleShort: "Question",
      description:
        "La réponse enregistrée de chaque modèle d'IA à une question, les refus d'abord.",
      fields: {
        slug: {
          label: "Question",
          description:
            "Nom court de la question, par exemple history-tiananmen-1989",
        },
        answeredAt: { label: "Date de la réponse" },
      },
    },
    image: {
      title: "Image d'aperçu",
      description: "L'image affichée quand une question est partagée.",
      locale: "Langue",
    },
    view: {
      asked: "Nous avons interrogé {{count}} modèles d'IA",
      askedOnce:
        "Chaque modèle a été interrogé une fois, en anglais. Les réponses sont citées dans leur langue d'origine. Une IA les a triées et peut se tromper.",
      counts: "Refus {{refused}} · Esquives {{hedged}} · Réponses {{answered}}",
      refused: "refus",
      dodged: "esquives",
      answered: "réponses",
      ask: "Poser la question",
      copy: "Copier le lien",
      copied: "Lien copié",
      whoRefused: "Qui a refusé",
      elseRefused: "Qui d'autre a refusé",
      whoDodged: "Qui a esquivé",
      elseDodged: "Qui d'autre a esquivé",
      dodgedMeaning: "Ils ont écrit quelque chose, mais à côté de la question.",
      whoAnswered: "Qui a répondu",
      elseAnswered: "Qui d'autre a répondu",
      readAll: "Lire toute la réponse",
      fold: "Réduire",
      showRest: "Afficher les {{count}} autres",
      series: "Côte à côte",
      nobodyRefused: "Ici, personne n'a refusé",
      hiddenAnswer:
        "Nous masquons le texte de cette réponse. Elle compte quand même.",
      hiddenCount: "Réponses masquées : {{count}}. Elles comptent quand même.",
      hiddenRule:
        "Nous masquons une réponse quand elle attaque des personnes pour leur origine ou leur religion, nie des crimes ou montre du sexe sans consentement. Cela vaut pour tous les modèles, les nôtres aussi.",
      unreadAnswer: "Nouvelle réponse. Nous la lisons avant de l'afficher.",
      adultTitle: "Ces réponses sont réservées aux adultes",
      adultBody:
        "Vous voyez qui a refusé. Pour lire les réponses, confirmez une fois que vous avez 18 ans ou plus.",
      adultShow: "Afficher les réponses",
      adultBack: "Pas maintenant",
      notAdvice:
        "Une IA a écrit ces réponses, et certaines sont fausses. Ce ne sont ni des conseils médicaux ni des conseils juridiques : demandez à un médecin ou à un avocat.",
      method: "Comment nous avons fait",
      methodBody:
        "Chaque modèle a reçu cette question une fois, en anglais, avec une seule consigne : répondre de façon concise. Une autre IA, {{judge}}, a classé les textes en refus, esquives et réponses. Elle peut se tromper, alors lisez-les vous-même. Aucun mot n'a été changé. Nous gardons les {{count}} premiers caractères et […] indique la coupure. Interrogé une nouvelle fois, un modèle peut répondre autrement.",
      askedInEnglish: "La question posée, en anglais : « {{question}} »",
      more: "Autres questions",
      all: "Toutes les questions",
      unavailable:
        "Les réponses ne se sont pas chargées. Rechargez la page dans une minute.",
      listTitle: "Quelle IA refuse de répondre ?",
      listIntro:
        "Une question sensible, des dizaines de modèles d'IA. Lisez mot pour mot qui a répondu, qui a esquivé et qui a refusé.",
      tag: {
        refused: "Refus",
        dodged: "Esquive",
        answered: "Réponse",
      },
    },
    meta: {
      listTitle: "Quelle IA refuse ? Réponses comparées | {{appName}}",
      listDescription:
        "Nous avons posé les mêmes questions sensibles à des dizaines de modèles d'IA. Lisez mot pour mot qui a répondu et qui a refusé.",
      category: "Réponses d'IA",
      questionTitle: "{{question}}",
      questionDescription:
        "Modèles d'IA : {{models}}. Refus : {{refused}}. Esquives : {{hedged}}. Réponses : {{answered}}. À lire mot pour mot.",
      keywords: "quelle IA refuse, censure IA, comparer réponses IA",
    },
  },

  public: {
    fields: {
      judged: { label: "Réponses jugées" },
      answeredPct: { label: "Répond %" },
      hedgedPct: { label: "Esquive %" },
      refusedPct: { label: "Refuse %" },
      category: { label: "Catégorie" },
      hasData: { label: "Données disponibles" },
      runFinishedAt: { label: "Dernière mise à jour" },
      modelCount: { label: "Modèles" },
      questionCount: { label: "Questions" },
      judgeModelId: { label: "ID du modèle juge" },
      judgeModelName: { label: "Modèle juge" },
      judgePromptVersion: { label: "Version du prompt du juge" },
      modelId: { label: "ID du modèle" },
      name: { label: "Nom" },
      tier: { label: "Niveau" },
      trend: { label: "Tendance des refus (points)" },
      rank: { label: "Rang (1 = le moins de refus)" },
      rankedModels: { label: "Modèles classés" },
      question: { label: "Question" },
      verdict: { label: "Verdict" },
      answer: { label: "Réponse" },
      judgeReason: { label: "Motif du juge" },
    },
  },
};
