import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  overview: {
    title: "Resumen de la memoria",
    description:
      "Lo que se sabe de una persona, por temas, y los últimos archivos usados.",
    topics: "Temas",
    recent: "Documentos recientes",
    guarded: "Protegido",
    documents: "Documentos",
    paths: "Todos los archivos",
  },
  get: {
    title: "Lista de carpetas",
    titleShort: "Lista de archivos",
    description: "Mira lo que hay en una carpeta.",
    dynamicTitle: "Listed {{path}}",
    widget: {
      rootFolder: "Ir a la carpeta principal",
    },
    status: {
      loading: "Listing...",
      done: "Listed",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Camino",
        description:
          "Carpeta a la lista. /ssh → todas las máquinas. /ssh/ <name> / → archivos o monturas. /ssh/ <name> / <mount> / → contenidos de montaje.",
      },
    },
    submitButton: {
      label: "Navega",
      loadingText: "Cargando...",
    },
    emptyState: "Esta carpeta está vacía.",
    response: {
      coverage: { content: "Leído en esta conversación" },
      path: { content: "Camino" },
      entries: {
        name: { content: "Nombre" },
        path: { content: "Camino" },
        nodeType: { text: "Tipo" },
        size: { text: "Tamaño" },
        updatedAt: { content: "Actualizado" },
        lastChange: { content: "Último cambio de" },
        excerpt: { content: "Extracto" },
        pinned: { text: "Fijado" },
        pinFits: { text: "Cabe en el prompt" },
      },
      total: { text: "Total" },
      complete: {
        text: "Completo",
        partial: "Solo se muestran los archivos más recientes",
      },
      writable: { text: "Writable" },
    },
    errors: {
      validation: { title: "Mala entrada", description: "Compruebe el camino" },
      network: {
        title: "Sin conexión",
        description: "No puede llegar al servidor",
      },
      unauthorized: {
        title: "No está atrapado.",
        description: "Inicia sesión primero",
      },
      forbidden: {
        title: "No hay acceso",
        description: "No puedo ver esta carpeta",
      },
      notFound: { title: "No encontrado", description: "La carpeta no existe" },
      server: { title: "Error del servidor", description: "Algo rompió." },
      unknown: { title: "Error", description: "Algo salió mal" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guardar o descartar primero",
      },
      conflict: { title: "Conflicto", description: "Volver a intentar" },
    },
    success: {
      title: "Listed",
      description: "Esto es lo que hay dentro.",
    },
  },
};
