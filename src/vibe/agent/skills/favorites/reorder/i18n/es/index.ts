import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favoritos",
  },
  post: {
    title: "Reorder Favoritos",
    titleShort: "Reordenado",
    description: "Actualiza el orden de tus configuraciones favoritas",
    positions: {
      label: "Posiciones",
    },
    errors: {
      validation: {
        title: "Orden inválida",
        description: "Comprueba el orden indicado e inténtalo de nuevo",
      },
      network: {
        title: "Error de conexión",
        description: "No se pudo guardar el nuevo orden. Inténtalo de nuevo",
      },
      unauthorized: {
        title: "Inicia sesión para continuar",
        description: "Inicia sesión para reordenar tus favoritos",
      },
      forbidden: {
        title: "Permiso denegado",
        description: "No tienes permiso para reordenar favoritos",
      },
      notFound: {
        title: "No se encontraron",
        description: "No pudimos encontrar tus favoritos para reordenar",
      },
      server: {
        title: "Algo que estaba mal.",
        description: "No pudimos guardar el nuevo orden. Inténtalo de nuevo",
      },
      unknown: {
        title: "Error inesperado",
        description: "Ocurrió un error inesperado. Inténtalo de nuevo",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tus cambios aún no han sido salvados.",
      },
      conflict: {
        title: "Conflicto de orden",
        description: "El orden cambió. Recarga la página e inténtalo de nuevo",
      },
    },
    success: {
      title: "Orden guardada",
      description: "Tus favoritos han sido reordenados con éxito",
    },
  },
};
