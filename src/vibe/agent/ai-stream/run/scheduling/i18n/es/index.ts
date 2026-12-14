import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Agente en segundo plano",
  description:
    "Elige el hilo principal, programa una instrucción recurrente o pon en cola una tarea registrada.",
  setup: "Configuración",
  setupDescription: "Indica main, schedule o job en el campo action.",
  threadId: "ID del hilo",
  scheduleId: "ID de la programación",
  executionId: "ID de ejecución",
  failure: "No se pudo guardar la configuración",
  failureDescription:
    "Revisa la configuración y el acceso al hilo seleccionado.",
  saved: "Guardado",
  savedDescription: "Se guardó la configuración del agente en segundo plano.",
};
