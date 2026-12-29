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
      write: "Edición",
      revert: "Reversión",
      restore: "Restauración",
      create: "Creación",
      delete: "Borrado",
      move: "Traslado",
      protect: "Protección",
      pin: "Ahora es una regla",
      unpin: "Ya no es una regla",
    },
  },
  fields: {
    onlyChange: {
      label: "Solo un cambio",
      description:
        "El changeId que quieres ver. Déjalo vacío para los últimos cambios",
    },
    changeId: {
      label: "Cambio",
      description:
        "Déjalo vacío para deshacer lo último que cambió este chat. Para lo demás, el changeId de cortex-changes",
    },
    limit: {
      label: "Cantidad",
      description: "Cuántas entradas mostrar, primero las más recientes",
    },
    everything: {
      label: "Todo",
      description: "Eliminar para siempre todo lo que hay en la papelera",
    },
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
    title: { content: "Nombre" },
    changeId: { content: "Cambio" },
    chatTitle: { content: "Chat" },
    taskName: { content: "Tarea" },
    fileCount: { content: "Archivos" },
    previousPath: { content: "Antes" },
    reason: { content: "Motivo" },
    undoId: { content: "Deshacer esto" },
    deletedAt: { content: "Eliminado" },
    deletedTotal: { text: "En la papelera" },
    erased: { text: "Eliminados para siempre" },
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
    firstChange: { content: "Primeras palabras cambiadas" },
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
    changeNotFound:
      "Este cambio ya no está guardado. cortex-changes muestra lo que se puede deshacer.",
    notInTrash: "Este archivo no está en la papelera.",
    chooseTrash:
      "Indica el revisionId de un archivo eliminado, o everything true para vaciar la papelera.",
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
      "Lista las versiones guardadas de un archivo de Cortex, de la más nueva a la más antigua. Cada entrada es un cambio: cuándo ocurrió, quién lo hizo (IA o usuario), con qué herramienta (edit, write, revert, restore), cuántas líneas añadió y quitó, y si coincide con el archivo actual. cortex-revision muestra una versión y su diff frente al archivo actual; cortex-restore la recupera. Se guardan los últimos 100 cambios por archivo.",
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
  changes: {
    title: "Cambios recientes",
    titleShort: "Cambios",
    description:
      "Muestra lo que ha cambiado hace poco en los archivos del usuario, primero lo más reciente, con una entrada por petición: todo lo que hizo el asistente por un mensaje, con su chat y lo que pasó con cada archivo (creado, editado, movido, eliminado). Para revertir una petición entera, pasa su changeId a cortex-undo. Para las versiones de un archivo, usa cortex-history.",
    status: { loading: "Cargando cambios...", done: "Cambios" },
    submitButton: { label: "Ver cambios", loadingText: "Cargando..." },
    success: {
      title: "Cambios cargados",
      description: "Lo último que ha cambiado",
    },
  },
  undo: {
    title: "Deshacer una petición",
    titleShort: "Deshacer",
    description:
      "Revierte todo lo que una petición cambió en los archivos del usuario: los editados recuperan su texto, los eliminados vuelven, los movidos regresan a su sitio y los nuevos van a la papelera. Si un archivo volvió a cambiar después, se queda como está y se indica el motivo. La protección no cambia. Con el undoId devuelto también se puede deshacer esto. Sin changeId se deshace lo último que cambió este chat; para lo demás, el changeId está en cortex-changes.",
    status: { loading: "Deshaciendo...", done: "Deshecho" },
    submitButton: { label: "Deshacer", loadingText: "Deshaciendo..." },
    success: {
      title: "Deshecho",
      description: "Los archivos están como antes",
    },
    changedSince:
      "Ha vuelto a cambiar desde entonces, así que se queda como está. Con cortex-history puedes recuperar una versión concreta.",
  },
  trash: {
    title: "Papelera",
    titleShort: "Papelera",
    description:
      "Muestra los archivos eliminados del usuario, primero los más recientes. El texto se conserva aquí hasta que el usuario lo elimina para siempre. Para recuperar uno, llama a cortex-restore con su revisionId y beforeChange true.",
    status: { loading: "Cargando papelera...", done: "Papelera" },
    submitButton: { label: "Ver papelera", loadingText: "Cargando..." },
    success: { title: "Papelera cargada", description: "Archivos eliminados" },
  },
  trashDelete: {
    title: "Eliminar para siempre",
    titleShort: "Eliminar para siempre",
    description:
      "Elimina para siempre un archivo de la papelera, o todo su contenido, con todas las versiones guardadas. No se puede deshacer.",
    status: { loading: "Eliminando...", done: "Eliminado para siempre" },
    submitButton: {
      label: "Eliminar para siempre",
      loadingText: "Eliminando...",
    },
    success: {
      title: "Eliminado para siempre",
      description: "Los archivos y sus versiones ya no existen",
    },
  },
  widget: {
    askedUndo: "Estos archivos vuelven a estar como antes.",
    noChangesTitle: "Aún no hay cambios",
    noChangesMessage:
      "Cuando tú o el asistente cambiéis un archivo, aparecerá aquí.",
    oneChange: "Cambiado fuera de un chat",
    moreFiles: "y {{count}} más",
    undoChange: "Deshacer",
    undoFiles: "Deshacer en los {{count}} archivos",
    undoUndo: "Volver a aplicar los cambios",
    undoneFiles: "Como estaban antes",
    nothingToUndo:
      "No hay nada que deshacer. Los archivos ya están como antes.",
    leftFiles: "Se quedan como están",
    confirmUndoTitle: "¿Deshacer todo lo de esta petición?",
    confirmUndoDescription:
      "Todos los archivos que cambió vuelven a estar como antes. Los que han cambiado después se quedan como están. Esto también se puede deshacer.",
    cancel: "Cancelar",
    deleteForGood: "Eliminar para siempre",
    emptyTrash: "Vaciar papelera",
    confirmEraseTitle: "¿Eliminar este archivo para siempre?",
    confirmEraseDescription:
      "{{path}} y todas sus versiones desaparecerán. No hay vuelta atrás.",
    confirmEmptyTitle: "¿Vaciar la papelera?",
    confirmEmptyDescription:
      "Todos los archivos eliminados y sus versiones desaparecerán. No hay vuelta atrás.",
    trashEmptyTitle: "La papelera está vacía",
    trashEmptyMessage:
      "Los archivos eliminados se quedan aquí hasta que los elimines para siempre.",
    versionTitle: "Versión del {{date}}",
    emptyTitle: "Aún no hay versiones guardadas",
    emptyMessage:
      "Aquí aparece cada cambio de este archivo. Se guardan los últimos {{perFile}} por archivo.",
    fileGone:
      "Este archivo ya no existe. Al restaurar una versión se vuelve a crear.",
    current: "Actual",
    renamed: "Cambio de nombre",
    byAi: "Cambiado por la IA",
    byUser: "Cambiado por ti",
    byBackground: "Cambiado por tu IA por su cuenta",
    earlierChanges: "Cambios anteriores en este archivo: {{count}}",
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
    failedTitle: "{{name}}: no se ha podido cargar",
    failedText: "Tus archivos no se han visto afectados.",
    retry: "Reintentar",
  },
};
