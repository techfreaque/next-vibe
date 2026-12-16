import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "État des opérations",
  description:
    "Consultez les tâches ouvertes, les agents de développement, les quotas et les entrées de journal non résolues.",
  read: "Consulter l’état",
  instance: "Instance des projets et des journaux",
  instanceDescription: "Laissez ce champ vide pour interroger cette instance.",
  refresh: "Actualiser les quotas",
  refreshDescription:
    "Demandez de nouvelles mesures si les données en cache sont anciennes.",
  snapshot: "État",
  tasks: "Tâches de projet ouvertes",
  agents: "Agents de développement actifs",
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
  deploy: "Révision déployée",
  head: "HEAD local",
  deployed: "Déploiement vérifié",
  commitsAhead: "Commits depuis le déploiement",
  stale: "Mesure ancienne",
};
