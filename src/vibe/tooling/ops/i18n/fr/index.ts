import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "État des opérations",
  description:
    "Consultez les tâches ouvertes, les agents de développement, les quotas et les entrées de journal non résolues.",
  read: "Consulter l’état",
  instance: "Instance de production",
  instanceDescription:
    "Laissez ce champ vide pour utiliser l’instance de production configurée.",
  refresh: "Actualiser les quotas",
  refreshDescription:
    "Demandez de nouvelles mesures si les données en cache sont anciennes.",
  snapshot: "État",
  tasks: "Tâches de projet ouvertes",
  agents: "Agents de code et résultats récents",
  quota: "Quotas d’abonnement",
  errors: "Entrées non résolues",
  errorDescription:
    "Comptez les groupes d’erreurs et d’avertissements non résolus sans charger leur contenu.",
  open: "Groupes ouverts",
  recent: "Signalés dans la dernière heure",
  unavailable: "Indisponible",
  local: "Local",
  shown: "{{shown}} sur {{total}} affichés",
  recommendation: "Source suggérée",
  error: "Impossible de consulter les données opérationnelles.",
  deploy: "Révision en production",
  head: "HEAD local",
  deployed: "Révision en cours d’exécution",
  commitsAhead: "Commits depuis le déploiement",
  stale: "Mesure ancienne",
  started: "Démarrage",
  readOnlyQuery: "Requête en lecture seule",
  quotaAge: "Mesure datant de {{hours}} h",
  hosterWork: "Maintenance de l’hébergeur",
  hosterQuiet: "Aucune annoncée",
  release: {
    title: "Déploiement en production",
    description:
      "Contrôlez un commit, mettez à jour les deux nœuds de production et vérifiez le déploiement depuis les deux points d’entrée.",
    commit: "Commit",
    mode: "Action",
    modeDescription:
      "Vérifiez le déploiement en cours, contrôlez ou déployez un commit, reprenez un déploiement ou un retour arrière interrompu, ou revenez à l’image précédente enregistrée. Le retour arrière vide et restaure un nœud à la fois, puis vérifie les deux. browserTests lance les tests navigateur qu’aucune version ne lance.",
    commitDescription:
      "Commit à contrôler, déployer ou vérifier. Pour un retour arrière, laissez HEAD pour utiliser l’image enregistrée ou indiquez la version à rétablir.",
    checked: "Le commit a passé les contrôles de déploiement",
    verified: "Les deux nœuds et points d’entrée ont été vérifiés",
    complete: "Déploiement terminé",
    blocked: "Le déploiement nécessite une intervention",
    includes: "Doit contenir",
    includesDescription:
      "Commits que ce déploiement doit contenir, séparés par des virgules. Il s’arrête si l’un d’eux manque ou a été annulé.",
    excludes: "Ne doit pas contenir",
    excludesDescription:
      "Commits retenus, séparés par des virgules. Le déploiement s’arrête s’il en contient un qui n’a pas été annulé.",
    toolCommit: "Commit de l’outil",
    toolCommitDescription:
      "Déploie avec l’outil de ce commit et livre l’image de l’autre. Refusé si les deux diffèrent hors de src/vibe/tooling.",
    toolCommitDiffers:
      "Le commit de l’outil diffère du commit déployé hors de src/vibe/tooling, ou l’un des deux n’existe pas.",
    newMigrations: "Nouvelles migrations",
    newMigrationsDescription:
      "Nombre de migrations que ce déploiement ajoute à la base en service. Si le nombre diffère, il s’arrête et les nomme.",
    held: "Les déploiements sont suspendus.",
    commitMissing:
      "Il manque au commit des changements que ce déploiement doit contenir :",
    heldCommitPresent: "Le commit contient des changements retenus :",
    heldCommitUnknown:
      "Ces commits retenus ne sont pas sur la branche : rien ne prouve que le changement est absent. Donnez leurs identifiants actuels :",
    migrationsMissing:
      "La base en service a des migrations absentes de ce commit, appliquées le :",
    migrationsUnexpected:
      "Le nombre de nouvelles migrations n’est pas celui attendu. Vérifiez-les, puis indiquez leur nombre avec --newMigrations :",
    nodeMismatch: "Les nœuds actifs ne correspondent pas au commit cible.",
    browserFailed:
      "Le test en navigateur a échoué sur au moins un point d’entrée.",
    edgeReportFailed:
      "Impossible de lire le rapport d’erreurs des points d’entrée.",
    rollFailed: "Le déploiement a échoué. Consultez le journal image-push.",
    interruptedRoll:
      "Le déploiement a démarré. Inspectez les deux nœuds avant de réessayer.",
    browser: "Tests en navigateur réussis · S1 {{s1}} · S2 {{s2}}",
    edge: "Réponses envoyées aux utilisateurs · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    pageLimit:
      "{{count}} des 503 viennent de la limite pour les rafales de visites sans connexion. Elles ont reçu une page qui se recharge toute seule.",
    site: {
      current: "{{site}} : rien n'a changé, la version reste",
      shipped: "{{site}} : nouvelle version en ligne sur S2",
      failed:
        "{{site}} : échec de la mise en production, l'ancienne version tourne toujours",
    },
    configMissing:
      "Configurez les deux nœuds HA et les commandes de vérification.",
    locked: "Une autre opération de déploiement est en cours.",
    noCheckpoint:
      "Aucun déploiement ni retour arrière enregistré pour ce commit.",
    duringMaintenance: "Déployer pendant l’intervention de l’hébergeur",
    duringMaintenanceDescription:
      "Raison de continuer alors que la page d’état de l’hébergeur annonce une intervention sur les serveurs, en cours ou dans les deux heures. La raison est consignée. Champ vide : le déploiement s’arrête dans ce cas.",
    hosterMaintenance:
      'L’hébergeur intervient sur les serveurs maintenant ou dans les deux heures. Relancez ensuite, ou continuez avec --duringMaintenance="<raison>" :',
    takeover: "Reprendre la main sur un déploiement mort",
    takeoverDescription:
      "Récupère le verrou du nœud d’un déploiement mort sans l’avoir libéré. Possible seulement après 2 minutes sans signe de vie et si aucune de ses étapes ne tourne encore sur le nœud.",
    rollbackNodes: "Nœuds concernés par le retour arrière : {{nodes}}",
    migrationsSince:
      "La base contient des migrations inconnues de cette version : {{migrations}}. L’ancien code tourne sur le nouveau schéma.",
    migrationsUnknown:
      "Impossible de savoir si des migrations ont eu lieu depuis cette version. Contrôlez le schéma avant de vous fier à l’ancien code.",
    nodeUnavailable:
      "Impossible de lire les conteneurs de l’application sur les deux nœuds. Cette étape n’a rien modifié.",
    noRollbackImage:
      "Un nœud n’a pas d’image de retour arrière enregistrée. Déployez plutôt un commit corrigé.",
    rollbackIsRunning:
      "L’image de retour arrière enregistrée est déjà en service.",
    rollbackAmbiguous:
      "Les nœuds n’ont pas de version commune à rétablir. Précisez-la avec --commit.",
    rollbackChanged:
      "Un nœud exécute désormais une image étrangère à ce retour arrière. Lancez-en un nouveau ou déployez un commit.",
    rollbackFailed:
      "Le retour arrière s’est arrêté. Consultez le journal de drainage, puis continuez avec --mode=resume.",
  },
};
