import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Notificaciones",
  tags: {
    notifications: "notificaciones",
    list: "lista",
    unread: "sin leer",
    read: "leídas",
  },
  enums: {
    type: {
      paymentRunApproval: "Remesa por aprobar",
      taskComplete: "Tarea completada",
      taskFailed: "Tarea fallida",
      earning: "Ganancia",
      dreamerResult: "Resultado de Dreamer",
      creditLow: "Créditos bajos",
      system: "Sistema",
      contractNotice: "Plazo de preaviso",
      contractEnding: "Contrato por vencer",
      waitsForApproval: "Espera aprobación",
      paymentRunReturned: "Remesa devuelta",
    },
  },
  templates: {
    paymentRunApproval: {
      body: "Revisa importes y cuentas, y apruébala o devuélvela.",
      title: "La remesa {{name}} te espera",
    },
    taskComplete: {
      title: "{{name}} terminó",
      body: "Tu tarea en segundo plano ha terminado. Abre el resultado.",
    },
    taskFailed: {
      title: "{{name}} falló",
      body: "Tu tarea en segundo plano encontró un error. Ábrela para ver por qué.",
    },
    earning: {
      title: "Has ganado {{amount}} créditos",
      body: "Comisión por el pago de tu referido del {{date}}. Ya puedes gastarla.",
    },
    dreamerResult: {
      title: "{{name}} tiene un resultado",
      body: "Tu ejecución de Dreamer ha terminado.",
    },
    creditLow: {
      title: "Te quedan pocos créditos",
      body: "Quedan {{amount}} créditos. Recarga antes de que se detenga tu próxima ejecución.",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}}: se acerca el plazo de preaviso",
      body: "Te quedan {{amount}} días para rescindir, renegociar o dejar que se renueve.",
    },
    contractEnding: {
      title: "{{name}} vence pronto",
      body: "El plazo de preaviso ya pasó. El contrato vence en {{amount}} días.",
    },
    waitsForApproval: {
      title: "{{name}} espera tu aprobación",
      body: "Una tarea en segundo plano quiere usar una herramienta. Abre el chat y permítela o recházala.",
    },
    fallbackTaskName: "Tarea en segundo plano",
    paymentRunReturned: {
      title: "La remesa {{name}} ha vuelto",
      body: "Cambia lo necesario y envíala de nuevo. {{note}}",
    },
  },
  list: {
    get: {
      title: "Notificaciones",
      titleShort: "Notificaciones",
      description:
        "Avisos sobre tu trabajo y tu cuenta. Primero van los no leídos más recientes.",
      emptyTitle: "No hay avisos",
      emptyHint: "Aquí aparecerán los avisos nuevos.",
      markAllRead: "Marcar todo como leído",
      unread: "Sin leer",
      search: "Buscar notificaciones",
      status: "Estado de lectura",
      inboxUnread: "Sin leer en toda la bandeja",
      group: "Tipo de aviso",
      teamUnread: "Trabajo del equipo sin leer",
      team: "Trabajo del equipo",
      technical: "Avisos técnicos",
      markAllConfirm:
        "¿Quieres marcar como leídos todos los avisos de tu bandeja, incluidos los que no aparecen aquí?",
      cancel: "Cancelar",
      markedAll: "Todos los avisos se han marcado como leídos",
      response: {
        notifications: {
          id: "ID",
          type: "Tipo",
          title: "Título",
          body: "Mensaje",
          link: "Enlace",
          read: "Estado de lectura",
          readState: "Leída",
          createdAt: "Recibida",
        },
        unreadCount: "Sin leer",
      },
    },
  },
  record: {
    title: "Notificación",
    description: "Lee el aviso y abre el elemento vinculado.",
    openResult: "Abrir el elemento vinculado",
    openContract: "Abrir contrato",
  },
  unreadCount: {
    get: {
      title: "Notificaciones sin leer",
      titleShort: "Sin leer",
      description: "Cuántas notificaciones aún no has abierto.",
      response: {
        unreadCount: "Notificaciones sin leer",
      },
    },
  },
  read: {
    post: {
      title: "Marcar notificaciones como leídas",
      titleShort: "Marcar leídas",
      description:
        "Marca una notificación o todas como leídas. Envía un id o all=true.",
      id: {
        label: "ID de notificación",
        description: "La notificación a marcar como leída",
      },
      all: {
        label: "Marcar todo como leído",
        description: "Vacía toda la lista de no leídas",
      },
      response: {
        updatedCount: "Marcadas como leídas",
      },
      submit: {
        label: "Marcar como leídas",
        loading: "Actualizando...",
      },
    },
  },
  bell: {
    label: "Notificaciones",
    empty: "Estás al día.",
    markAllRead: "Marcar todo como leído",
    viewAll: "Ver todas",
    loading: "Cargando...",
    unreadBadge: "{{count}} notificaciones sin leer",
  },
  errors: {
    validation: {
      title: "Error de validación",
      description: "Envía un id de notificación o all=true",
    },
    network: {
      title: "Error de red",
      description: "Error de conexión de red",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Inicia sesión para ver tus notificaciones",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes acceso",
    },
    notFound: {
      title: "No encontrado",
      description: "Notificación no encontrada",
    },
    serverError: {
      title: "Error del servidor",
      description: "Se produjo un error interno en el servidor",
      detail: "Algo falló de nuestro lado: {{error}}",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se produjo un error desconocido",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    conflict: {
      title: "Conflicto",
      description: "Conflicto en el estado de la notificación",
    },
    idOrAllRequired: "Envía un id de notificación o all=true.",
  },
  success: {
    title: "Operación completada",
    description: "La operación se completó correctamente",
  },
};
