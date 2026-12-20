import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "État des partitions d’erreurs",
  description:
    "Affiche les groupes de journaux ouverts par partition et les commits prêts à être déployés d’après les registres.",
  error: "Impossible de lire l’état des partitions d’erreurs.",
  infra: "Infrastructure",
  ai: "IA, fournisseurs et facturation",
  client: "Client",
  rest: "Autres",
  open: "Groupes ouverts",
  recent: "Observés dans la dernière heure",
  partitions: "Partitions",
  registers: "Commits prêts au déploiement",
  unavailable: "Registres indisponibles",
  empty: "Aucun commit prêt au déploiement dans les registres.",
  baseline: "Dernier déploiement enregistré",
  declared: "Entrées READY dans les registres",
};
