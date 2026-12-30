import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "État du déploiement",
  description:
    "Affiche les révisions actives, les commits en attente, la progression du déploiement et les résultats des tests navigateur.",
  error: "Impossible de lire l’état du déploiement.",
  revision: "Révision en cours",
  head: "HEAD local",
  nodes: "Nœuds de production",
  activity: "Activité de déploiement locale",
  smoke: "Résultats enregistrés des tests navigateur",
  s1: "S1",
  s2: "S2",
  unavailable: "Indisponible",
  pending: "Commits en attente",
  target: "Révision cible",
  checked: "Vérifié à",
  passed: "Réussi",
  failed: "Échoué",
  gate: "Vérifications avant déploiement en cours",
  testsRunning: "Tests de la version en cours",
  push: "Construction ou envoi de l’image en cours",
  running: "Processus de déploiement en cours",
  idle: "Aucun processus de déploiement sur cet hôte",
  smokeRunning: "Tests navigateur en cours",
};
