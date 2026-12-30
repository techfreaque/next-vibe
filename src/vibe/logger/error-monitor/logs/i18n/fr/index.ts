import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  monitorOpsMail: {
    dailyTasksMissed: "Tâches quotidiennes non terminées ({{count}})",
    nextStep:
      "Ouvrez le journal et commencez par les groupes qui touchent le plus de requêtes. Recherchez une cause commune avant de clore un groupe.",
    subject:
      "Journal des erreurs au-dessus du seuil {{threshold}} : {{count}} ouvertes",
    summary: "{{count}} entrées d’erreur ouvertes, pour {{total}} occurrences.",
    groups: "Groupes d’erreurs les plus fréquents",
    report: "Rapport administrateur : {{command}}",
    tasksSilent:
      "Le serveur principal n’a lancé aucune tâche planifiée depuis {{minutes}} minutes",
    tasksSilentSince:
      "Le serveur principal a lancé sa dernière tâche planifiée le {{date}} UTC.",
    tasksStandbySince:
      "Le serveur de secours a lancé sa dernière tâche planifiée le {{date}} UTC.",
    tasksStandbySilent:
      "Le serveur de secours n’a lancé aucune tâche planifiée ces {{minutes}} dernières minutes.",
    recovery: "Plus d’opérations de récupération qu’à l’ordinaire",
    starting: "Heure UTC commençant à {{date}}",
    mean: "{{name}} : {{current}} (moyenne des {{hours}} h précédentes : {{average}})",
    billing: "Facturation du flux IA par le prestataire",
    setup: "Initialisation du flux IA",
    lag: "Retard de la boucle d’événements du serveur",
    idle: "WebSocket inactif fermé",
    noConnection: "Connexion WebSocket du client perdue",
    upstream: "Erreur HTTP chez le prestataire",
    render: "Erreur de rendu côté serveur",
    clientStream: "Échec du flux côté client",
    clientError: "Erreur client non interceptée",
    validation: "Validation du formulaire bloquant l’envoi",
    submission: "Erreur d’envoi du formulaire",
    checkout: "Paiement annulé",
    client: "Journal client",
    server: "Journal serveur",
  },
  ...analyticsTranslations,
  category: "Système",

  errors: {
    clearAlone:
      "L'effacement des détails se fait seul : sans statut ni note, avec clearDetails à true.",
    clearNeedsFingerprint:
      "Indiquez chaque groupe par son empreinte. Les détails ne sont jamais effacés par message ni par ID.",
    chooseUpdate: "Choisissez un statut ou saisissez une note de passation.",
    repositoryInternalError: "Une erreur interne s'est produite",
    fetchErrorLogs:
      "Impossible de récupérer les journaux d'erreurs : {{error}}",
    updateErrorLog:
      "Impossible de mettre à jour le statut du journal d'erreurs : {{error}}",
    missingTarget: "Passez fingerprint ou id.",
    idNotUnique:
      "Le préfixe d'id {{id}} correspond à {{count}} lignes. Utilisez l'empreinte ou l'id complet.",
  },

  statusFilter: {
    all: "Tous",
    active: "Non résolues",
    resolved: "Résolus",
  },
  levelFilter: {
    all: "Tous niveaux",
    error: "Erreurs",
    warn: "Avertissements",
  },
  sourceFilter: {
    all: "Toutes sources",
    client: "Navigateur",
    server: "Serveur",
  },
  trendSplit: {
    newVsRecurring: "Nouvelles vs récurrentes",
    level: "Niveau",
    source: "Source",
  },
  sort: {
    windowOccurrences: "Plus d'occurrences sur la période",
    lastSeen: "Vu en dernier",
    firstSeen: "Plus récentes",
    totalOccurrences: "Plus d'occurrences au total",
  },

  get: {
    title: "Journaux d'erreurs",
    titleShort: "Journaux d'erreurs",
    description:
      "Classes d'erreurs avec le nombre exact de non résolues, les occurrences dans le temps, les pires coupables et les utilisateurs touchés. Filtrez par période, statut, niveau, source, endpoint ou texte ; résolvez en un clic.",
    tags: {
      monitoring: "Surveillance",
    },
    fields: {
      group: {
        label: "Regrouper les similaires",
        description:
          "Une ligne par message : les variantes sur différentes routes comptent ensemble",
      },
      status: {
        label: "Statut",
        description: "Filtrer par statut de résolution",
      },
      search: {
        label: "Rechercher une erreur",
        description:
          "Rechercher par message, empreinte ou identifiant du journal",
        placeholder:
          "Rechercher par message, empreinte ou identifiant du journal",
      },
      errorType: {
        label: "Type d'erreur",
        description: "Filtrer par type d'erreur",
        placeholder: "ex. INTERNAL_ERROR",
      },
      level: {
        label: "Niveau",
        description: "Erreurs ou avertissements",
      },
      source: {
        label: "Source",
        description: "Levée dans le navigateur (client log) ou sur le serveur",
      },
      endpoint: {
        label: "Endpoint ou route",
        description:
          "Le chemin d'endpoint, l'alias ou la route de page contient ce texte",
        placeholder: "ex. payment/providers",
      },
      fingerprint: {
        label: "Empreinte",
        description: "Afficher une seule classe d'erreur",
        placeholder: "Empreinte",
      },
      split: {
        label: "Découpage du graphique",
        description: "Comment le graphique des occurrences empile",
      },
      sort: {
        label: "Tri",
        description: "Ordre de la liste",
      },
      limit: {
        label: "Limite",
        description: "Nombre de résultats à renvoyer",
        placeholder: "50",
      },
      offset: {
        label: "Décalage",
        description: "Nombre de résultats à ignorer",
        placeholder: "0",
      },
    },
    response: {
      logs: {
        title: "Entrées du journal d'erreurs",
      },
      totalCount: {
        title: "Nombre total",
      },
      hasMore: {
        title: "Suite disponible",
      },
      unresolvedCount: {
        title: "Non résolues",
      },
      window: {
        title: "Période",
      },
      kpis: {
        title: "Chiffres clés",
      },
      trend: {
        title: "Occurrences dans le temps",
      },
      byEndpoint: {
        title: "Par endpoint",
      },
      historySince: {
        title: "Historique depuis",
      },
    },
    success: {
      title: "Journaux récupérés",
      description: "Les journaux d'erreurs ont été récupérés",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de requête invalides",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Accès refusé",
      },
      notFound: {
        title: "Introuvable",
        description: "Aucun journal trouvé",
      },
      network: {
        title: "Erreur réseau",
        description: "Une erreur réseau s'est produite",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de récupérer les journaux d'erreurs",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      unsavedChanges: {
        titleChanges: "Modifications non enregistrées",
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit de données s'est produit",
      },
    },
  },

  patch: {
    title: "Mettre à jour un journal d'erreurs",
    titleShort: "Mettre à jour le journal",
    description:
      "Résolvez ou rouvrez des groupes d’erreurs, ou enregistrez une note de passation sur un groupe ouvert. Peut aussi effacer définitivement les détails enregistrés d'un groupe.",
    tags: {
      monitoring: "Surveillance",
    },
    fields: {
      clearDetails: {
        label: "Effacer les détails enregistrés",
        description:
          "Supprime les métadonnées, les dernières occurrences et la trace des empreintes indiquées. Irréversible. Les compteurs, dates, niveau, statut et notes restent.",
      },
      clearMessage: {
        label: "Effacer aussi le message",
        description:
          "Avec clearDetails : remplace le message par l'empreinte, si le message contient lui-même un texte privé.",
      },
      handoverNote: {
        label: "Note de passation",
        description:
          "Enregistre une note sur les erreurs ouvertes. Laissez le champ de statut vide.",
      },
      resolutionNote: {
        label: "Note de résolution",
        description:
          "Pourquoi cette résolution est juste : cause, commit du correctif, preuves. Affichée sur la ligne et conservée si l'erreur revient.",
        placeholder:
          "ex. Cause : la relance ignorait Retry-After. Corrigé dans 1b0311f52e.",
      },
      similarTo: {
        label: "Même message que",
        description:
          "Résoudre ou rouvrir chaque classe ayant le même message que cette empreinte",
      },
      fingerprints: {
        label: "Empreintes",
        description:
          "Plusieurs empreintes à la fois (résolution ou réouverture groupée, 200 max.)",
      },
      fingerprint: {
        label: "Empreinte",
        description:
          "L'empreinte du journal d'erreurs (colonne `fingerprint` de la liste). Passez-la, ou l'id.",
        placeholder: "Saisissez l'empreinte",
      },
      id: {
        label: "ID du journal",
        description:
          "L'id de la ligne dans la liste (uuid complet ou ses 8+ premiers caractères). À la place de l'empreinte.",
        placeholder: "ex. c21bd4c7",
      },
      resolved: {
        label: "Résolu",
        description: "true pour résoudre, false pour rouvrir",
      },
    },
    response: {
      detailsCleared: {
        title: "Détails effacés le",
      },
      fingerprint: {
        title: "Empreinte",
      },
      resolved: {
        title: "Résolu",
      },
      affectedRows: {
        title: "Lignes modifiées",
      },
    },
    success: {
      title: "Journal mis à jour",
      description: "Le statut du journal d'erreurs a été mis à jour",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de requête invalides",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Accès refusé",
      },
      notFound: {
        title: "Introuvable",
        description: "Journal d'erreurs introuvable",
      },
      network: {
        title: "Erreur réseau",
        description: "Une erreur réseau s'est produite",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de mettre à jour le journal d'erreurs",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      unsavedChanges: {
        titleChanges: "Modifications non enregistrées",
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit de données s'est produit",
      },
    },
  },

  post: {
    title: "Lancer une analyse du moniteur d'erreurs",
    description:
      "Analyser les messages de chat et les logs du backend à la recherche de motifs d'erreur",
    tags: {
      monitoring: "Surveillance",
    },
    response: {
      errorsFound: "Erreurs trouvées",
      threadsScanned: "Fils analysés",
      scanWindowFrom: "Début de la fenêtre d'analyse",
      scanWindowTo: "Fin de la fenêtre d'analyse",
      patterns: "Motifs d'erreur",
    },
    success: {
      title: "Analyse terminée",
      description: "L'analyse du moniteur d'erreurs est terminée",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Requête invalide",
      },
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Accès refusé",
      },
      notFound: {
        title: "Introuvable",
        description: "Ressource introuvable",
      },
      network: {
        title: "Erreur réseau",
        description: "Une erreur réseau s'est produite",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de lancer l'analyse du moniteur d'erreurs",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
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
  },

  errorMonitor: {
    name: "Moniteur d'erreurs",
    description: "Recherche des motifs d'erreur toutes les 3 heures",
  },

  widget: {
    subtitle:
      "Toutes les erreurs et tous les avertissements, regroupés par classe. Marquez ce qui est corrigé comme résolu ; une récidive le rouvre.",
    kpi: {
      unresolvedInScope: "Non résolues dans cette vue",
      unresolvedAllTimeLink:
        "Toutes les classes non résolues, erreurs et avertissements, depuis le début : {{count}}",
      unresolvedMessages: "{{messages}} messages · {{occurrences}} occurrences",
      unresolvedMatching: "{{count}} non résolues correspondent aux filtres",
      unresolved: "Classes non résolues (total)",
      unresolvedHint: "{{occurrences}} occurrences au total",
      unresolvedOutside: "{{count}} non vues sur cette période",
      occurrences: "Occurrences",
      newClasses: "Nouvelles classes",
      activeClasses: "Classes touchées",
      affectedUsers: "Utilisateurs touchés",
      affectedLeads: "Visiteurs touchés",
    },
    chart: {
      noEndpoint: "Aucun endpoint enregistré",
      emptyFiltered:
        "Aucune occurrence ne correspond à ces filtres sur cette période.",
      trendTitle: "Occurrences",
      trendSubtitle: "Cliquez une barre pour resserrer la période",
      endpointTitle: "Où ça casse",
      endpointSubtitle:
        "Endpoints et routes par occurrences. Cliquez une ligne pour filtrer.",
      endpoint: "Endpoint / route",
      occurrences: "Occurrences",
      classes: "Classes",
      unresolved: "Ouvertes",
      historyNote:
        "Historique quotidien depuis le {{date}}. Les occurrences antérieures ne comptent que dans les totaux.",
      historyNone:
        "Aucun historique quotidien pour l'instant. Les totaux par classe restent exacts.",
    },
    series: {
      new: "Nouvelles",
      recurring: "Récurrentes",
      error: "Erreurs",
      warn: "Avertissements",
      client: "Navigateur",
      server: "Serveur",
    },
    list: {
      viewGroup: "Voir {{count}}",
      noSession: "Sans contexte de session",
      cliNote: "note : {{note}}",
      cliAct:
        "action : vibe update-error-log --fingerprint={{fingerprint}} --resolved={{resolved}}",
      cliStatus: "Statut : {{status}}",
      groupSize: "{{count}} classes",
      resolveGroup: "Tout résoudre ({{count}})",
      reopenGroup: "Tout rouvrir ({{count}})",
      groupHint: "Regroupé par message",
      subtitleGrouped: "{{count}} messages vus sur cette période",
      bulkResolveOf: "Résoudre {{shown}} sur {{total}} correspondantes",
      cliGroup:
        '{{count}} classes. Lister : vibe error-logs --group=false --search="{{search}}" · Toutes : vibe update-error-log --similarTo={{fingerprint}} --resolved=true',
      allClear: "Rien d'ouvert ne correspond à ces filtres.",
      allClearHint: "Effacez les filtres pour voir le reste.",
      similar: "+{{count}} similaires",
      cliFilters:
        "Filtres (les valeurs sont les clés d'enum indiquées) : --range=analytics.range.last7Days --status=statusFilter.all --level=levelFilter.error --source=sourceFilter.server --endpoint=<texte> --search=<texte>. En lot : vibe update-error-log --fingerprints=<a>,<b> --resolved=true",
      more: "+{{count}} de plus",
      doneResolved: "Résolue : {{label}}",
      doneReopened: "Rouverte : {{label}}",
      doneResolvedMany: "{{count}} classes résolues",
      doneReopenedMany: "{{count}} classes rouvertes",
      undo: "Annuler",
      dismiss: "Masquer",
      bulkResolve: "Résoudre les {{count}} affichées",
      bulkConfirm: "Confirmer : résoudre {{count}}",
      cliHits: "{{period}} sur la période / {{total}} au total",
      resolveFailed: "Non enregistré. Réessayez.",
      cliResolve:
        "Action : vibe update-error-log --fingerprint={{fingerprint}} --resolved={{resolved}}",
      cliHint:
        "Résoudre : vibe update-error-log --fingerprint=<fingerprint> --resolved=true. Détail : --fingerprint=<fingerprint>. Page suivante : --offset={{next}}",
      title: "Classes d'erreurs",
      subtitle: "{{count}} vues sur cette période",
      hitsPeriod: "{{count}} sur la période",
      hitsTotal: "{{count}} au total",
      users: "Utilisateurs {{count}}",
      leads: "Visiteurs {{count}}",
      firstSeen: "première {{date}}",
      lastSeen: "dernière {{date}}",
      open: "Détails",
      close: "Masquer",
      focus: "Seulement celle-ci",
      affected: "Utilisateurs touchés",
      affectedLeads: "Visiteurs touchés",
      resolving: "Enregistrement...",
    },
    filter: {
      apply: "Appliquer les filtres",
      more: "Filtres",
      moreCount: "Filtres ({{count}})",
      moreDescription: "Filtrez par statut, gravité ou origine.",
      fingerprint: "Classe",
      endpoint: "Endpoint",
      search: "Recherche",
      errorType: "Type",
      status: "Statut",
      level: "Niveau",
      source: "Source",
    },
    emptyFiltered:
      "Aucun groupe ne correspond. Retirez un filtre et relancez la recherche.",
    emptyActive:
      "Aucun groupe actif. Choisissez « Tous » pour revoir les erreurs résolues.",
    severity: {
      error: "Erreur",
      warning: "Avertissement",
    },
    title: "Journaux d'erreurs",
    loading: "Chargement des journaux...",
    empty: "Aucun journal d'erreurs trouvé",
    header: {
      refresh: "Actualiser",
      runScan: "Lancer l'analyse",
      back: "Retour",
      activeCount: "{{count}} groupes ouverts au total",
    },
    col: {
      message: "Message",
      errorType: "Type d'erreur",
      occurrences: "Occurrences",
      firstSeen: "Première apparition",
      createdAt: "Dernière apparition",
    },
    status: {
      active: "Non résolues",
      resolved: "Résolue",
    },
    action: {
      confirm: "Enregistrer le statut",
      clear: "Effacer les filtres",
      resolve: "Résoudre",
      reopen: "Rouvrir",
    },
    detail: {
      clearDetails: "Effacer les détails enregistrés",
      clearWarning:
        "Supprime les métadonnées, les dernières occurrences et la trace de {{fingerprint}}. C'est irréversible. Les compteurs, dates, statut et notes restent. Les autres groupes au même message gardent leurs détails.",
      clearMessage: "Remplacer aussi le message",
      clearConfirm: "Effacer définitivement",
      clearFailed: "Impossible d'effacer les détails.",
      detailsCleared: "Détails effacés le {{date}} par {{by}}",
      editNote: "Modifier la note de passation",
      saveNote: "Enregistrer la note",
      cancelNote: "Annuler",
      noteFailed: "Impossible d’enregistrer la note.",
      resolution: "Dernière résolution",
      resolutionMeta: "{{date}}, par {{by}}",
      resolvedWithoutNote: "Résolu sans note",
      context: "Contexte de l’erreur",
      stackTrace: "Pile d'appels",
      metadata: "Métadonnées",
      collapse: "Replier",
      resolved: "Résolue",
    },
    source: {
      client: "Navigateur",
      server: "Serveur",
    },
    pagination: {
      matches: "Groupes trouvés : {{count}}",
      info: "Page {{page}} sur {{totalPages}} ({{total}} au total)",
      prev: "Précédent",
      next: "Suivant",
    },
  },
};
