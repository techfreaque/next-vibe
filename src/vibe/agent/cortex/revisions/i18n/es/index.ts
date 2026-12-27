import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "IA",
      user: "Usuario",
      background: "Tarea en segundo plano",
      sync: "Sincronización",
    },
    operation: {
      edit: "Edición",
      write: "Escritura",
      revert: "Deshacer",
      restore: "Restauración",
      create: "Creación",
      delete: "Borrado",
      move: "Traslado",
      protect: "Protección",
      pin: "Fijar",
      unpin: "Desfijar",
    },
  },
  fields: {
    path: {
      label: "Archivo",
      description:
        "Ruta del archivo en Cortex, p. ej. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Versión",
      description: "revisionId de una entrada de cortex-history",
    },
    beforeChange: {
      label: "Versión anterior a este cambio",
      description:
        "Restaura el contenido de justo antes de este cambio en lugar del de justo después",
    },
  },
  response: {
    path: { content: "Archivo" },
    fileExists: { text: "El archivo existe" },
    total: { text: "Versiones" },
    revisions: { content: "Versiones" },
    revisionId: { content: "Versión" },
    createdAt: { content: "Cambiado" },
    source: { content: "Cambiado por" },
    operation: { content: "Herramienta" },
    added: { content: "Líneas añadidas" },
    removed: { content: "Líneas quitadas" },
    size: { content: "Tamaño" },
    isCurrent: { text: "Versión actual" },
    content: { content: "Contenido de esta versión" },
    changeDiff: { content: "Qué hizo este cambio" },
    currentDiff: { content: "Qué cambiaría al restaurar" },
    changed: { text: "Restaurado" },
    newRevisionId: { content: "Versión para deshacer" },
    updatedAt: { content: "Actualizado" },
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description:
        "Indica una ruta de archivo de Cortex o un revisionId de cortex-history",
    },
    network: { title: "Sin conexión", description: "No se llega al servidor" },
    unauthorized: {
      title: "Sin sesión",
      description: "Inicia sesión primero",
    },
    forbidden: {
      title: "Sin acceso",
      description: "No puedes cambiar este archivo",
    },
    notFound: {
      title: "Versión no encontrada",
      description: "Esta versión ya no está guardada",
    },
    revisionNotFound:
      "Esta versión ya no está guardada. Solo guardamos los últimos {{perFile}} cambios por archivo. Mira en cortex-history lo que queda.",
    server: {
      title: "Error del servidor",
      description: "No se pudo cargar el historial",
    },
    unknown: { title: "Error", description: "Algo salió mal" },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero",
    },
    conflict: {
      title: "Conflicto",
      description:
        "El archivo cambió mientras se restauraba. Inténtalo de nuevo.",
    },
  },
  list: {
    title: "Historial del archivo",
    titleShort: "Historial",
    description:
      "Lista las versiones guardadas de un archivo de Cortex, de la más nueva a la más antigua. Cada entrada es un cambio: cuándo ocurrió, quién lo hizo (IA o usuario), con qué herramienta (edit, write, revert, restore), cuántas líneas añadió y quitó, y si coincide con el archivo actual. cortex-revision muestra una versión y su diff frente al archivo actual; cortex-restore la recupera. Se guardan los últimos 20 cambios por archivo.",
    dynamicTitle: "Historial de {{path}}",
    status: {
      loading: "Cargando historial...",
      done: "Historial",
    },
    submitButton: {
      label: "Ver historial",
      loadingText: "Cargando...",
    },
    success: {
      title: "Historial cargado",
      description: "Versiones guardadas del archivo",
    },
  },
  view: {
    title: "Versión del archivo",
    titleShort: "Versión",
    description:
      "Muestra una versión guardada de un archivo de Cortex: su contenido completo, qué hizo ese cambio (diff de antes a después) y en qué se diferencia del archivo actual (currentDiff es justo lo que aplicaría cortex-restore). El revisionId sale de cortex-history.",
    dynamicTitle: "Versión de {{path}}",
    status: {
      loading: "Cargando versión...",
      done: "Versión",
    },
    submitButton: {
      label: "Ver versión",
      loadingText: "Cargando...",
    },
    success: {
      title: "Versión cargada",
      description: "Versión guardada con sus diffs",
    },
  },
  restore: {
    title: "Restaurar versión",
    titleShort: "Restaurar",
    description:
      "Recupera una versión guardada de un archivo de Cortex: el contenido de justo después de ese cambio pasa a ser el contenido actual. Con beforeChange en true vuelve en cambio el contenido de justo antes, lo que deshace ese cambio y todo lo que vino después. Si el archivo se borró, se vuelve a crear. La restauración se guarda como versión nueva, así que se puede deshacer: vuelve a llamar con el newRevisionId devuelto y beforeChange en true. El revisionId sale de cortex-history.",
    dynamicTitle: "{{path}} restaurado",
    status: {
      loading: "Restaurando...",
      done: "Restaurado",
    },
    submitButton: {
      label: "Restaurar",
      loadingText: "Restaurando...",
    },
    success: {
      title: "Versión restaurada",
      description: "El archivo tiene el contenido restaurado",
    },
  },
  widget: {
    versionTitle: "Versión del {{date}}",
    emptyTitle: "Aún no hay versiones guardadas",
    emptyMessage:
      "Aquí aparece cada cambio de este archivo. Se guardan los últimos {{perFile}} por archivo.",
    fileGone:
      "Este archivo ya no existe. Al restaurar una versión se vuelve a crear.",
    current: "Actual",
    byAi: "Cambiado por la IA",
    byUser: "Cambiado por ti",
    byBackground: "Cambiado por una tarea en segundo plano",
    bySync: "Sincronizado desde otro dispositivo",
    view: "Ver",
    restore: "Restaurar",
    restoreBefore: "Restaurar la versión anterior a este cambio",
    restoring: "Restaurando...",
    restored:
      "Restaurado. El contenido anterior queda guardado como versión nueva.",
    alreadyCurrent:
      "Nada que restaurar. El archivo ya tiene exactamente este contenido.",
    undo: "Deshacer restauración",
    undone: "Restauración deshecha.",
    sameAsCurrent: "Esta versión coincide con el archivo actual.",
    showContent: "Mostrar contenido",
    hideContent: "Ocultar contenido",
    emptyContent: "Archivo vacío",
    confirmTitle: "¿Restaurar esta versión?",
    confirmDescription:
      "{{path}} recupera el contenido del {{date}}. El contenido actual queda guardado como versión, así que puedes deshacerlo.",
    confirmBeforeTitle: "¿Restaurar la versión anterior a este cambio?",
    confirmBeforeDescription:
      "{{path}} vuelve a como estaba justo antes del cambio del {{date}}. El contenido actual queda guardado como versión, así que puedes deshacerlo.",
    confirmCancel: "Mantener el archivo actual",
    confirmProceed: "Restaurar",
  },
};
