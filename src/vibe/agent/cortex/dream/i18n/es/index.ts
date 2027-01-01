import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Qué hizo la última revisión de memoria",
    titleShort: "Última revisión de memoria",
    description:
      "Qué leyó y cambió la IA en tus recuerdos la última vez. Puedes deshacerlo.",
    tags: { cortex: "Cortex" },
    status: { loading: "Cargando...", done: "Cargado" },
    response: { last: { content: "Última ejecución" } },
    none: "Todavía ninguna revisión de memoria ha leído nada.",
    errors: {
      validation: {
        title: "Error de validación",
        description: "No se pudo cargar la última revisión de memoria.",
      },
      network: {
        title: "Error de red",
        description: "No se pudo cargar la última revisión de memoria.",
      },
      unauthorized: {
        title: "No autorizado",
        description: "No se pudo cargar la última revisión de memoria.",
      },
      forbidden: {
        title: "Prohibido",
        description: "No se pudo cargar la última revisión de memoria.",
      },
      notFound: {
        title: "No encontrado",
        description: "No se pudo cargar la última revisión de memoria.",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo cargar la última revisión de memoria.",
      },
      unknown: {
        title: "Error desconocido",
        description: "No se pudo cargar la última revisión de memoria.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "No se pudo cargar la última revisión de memoria.",
      },
      conflict: {
        title: "Conflicto",
        description: "No se pudo cargar la última revisión de memoria.",
      },
    },
    success: {
      title: "Cargado",
      description:
        "Qué leyó y cambió la IA en tus recuerdos la última vez. Puedes deshacerlo.",
    },
  },
  post: {
    title: "Ordenar los recuerdos",
    titleShort: "Revisión de memoria",
    description:
      "Lee lo nuevo en los chats y archivos de la persona y pone al día sus recuerdos. Funciona como su tarea programada.",
    favoriteId: "Favorito con el modelo",
    subFolderId: "Carpeta para los chats de la revisión",
    text: "Lo que contó",
    creditCost: "Créditos gastados",
    memoryRun: "Lo que leyó y cambió",
    failed: "La revisión de memoria no terminó.",
    taskOnly:
      "Una revisión de memoria solo empieza desde su tarea: a su hora o cuando ejecutas la tarea tú mismo.",
    done: "Revisión de memoria terminada",
  },
};
