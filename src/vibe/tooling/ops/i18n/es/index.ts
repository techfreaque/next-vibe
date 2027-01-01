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
  hosterWork: "Mantenimiento del proveedor",
  hosterQuiet: "Ninguno anunciado",
  release: {
    title: "Despliegue de producción",
    description:
      "Comprueba un commit, actualiza ambos nodos de producción y verifica el despliegue desde ambos puntos de entrada.",
    commit: "Commit",
    mode: "Acción",
    modeDescription:
      "Verifica el despliegue activo, comprueba o despliega un commit, reanuda un despliegue o una reversión a medias, o vuelve a la imagen anterior guardada. La reversión vacía y restaura un nodo cada vez y después verifica ambos. browserTests ejecuta las pruebas de navegador que ninguna versión ejecuta.",
    commitDescription:
      "Commit que se comprueba, despliega o verifica. Para revertir, deja HEAD y se usará la imagen guardada, o indica la versión a la que quieres volver.",
    checked: "El commit superó los controles de despliegue",
    verified: "Se verificaron los dos nodos y puntos de entrada",
    complete: "Despliegue completo",
    blocked: "El despliegue requiere atención",
    includes: "Debe contener",
    includesDescription:
      "Commits que este despliegue debe contener, separados por comas. Se detiene si falta alguno o fue revertido.",
    excludes: "No debe contener",
    excludesDescription:
      "Commits retenidos, separados por comas. El despliegue se detiene si incluye alguno sin revertir.",
    toolCommit: "Commit de la herramienta",
    toolCommitDescription:
      "Despliega con la herramienta de este commit y publica la imagen del otro. No arranca si difieren fuera de src/vibe/tooling.",
    toolCommitDiffers:
      "El commit de la herramienta difiere del commit del despliegue fuera de src/vibe/tooling, o uno de los dos no existe.",
    newMigrations: "Migraciones nuevas",
    newMigrationsDescription:
      "Cuántas migraciones añade este despliegue a la base de datos activa. Si el número no coincide, se detiene y las nombra.",
    held: "Los despliegues están en pausa.",
    commitMissing:
      "Al commit le faltan cambios que este despliegue debe contener:",
    heldCommitPresent: "El commit contiene cambios retenidos:",
    heldCommitUnknown:
      "Estos commits retenidos no están en la rama, así que nada prueba que falte el cambio. Indica sus identificadores actuales:",
    migrationsMissing:
      "La base de datos activa tiene migraciones que faltan en este commit, aplicadas el:",
    migrationsUnexpected:
      "El número de migraciones nuevas no es el esperado. Revísalas e indica cuántas son con --newMigrations:",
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
    pageLimit:
      "{{count}} de los 503 vienen del límite para ráfagas de visitas sin sesión. Recibieron una página que se recarga sola.",
    site: {
      current: "{{site}}: sin cambios, sigue la misma versión",
      shipped: "{{site}}: versión nueva en marcha en S2",
      failed: "{{site}}: el despliegue falló, sigue la versión anterior",
    },
    configMissing: "Configura ambos nodos HA y los comandos de verificación.",
    locked: "Hay otra operación de despliegue en curso.",
    noCheckpoint:
      "No hay ningún despliegue ni reversión guardados para este commit.",
    duringMaintenance: "Desplegar durante los trabajos del proveedor",
    duringMaintenanceDescription:
      "Motivo para seguir aunque la página de estado del proveedor anuncie trabajos en los servidores ahora o en las próximas dos horas. El motivo queda registrado. Si lo dejas vacío, el despliegue se detiene en ese caso.",
    hosterMaintenance:
      'El proveedor trabaja en los servidores ahora o en las próximas dos horas. Vuelve a empezar después o sigue con --duringMaintenance="<motivo>":',
    takeover: "Tomar el control de un despliegue muerto",
    takeoverDescription:
      "Toma el bloqueo del nodo de un despliegue que murió sin liberarlo. Solo funciona si lleva 2 minutos sin dar señales y ninguno de sus pasos sigue activo en el nodo.",
    rollbackNodes: "Nodos de la reversión: {{nodes}}",
    migrationsSince:
      "La base de datos tiene migraciones que esta versión no conoce: {{migrations}}. El código anterior funciona con el esquema nuevo.",
    migrationsUnknown:
      "No se pudo saber si hubo migraciones desde esta versión. Revisa el esquema antes de confiar en el código anterior.",
    nodeUnavailable:
      "No se pudieron leer los contenedores de la aplicación en ambos nodos. Este paso no cambió nada.",
    noRollbackImage:
      "Un nodo no tiene imagen de reversión guardada. Despliega un commit corregido.",
    rollbackIsRunning: "La imagen de reversión guardada ya está en ejecución.",
    rollbackAmbiguous:
      "Los nodos no comparten una versión a la que volver. Indícala con --commit.",
    rollbackChanged:
      "Un nodo ejecuta ahora una imagen ajena a esta reversión. Inicia otra reversión o despliega un commit.",
    rollbackFailed:
      "La reversión se detuvo. Revisa el registro de drenaje y continúa con --mode=resume.",
  },
};
