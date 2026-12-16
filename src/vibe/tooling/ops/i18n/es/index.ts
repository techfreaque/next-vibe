import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Estado operativo",
  description:
    "Consulta las tareas abiertas, los agentes de programación, las cuotas y las incidencias pendientes en una revisión.",
  read: "Consultar estado",
  instance: "Instancia de Proyectos y registros",
  instanceDescription: "Déjalo vacío para consultar esta instancia.",
  refresh: "Actualizar cuotas",
  refreshDescription:
    "Solicita mediciones nuevas si los datos guardados están desactualizados.",
  snapshot: "Estado",
  tasks: "Tareas abiertas de Proyectos",
  agents: "Agentes de programación activos",
  quota: "Cuotas de suscripción",
  errors: "Incidencias pendientes",
  errorDescription:
    "Cuenta los grupos de errores y avisos pendientes sin cargar su contenido.",
  open: "Grupos pendientes",
  recent: "Detectados en la última hora",
  unavailable: "No disponible",
  local: "Local",
  shown: "Se muestran {{shown}} de {{total}}",
  recommendation: "Fuente sugerida",
  error: "No se pudieron consultar los datos operativos.",
  deploy: "Revisión desplegada",
  head: "HEAD local",
  deployed: "Despliegue verificado",
  commitsAhead: "Commits posteriores al despliegue",
  stale: "Medición desactualizada",
};
