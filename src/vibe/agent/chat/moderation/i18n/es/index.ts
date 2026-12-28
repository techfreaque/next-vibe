import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    moderation: "Moderación",
  },
  get: {
    loading: "Cargando chats denunciados",
    retry: "Volver a intentar",
    untitled: "Chat sin título",
    publicFeed: "Feed público",
    sharedChat: "Chat compartido",
    cancel: "Cancelar",
    confirm: {
      remove:
        "«{{title}}» desaparece para todos. Puedes recuperarlo más tarde con «Descartar».",
      banAuthor:
        "«{{title}}» desaparece para todos. La cuenta del autor queda bloqueada y se cierra su sesión en todos los dispositivos.",
    },
    reportedMessage: "Abrir mensaje denunciado",
    title: "Contenido notificado",
    titleShort: "Cola de moderación",
    description:
      "Publicaciones del foro público e hilos compartidos reportados u ocultos, los más urgentes primero",
    fields: {
      minReports: {
        label: "Mín. reportes",
        description: "Informes mínimos abiertos para incluir (por defecto: 1)",
      },
      limit: {
        label: "Limitación",
        description: "Número máximo de hilos para regresar",
      },
      offset: {
        label: "Offset",
        description: "Número de hilos a saltar para paginación",
      },
    },
    response: {
      threads: {
        id: { content: "ID del hilo" },
        title: { content: "Título" },
        rootFolderId: { content: "Carpeta" },
        authorId: { content: "Autor ID" },
        authorName: { content: "Autor" },
        authorBanned: { content: "Autor bloqueado" },
        moderationStatus: { content: "Situación" },
        reportCount: { content: "Informes" },
        reasons: { content: "Razones" },
        latestNote: { content: "Última nota" },
        updatedAt: { content: "Actualizado en" },
      },
      totalCount: { content: "Total" },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Solicitud inválida",
      },
      network: { title: "Error de red", description: "La conexión falló" },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso de los administradores necesario",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Acceso de los administradores necesario",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la conversación",
      },
      server: {
        title: "Error del servidor",
        description: "Fallado para cargar la cola de moderación",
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
        description: "Hay un conflicto entre los datos",
      },
    },
    success: {
      title: "Carga de cola",
      description: "Contenido reportado recuperado con éxito",
    },
    note: "“{{note}}”",
    empty: "Nada reportado. La comunidad se ve sana.",
    status: {
      visible: "Visible",
      underReview: "En revisión",
      removed: "Retirado",
      authorBanned: "Autor bloqueado",
    },
    reasons: {
      spam: "Spam",
      illegal: "Ilegal",
      abuse: "Abuso",
      harassment: "Acoso",
      csamFlag: "Seguridad infantil",
      other: "Otro",
    },
    action: {
      dismiss: "Descartar",
      remove: "Retirar",
      banAuthor: "Retirar y bloquear al autor",
    },
    backButton: {
      label: "Atrás",
    },
  },
  patch: {
    title: "Moderar contenido",
    titleShort: "Moderado",
    description:
      "Desestimar los informes y restaurar un hilo, eliminarlo o retirarlo y prohibir a su autor",
    fields: {
      id: {
        label: "ID del hilo",
        description: "ID del hilo a moderado",
      },
      action: {
        label: "Medida",
        description:
          "desestimación = recuperación y informes claros, eliminar = ocultar permanentemente, prohibir = eliminar y prohibir el autor",
      },
    },
    actions: {
      dismiss: "Descartar denuncias (restaurar)",
      remove: "Eliminar el contenido",
      banAuthor: "Retirar y bloquear al autor",
    },
    response: {
      patchId: { content: "ID del hilo" },
      patchStatus: { content: "Estado nuevo" },
      patchReportCount: { content: "Cuenta del informe" },
      authorBanned: { content: "Autor bloqueado" },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Solicitud inválida",
      },
      network: { title: "Error de red", description: "La conexión falló" },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso de los administradores necesario",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Acceso de los administradores necesario",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la conversación",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo moderar el hilo",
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
        description: "Hay un conflicto entre los datos",
      },
      noAuthor: {
        title: "No registrado autor",
        description:
          "Este hilo fue publicado por un invitado, así que no hay cuenta para prohibir",
      },
    },
    success: {
      title: "Contenido Moderado",
      description: "Medidas aplicadas con éxito",
    },
  },
};
