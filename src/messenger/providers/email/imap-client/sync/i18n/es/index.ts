import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cliente IMAP",

  title: "Sincronización IMAP",
  titleShort: "Sincronización IMAP",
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
    description: "Fuerza la sincronización aunque se haya ejecutado hace poco",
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
      detail_sync: "Error en la sincronización: {{error}}",
      detail_status: "No se pudo leer el estado de sincronización: {{error}}",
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
};
