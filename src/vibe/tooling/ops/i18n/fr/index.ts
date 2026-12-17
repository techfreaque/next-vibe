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
  release: {
    title: "Déploiement en production",
    description:
      "Contrôlez un commit, mettez à jour les deux nœuds de production et vérifiez le déploiement depuis les deux points d’entrée.",
    commit: "Commit",
    mode: "Action",
    modeDescription:
      "Vérifiez le déploiement en cours, contrôlez ou déployez un commit, ou reprenez la vérification.",
    checked: "Le commit a passé les contrôles de déploiement",
    verified: "Les deux nœuds et points d’entrée ont été vérifiés",
    complete: "Déploiement terminé",
    blocked: "Le déploiement nécessite une intervention",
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
    configMissing:
      "Configurez les deux nœuds HA et les commandes de vérification.",
    locked: "Une autre opération de déploiement est en cours.",
    noCheckpoint: "Aucun déploiement enregistré pour ce commit.",
  },
};
