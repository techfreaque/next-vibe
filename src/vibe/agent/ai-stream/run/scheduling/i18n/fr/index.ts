import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Agent en arrière-plan",
  description:
    "Choisissez le fil principal, planifiez une consigne récurrente ou ajoutez une tâche enregistrée à la file.",
  setup: "Configuration",
  setupDescription: "Indiquez main, schedule ou job dans le champ action.",
  threadId: "Identifiant du fil",
  scheduleId: "Identifiant de la planification",
  executionId: "Identifiant de l’exécution",
  failure: "Échec de la configuration",
  failureDescription:
    "Vérifiez les paramètres et votre accès au fil sélectionné.",
  saved: "Enregistré",
  savedDescription:
    "Les paramètres de l’agent en arrière-plan ont été enregistrés.",
};
