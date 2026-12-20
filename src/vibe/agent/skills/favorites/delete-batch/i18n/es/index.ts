import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favoritos",
  },
  post: {
    title: "Quitar los favoritos",
    titleShort: "Retirar",
    description: "Quitar varios favoritos en una sola vez",
    ids: {
      label: "IDs favoritas",
    },
    errors: {
      validation: {
        title: "Solicitud inválida",
        description: "Comprueba qué estás eliminando e inténtalo de nuevo",
      },
      network: {
        title: "Error de conexión",
        description:
          "No se pudieron eliminar los favoritos. Inténtalo de nuevo",
      },
      unauthorized: {
        title: "Inicia sesión para continuar",
        description: "Inicia sesión para eliminar tus favoritos",
      },
      forbidden: {
        title: "Permiso denegado",
        description: "No tienes permiso para quitar estos favoritos",
      },
      notFound: {
        title: "No se encontraron",
        description: "No pudimos encontrar los favoritos para eliminar",
      },
      server: {
        title: "Algo que estaba mal.",
        description: "No pudimos eliminar tus favoritos. Inténtalo de nuevo",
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
        title: "Conflicto de eliminación",
        description:
          "Estos favoritos cambiaron. Recarga la página e inténtalo de nuevo",
      },
    },
    widget: {
      submit: "Quitar favoritos",
    },
    success: {
      title: "Favoritos Quitados",
      description: "Los favoritos seleccionados han sido eliminados",
    },
  },
};
