import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cliente IMAP",
  tag: "Cliente IMAP",
  tags: {
    health: "Salud",
    monitoring: "Monitorización",
    sync: "Sincronización",
    accounts: "Cuentas",
    folders: "Carpetas",
    messages: "Mensajes",
    config: "Configuración",
  },
  messages: {
    tag: "Mensajes",
    id: {
      widget: {
        markRead: "Marcar como leído",
        markUnread: "Marcar como no leído",
        flag: "Destacar",
        unflag: "Quitar destacado",
      },
    },
    errors: {
      server: { title: "Error del servidor" },
      notFound: { title: "Mensaje no encontrado" },
      accountNotFound: { title: "Cuenta no encontrada" },
      syncFailed: { title: "Error de sincronización" },
      syncSuccess: { message: "Mensajes sincronizados correctamente" },
      list: {
        get: {
          errors: {
            server: { title: "Error del servidor al listar mensajes" },
          },
        },
      },
    },
  },
  sync: {
    category: "Cliente IMAP",

    title: "Sincronización IMAP",
    description: "Servicio de sincronización IMAP",
    container: {
      title: "Configuración de sincronización IMAP",
      description: "Configura los parámetros de sincronización IMAP",
    },
    accountIds: {
      label: "IDs de cuenta",
      description: "IDs de cuentas IMAP a sincronizar",
      placeholder: "Escribe los IDs de cuenta separados por comas",
    },
    force: {
      label: "Forzar sincronización",
      description:
        "Fuerza la sincronización aunque se haya ejecutado hace poco",
    },
    dryRun: {
      label: "Simulación",
      description: "Ejecuta una prueba sin aplicar cambios",
    },
    maxMessages: {
      label: "Máximo de mensajes",
      description: "Número máximo de mensajes a sincronizar por carpeta",
      placeholder: "Escribe el número máximo de mensajes",
    },
    post: {
      title: "Sincronizar",
      description: "Servicio de sincronización",
      form: {
        title: "Configuración de sincronización",
        description: "Configura los parámetros de sincronización",
      },
      response: {
        title: "Respuesta",
        description: "Datos de respuesta de la sincronización",
        result: {
          title: "Resultados de la sincronización",
          description: "Resultados detallados de la sincronización",
          accountsProcessed: "Cuentas procesadas",
          foldersProcessed: "Carpetas procesadas",
          messagesProcessed: "Mensajes procesados",
          messagesAdded: "Mensajes añadidos",
          messagesUpdated: "Mensajes actualizados",
          messagesDeleted: "Mensajes eliminados",
          duration: "Duración",
        },
        errors: {
          error: {
            title: "Error de sincronización",
            description: "Detalles del error",
            code: "Código de error",
            message: "Mensaje de error",
          },
        },
      },
      errors: {
        unauthorized: {
          title: "No autorizado",
          description: "Se requiere autenticación",
        },
        validation: {
          title: "Error de validación",
          description: "Parámetros de solicitud no válidos",
        },
        server: {
          title: "Error del servidor",
          description: "Ha ocurrido un error interno del servidor",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ha ocurrido un error desconocido",
        },
        network: {
          title: "Error de red",
          description: "Ha ocurrido un error de red",
        },
        forbidden: {
          title: "Prohibido",
          description: "Acceso denegado",
        },
        notFound: {
          title: "No encontrado",
          description: "Recurso no encontrado",
        },
        conflict: {
          title: "Conflicto",
          description: "Ha ocurrido un conflicto de datos",
        },
      },
      success: {
        title: "Listo",
        description: "Operación completada correctamente",
      },
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Se requiere autenticación",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      server: {
        title: "Error del servidor",
        description: "Ha ocurrido un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      forbidden: {
        title: "Prohibido",
        description: "Acceso denegado",
      },
    },
    success: {
      title: "Listo",
      description: "Operación completada correctamente",
    },
    widget: {
      title: "Sincronización IMAP completa",
      options: "Opciones de sincronización",
      noAccounts: "No hay cuentas IMAP configuradas",
      result: "Resultado de la sincronización",
      duration: "Duración",
      errors: "Errores",
      accountsProcessed: "Cuentas procesadas",
      foldersProcessed: "Carpetas procesadas",
      messagesProcessed: "Mensajes procesados",
      messagesAdded: "Mensajes añadidos",
      messagesUpdated: "Mensajes actualizados",
      messagesDeleted: "Mensajes eliminados",
      submit: "Iniciar sincronización",
      submitting: "Sincronizando...",
    },
  },
  imapErrors: {
    accounts: {
      post: {
        error: {
          duplicate: {
            title: "La cuenta ya existe",
          },
          server: {
            title: "Error del servidor al crear la cuenta",
          },
        },
      },
      get: {
        error: {
          not_found: {
            title: "Cuenta no encontrada",
          },
          server: {
            title: "Error del servidor al obtener la cuenta",
          },
        },
      },
      put: {
        error: {
          not_found: {
            title: "Cuenta no encontrada",
          },
          duplicate: {
            title: "Ya existe una cuenta con este correo",
          },
          server: {
            title: "Error del servidor al actualizar la cuenta",
          },
        },
      },
      delete: {
        error: {
          not_found: {
            title: "Cuenta no encontrada",
          },
          server: {
            title: "Error del servidor al eliminar la cuenta",
          },
        },
        success: {
          title: "Cuenta eliminada correctamente",
        },
      },
    },
    folders: {
      get: {
        error: {
          not_found: {
            title: "Carpeta no encontrada",
          },
          server: {
            title: "Error del servidor al obtener la carpeta",
          },
        },
      },
      sync: {
        error: {
          missing_account: {
            title: "Cuenta no encontrada para sincronizar carpetas",
          },
        },
      },
    },
    messages: {
      get: {
        error: {
          not_found: {
            title: "Mensaje no encontrado",
          },
          server: {
            title: "Error del servidor al obtener el mensaje",
          },
        },
      },
    },
    connection: {
      failed: "Error de conexión",
      timeout: {
        title: "Tiempo de conexión agotado",
      },
      test: {
        failed: "Error en la prueba de conexión",
      },
      close: {
        failed: "No se pudo cerrar la conexión",
      },
      folders: {
        list: {
          failed: "No se pudieron listar las carpetas",
        },
      },
      messages: {
        list: {
          failed: "No se pudieron listar los mensajes",
        },
      },
    },
    sync: {
      failed: "Error en la sincronización",
      account: {
        failed: "Error al sincronizar la cuenta: {{error}}",
      },
      folder: {
        failed: "Error al sincronizar la carpeta",
      },
      message: {
        failed: "Error al sincronizar el mensaje",
      },
      post: {
        error: {
          server: {
            title: "Error del servidor durante la sincronización",
          },
        },
      },
    },
    validation: {
      account: {
        username: {
          required: "El nombre de usuario es obligatorio",
        },
        port: {
          invalid: "Número de puerto no válido",
        },
        host: {
          invalid: "Host no válido",
        },
      },
    },
  },
  imap: {
    "example.com": "imap.example.com",
    "gmail.com": "imap.gmail.com",
    connection: {
      test: {
        success: "Prueba de conexión correcta",
        failed: "Error en la prueba de conexión",
        timeout: "Tiempo de espera agotado en la prueba de conexión",
      },
    },
    sync: {
      messages: {
        accounts: {
          success: "Todas las cuentas se sincronizaron correctamente",
          successWithErrors: "Cuentas sincronizadas con errores",
        },
        account: {
          success: "Cuenta sincronizada correctamente",
          successWithErrors: "Cuenta sincronizada con errores",
        },
        folders: {
          success: "Carpetas sincronizadas correctamente",
          successWithErrors: "Carpetas sincronizadas con errores",
        },
        messages: {
          success: "Mensajes sincronizados correctamente",
          successWithErrors: "Mensajes sincronizados con errores",
        },
      },
      errors: {
        default: "Error en la sincronización IMAP",
        account_failed: "Error al sincronizar la cuenta: {{error}}",
        folder_sync_failed: "Error al sincronizar la carpeta: {{error}}",
        message_sync_error: "Error al sincronizar el mensaje",
        message_sync_failed: "No se pudo sincronizar el mensaje",
      },
    },
  },
  enums: {
    loggingLevel: {
      error: "Error",
      warn: "Aviso",
      info: "Información",
      debug: "Depuración",
    },
    syncStatus: {
      pending: "Pendiente",
      syncing: "Sincronizando",
      synced: "Sincronizado",
      error: "Error",
    },
    overallSyncStatus: {
      idle: "Inactivo",
      running: "En ejecución",
      completed: "Completado",
      failed: "Fallido",
      cancelled: "Cancelado",
    },
    sortOrder: {
      asc: "Ascendente",
      desc: "Descendente",
    },
    authMethod: {
      plain: "Texto plano",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    imapAuthMethod: {
      plain: "Texto plano",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    specialUseType: {
      inbox: "Bandeja de entrada",
      sent: "Enviados",
      drafts: "Borradores",
      trash: "Papelera",
      junk: "Spam",
      archive: "Archivo",
    },
    folderSortField: {
      name: "Nombre",
      displayName: "Nombre visible",
      messageCount: "Número de mensajes",
      unseenCount: "Sin leer",
      createdAt: "Creado el",
    },
    accountSortField: {
      name: "Nombre",
      email: "Correo",
      host: "Host",
      enabled: "Activada",
      lastSyncAt: "Última sincronización",
      createdAt: "Creada el",
    },
    connectionStatus: {
      disconnected: "Desconectado",
      connecting: "Conectando",
      connected: "Conectado",
      error: "Error",
      timeout: "Tiempo agotado",
    },
    syncStatusFilter: {
      all: "Todos los estados de sincronización",
    },
    accountStatusFilter: {
      all: "Todos los estados de cuenta",
      enabled: "Activadas",
      disabled: "Desactivadas",
    },
    accountFilter: {
      all: "Todas las cuentas",
    },
    messageSortField: {
      subject: "Asunto",
      senderName: "Nombre del remitente",
      senderEmail: "Correo del remitente",
      recipientEmail: "Correo del destinatario",
      recipientName: "Nombre del destinatario",
      isRead: "Estado de lectura",
      isFlagged: "Destacado",
      messageSize: "Tamaño del mensaje",
      sentAt: "Enviado el",
      createdAt: "Creado el",
    },
    messageStatusFilter: {
      all: "Todos los mensajes",
      read: "Leídos",
      unread: "No leídos",
      flagged: "Destacados",
      unflagged: "Sin destacar",
      draft: "Borradores",
      deleted: "Eliminados",
      hasAttachments: "Con adjuntos",
      noAttachments: "Sin adjuntos",
    },
    healthStatus: {
      healthy: "Saludable",
      warning: "Aviso",
      error: "Error",
      maintenance: "Mantenimiento",
    },
    performanceStatus: {
      good: "Bueno",
      warning: "Aviso",
      error: "Error",
    },
  },
};
