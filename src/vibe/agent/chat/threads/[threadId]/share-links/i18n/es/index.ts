import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    sharing: "Compartir",
  },
  // Top-level keys used across methods
  empty: "", // For hidden/internal fields
  linkId: {
    label: "Enlace ID",
  },
  label: {
    label: "Etiqueta",
    description: "Etiquetas opcionales para identificar este enlace",
    placeholder: "Escribe una etiqueta para este enlace compartido",
  },
  allowPosting: {
    label: "Permitir la publicación",
    description:
      "No disponible: un enlace para compartir es solo de lectura. Déjalo desactivado.",
  },
  requireAuth: {
    label: "Requerir autenticación",
    description:
      "Solicitar a los usuarios que se inscriban para acceder a este enlace",
  },
  shareLink: {
    label: "Etiqueta",
    shareUrl: "Compartir URL",
    active: "Activa",
    allowPosting: "Permitir la publicación",
    requireAuth: "Requiere inicio de sesión",
    accessCount: "Accesos",
    lastAccessedAt: "Último acceso",
    createdAt: "Creado",
    editAction: "Editar",
    deleteAction: "Revocación",
  },
  shareLinks: {
    emptyTitle: "Sin enlaces compartidos",
    emptyDescription: "Crear un enlace para compartir este hilo con otros",
  },
  get: {
    title: "Obtener enlaces de compartir",
    titleShort: "Compartir Enlaces",
    description: "Recuperar todos los enlaces de compartir para un hilo",
    container: {
      title: "Compartir Enlaces",
      description: "Todos los enlaces de compartir para este hilo",
    },
    response: {
      shareLink: {
        title: "Compartir Enlace",
        id: {
          content: "Enlace ID",
        },
        token: {
          content: "Compartir Token",
        },
        label: {
          content: "Etiqueta",
        },
        allowPosting: {
          content: "Permitir la publicación",
        },
        requireAuth: {
          content: "Requiere inicio de sesión",
        },
        active: {
          content: "Activa",
        },
        accessCount: {
          content: "Accesos",
        },
        lastAccessedAt: {
          content: "Último acceso",
        },
        createdAt: {
          content: "Creado",
        },
        editAction: {
          text: "Editar",
        },
        deleteAction: {
          text: "Revocación",
        },
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Debes estar conectado para ver enlaces de compartir",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para ver estos enlaces compartidos",
      },
      notFound: {
        title: "No encontrado",
        description: "Enlace de lectura o compartir no encontrado",
        detail: "Hilo no encontrado: {{threadId}}",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudieron obtener los enlaces compartidos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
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
        description: "Este recurso ha sido modificado",
      },
    },
    backButton: {
      label: "Atrás",
    },
    success: {
      title: "Operación completada",
      description: "Compartir enlaces recuperados con éxito",
    },
  },
  post: {
    title: "Crear vínculo Compartir",
    titleShort: "Compartir Enlace",
    description:
      "Crea un enlace de solo lectura a un chat. Solo para chats de la carpeta compartida y solo si son tuyos.",
    container: {
      title: "Nuevo vínculo de participación",
      description: "Configura tu nuevo enlace compartido",
    },
    label: {
      label: "Etiqueta",
      description: "Etiquetas opcionales para identificar este enlace",
      placeholder: "Escribe una etiqueta para este enlace compartido",
    },
    allowPosting: {
      label: "Permitir la publicación",
      description:
        "No disponible: un enlace para compartir es solo de lectura. Déjalo desactivado.",
    },
    requireAuth: {
      label: "Requerir autenticación",
      description:
        "Solicitar a los usuarios que se inscriban para acceder a este enlace",
    },
    response: {
      id: {
        content: "Enlace ID",
      },
      token: {
        content: "Compartir Token",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de enlace de acciones inválidas",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Debes estar conectado para crear enlaces de compartir",
      },
      forbidden: {
        title: "Acceso denegado",
        description:
          "Sólo los hilos en la carpeta compartida se pueden compartir a través de enlaces",
        sharedFolderOnly:
          "Los enlaces para compartir solo existen para chats de la carpeta compartida. Este chat no está allí.",
        ownerOnly:
          "Solo el propietario de este chat puede crear un enlace para compartir.",
        readOnly:
          "Un enlace para compartir es solo de lectura. Quien lo abre no puede escribir en el chat.",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la conversación",
        detail: "Hilo no encontrado: {{threadId}}",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo crear el enlace compartido",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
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
        description: "Este recurso ha sido modificado",
      },
    },
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      label: "Crear enlace",
      loadingText: "Creando...",
    },
    success: {
      title: "Operación completada",
      description: "Enlace compartido creado con éxito",
    },
  },
  patch: {
    title: "Actualización Compartir Enlace",
    titleShort: "Enlace de actualización",
    description: "Actualizar un enlace de compartir existente",
    container: {
      title: "Actualización Compartir Enlace",
      description: "Modificar la configuración de enlaces de compartir",
    },
    linkId: {
      label: "Enlace ID",
      description: "ID del enlace para actualizar",
    },
    label: {
      label: "Etiqueta",
      description: "Etiquetas opcionales para identificar este enlace",
      placeholder: "Escribe una etiqueta para este enlace compartido",
    },
    allowPosting: {
      label: "Permitir la publicación",
      description:
        "No disponible: un enlace para compartir es solo de lectura. Déjalo desactivado.",
    },
    requireAuth: {
      label: "Requerir autenticación",
      description:
        "Solicitar a los usuarios que se inscriban para acceder a este enlace",
    },
    deleteAction: {
      text: "Enlace de revocación",
    },
    response: {
      id: {
        content: "Enlace ID",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de actualización inválidos",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description:
          "Debes estar conectado para actualizar enlaces de compartir",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para actualizar este enlace",
      },
      notFound: {
        title: "No encontrado",
        description: "Enlace de participación no encontrado",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo actualizar el enlace compartido",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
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
        description: "Este recurso ha sido modificado",
      },
    },
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      label: "Guardar cambios",
      loadingText: "Salvando...",
    },
    success: {
      title: "Operación completada",
      description: "Enlace compartido actualizado con éxito",
    },
  },
  delete: {
    title: "Revocar enlace compartido",
    titleShort: "Enlace de revocación",
    description: "Rechazar un enlace de participación activo",
    container: {
      title: "Revocar enlace compartido",
      description: "Esto desactivará el enlace permanentemente",
    },
    linkId: {
      label: "Enlace ID",
      description: "ID del enlace para revocar",
    },
    response: {
      id: {
        content: "Enlace ID",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Enlace inválido ID",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Debes iniciar sesión para revocar enlaces compartidos",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para revocar este enlace",
      },
      notFound: {
        title: "No encontrado",
        description: "Enlace de participación no encontrado",
      },
      server: {
        title: "Error del servidor",
        description: "Fallado para revocar el vínculo de participación",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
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
        description: "Este recurso ha sido modificado",
      },
    },
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      label: "Enlace de revocación",
      loadingText: "Revocando...",
    },
    success: {
      title: "Operación completada",
      description: "Compartir enlace revocado con éxito",
    },
  },
  widget: {
    shareDialog: {
      title: "Compartir",
      copyLink: "Copiar el enlace",
    },
    visibility: {
      publicTitle: "Cualquier persona con el enlace puede ver",
      publicDescription:
        "El hilo está en la carpeta compartida. el enlace está en vivo.",
      privateTitle: "Privadas",
      privateDescription: "Solo tú puedes acceder a este hilo.",
      makePublic: "Hacer público",
      makePrivate: "Hacer privado",
      toggling: "Salvando...",
    },
    emailShare: {
      placeholder: "Invitar por correo electrónico",
      send: "Enviar",
    },
    common: {
      close: "Listo",
    },
  },
};
