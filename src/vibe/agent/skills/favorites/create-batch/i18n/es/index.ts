import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favoritos",
  },
  post: {
    title: "Añadir favoritos",
    titleShort: "Añadir",
    description: "Añade varios favoritos en una sola petición",
    favorites: {
      label: "Favoritos",
      description:
        "Una entrada por favorito: ID de skill o skill__variante y elección de modelos opcional",
    },
    errors: {
      validation: {
        title: "Petición no válida",
        description: "Revisa los favoritos e inténtalo de nuevo",
      },
      network: {
        title: "Error de conexión",
        description: "No se añadieron tus favoritos. Inténtalo de nuevo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para añadir favoritos",
      },
      forbidden: {
        title: "Sin permiso",
        description: "No puedes añadir estos favoritos",
      },
      notFound: {
        title: "Skill no encontrada",
        description: "Una de estas skills ya no existe",
      },
      server: {
        title: "Algo salió mal",
        description: "No se añadieron tus favoritos. Inténtalo de nuevo",
      },
      unknown: {
        title: "Error inesperado",
        description: "Pasó algo inesperado. Inténtalo de nuevo",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tus cambios aún no están guardados",
      },
      conflict: {
        title: "Ya añadidos",
        description: "Estos favoritos cambiaron. Recarga e inténtalo de nuevo",
      },
    },
    widget: {
      submit: "Añadir favoritos",
      summary: "{{created}} añadidos, {{failed}} sin añadir",
      created: "Añadidos",
      failed: "Sin añadir",
    },
    success: {
      title: "Favoritos añadidos",
      description: "Tus favoritos ya están en el selector",
    },
  },
};
