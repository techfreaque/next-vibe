import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cortex",
  backToChat: "Volver al chat",
  description:
    "Explora, edita o elimina los archivos persistentes, documentos, hilos y skills de tu IA.",
  openFullPage: "Abrir página completa",
  signIn: {
    title: "Tu IA recuerda, en cuanto te conoce.",
    description:
      "Cortex es la memoria de tu IA en todos tus chats. Inicia sesión para ver lo que sabe y darle forma.",
    logIn: "Iniciar sesión",
    signUp: "Crear cuenta gratis",
  },
  modal: {
    title: "Cortex",
    description: "Explora y gestiona la memoria persistente de tu IA.",
  },
  workspace: {
    explorer: "Explorador",
    searchTab: "Buscar",
    filterPlaceholder: "Filtrar por nombre de archivo",
    refresh: "Actualizar",
    loading: "Cargando",
    emptyFolder: "Carpeta vacía",
    loadFailed: "No se pudo cargar la carpeta",
    retry: "Reintentar",
    noFilterMatch:
      "Ningún archivo cargado coincide. Abre más carpetas o busca en el contenido.",
    showTree: "Mostrar árbol de archivos",
    hideTree: "Ocultar árbol de archivos",
    quickOpen: "Ir a archivo",
    quickOpenPlaceholder: "Escribe un nombre de archivo",
    quickOpenEmpty: "No se encontró ningún archivo",
    quickOpenOpenFiles: "Archivos abiertos",
    quickOpenFiles: "Archivos",
    quickOpenSearch: 'Buscar "{{query}}" en el contenido',
    emptyTitle: "Ningún archivo abierto",
    emptyMessage:
      "Elige un archivo del árbol o pulsa {{shortcut}} para saltar a uno.",
    save: "Guardar",
    saving: "Guardando",
    saveFailed: "No guardado: {{message}}",
    readOnly: "Solo lectura",
    readOnlyHint: "Sale de tus chats, habilidades o tareas. Cámbialo allí.",
    unsaved: "Cambios sin guardar",
    closeTab: "Cerrar {{name}}",
    discardTitle: "¿Descartar los cambios en {{name}}?",
    discardMessage: "Perderás todo lo escrito desde el último guardado.",
    discard: "Descartar",
    keepEditing: "Seguir editando",
    stats: "{{lines}} líneas, {{size}}",
    history: "Historial",
    closeHistory: "Cerrar historial",
    restoreDiff: "Lo que una restauración cambia en el archivo actual",
    changeDiff: "Lo que hizo este cambio",
    noDiff: "Sin diferencias",
    diffTruncated: "Diff largo, recortado.",
    unsavedBeforeRestore:
      "Guarda o descarta tus cambios antes de restaurar una versión.",
    searchPlaceholder: "Buscar en nombres y contenido",
    searchHint:
      "Pulsa Intro para buscar. Encuentra nombres de archivo y texto.",
    searchNoResults: "Sin resultados",
    searchFailed: "La búsqueda falló: {{message}}",
    fileFailed: "No se pudo abrir el archivo",
  },
};
