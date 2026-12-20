import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Mensajes",
  },
  config: {
    folders: {
      private: "Chats privados",
      shared: "Chats compartidos",
      public: "Charlas públicas",
      incognito: "Incognito Chats",
      background: "Temas de fondo",
      remote: "Chates remotos",
    },
  },
  get: {
    title: "Consigue Sendero de Conversación",
    titleShort: "Sendero del mensaje",
    description:
      "Recuperar mensajes siguiendo un camino de conversación específico",
    container: {
      title: "Camino de Conversación",
      description: "Mensajes en una sucursal de conversación seleccionada",
    },
    threadId: {
      label: "ID del hilo",
      description: "ID del hilo para recuperar el camino de",
    },
    rootFolderId: {
      label: "Carpeta raíz",
      description:
        "Carpeta de raíz del hilo (utilizada para la routa del cliente)",
    },
    leafMessageId: {
      label: "Mensaje de la hoja ID",
      description:
        "ID del mensaje de hoja (deepest) para mostrar el camino. Omitir por última vez.",
    },
    before: {
      label: "Antes del Mensaje ID",
      description:
        "Historia del cargamento se hundió antes de este mensaje ID (paginación basada en el precursor)",
    },
    response: {
      title: "Mensajes de Sendero",
      description: "Mensajes en el camino de conversación",
      messages: {
        message: {
          title: "Mensaje",
          id: {
            content: "Mensaje ID",
          },
          threadId: {
            content: "ID del hilo",
          },
          role: {
            content: "Función",
          },
          content: {
            content: "Contenido",
          },
          parentId: {
            content: "Mensaje de Padre ID",
          },
          sequenceId: {
            content: "Secuencia ID",
          },
          authorId: {
            content: "Autor ID",
          },
          authorName: {
            content: "Nombre del autor",
          },
          isAI: {
            content: "Es AI",
          },
          model: {
            content: "Modelo",
          },
          skill: {
            content: "Habilidad",
          },
          errorType: {
            content: "Tipo de error",
          },
          errorMessage: {
            content: "Mensaje de error",
          },
          errorCode: {
            content: "Código de error",
          },
          metadata: {
            content: "Metadatos",
          },
          upvotes: {
            content: "Votos positivos",
          },
          downvotes: {
            content: "Votos negativos",
          },
          searchVector: {
            content: "Vector de búsqueda",
          },
          createdAt: {
            content: "Creado en",
          },
          updatedAt: {
            content: "Actualizado en",
          },
        },
      },
      hasOlderHistory: {
        content: "Historia más vieja",
      },
      hasNewerMessages: {
        content: "Mensajes más recientes",
      },
      resolvedLeafMessageId: {
        content: "Mensaje resuelto ID",
      },
      oldestLoadedMessageId: {
        content: "Mensaje más antiguo cargado ID",
      },
      compactionBoundaryId: {
        content: "Compactación Boundary ID",
      },
      newerChunkAnchorId: {
        content: "ID de anclaje del bloque más reciente",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Debes iniciar sesión para ver las rutas de conversación",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para ver este camino de conversación",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la conversación",
      },
      server: {
        title: "Error del servidor",
        description: "Se produjo un error de servidor interno",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
      threadNotFound: {
        title: "Hilo no encontrado",
        description: "El hilo especificado no existe",
      },
      noRootMessage: {
        title: "Mensaje sin raíz",
        description: "El hilo no tiene ningún mensaje raíz",
      },
      getFailed: {
        title: "¡Apártate!",
        description: "No se pudo obtener la ruta de conversación",
      },
    },
    success: {
      title: "Operación completada",
      description: "Ruta de conversación recuperada con éxito",
    },
  },
};
