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
  release: {
    title: "Despliegue de producción",
    description:
      "Comprueba un commit, actualiza ambos nodos de producción y verifica el despliegue desde ambos puntos de entrada.",
    commit: "Commit",
    mode: "Acción",
    modeDescription:
      "Verifica el despliegue activo, comprueba un commit, despliega o reanuda la verificación.",
    checked: "El commit superó los controles de despliegue",
    verified: "Se verificaron los dos nodos y puntos de entrada",
    complete: "Despliegue completo",
    blocked: "El despliegue requiere atención",
    nodeMismatch: "Los nodos activos no coinciden con el commit objetivo.",
    browserFailed:
      "Falló la prueba de navegador en al menos un punto de entrada.",
    edgeReportFailed:
      "No se pudo leer el informe de errores de los puntos de entrada.",
    rollFailed: "Falló el despliegue. Consulta el registro de image-push.",
    interruptedRoll:
      "El despliegue se inició. Inspecciona ambos nodos antes de reintentar.",
    browser: "Pruebas de navegador superadas · S1 {{s1}} · S2 {{s2}}",
    edge: "Respuestas a usuarios · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    configMissing: "Configura ambos nodos HA y los comandos de verificación.",
    locked: "Hay otra operación de despliegue en curso.",
    noCheckpoint: "No hay un despliegue guardado para este commit.",
  },
};
