import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Estado operativo",
  description:
    "Consulta las tareas abiertas, los agentes de programación, las cuotas y las incidencias pendientes en una revisión.",
  read: "Consultar estado",
  instance: "Instancia de producción",
  instanceDescription:
    "Si se deja en blanco, se usa la instancia de producción configurada.",
  refresh: "Actualizar cuotas",
  refreshDescription:
    "Solicita mediciones nuevas si los datos guardados están desactualizados.",
  snapshot: "Estado",
  tasks: "Tareas abiertas de Proyectos",
  agents: "Agentes de programación y resultados recientes",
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
  deploy: "Revisión en producción",
  head: "HEAD local",
  deployed: "Revisión en ejecución",
  commitsAhead: "Commits posteriores al despliegue",
  stale: "Medición desactualizada",
  started: "Inicio",
  readOnlyQuery: "Consulta de solo lectura",
  quotaAge: "Medición de hace {{hours}} h",
};
