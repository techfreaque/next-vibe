import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    messageType: {
      all: "Todos los tipos",
      system: "Sistema",
      transactional: "Transaccional",
      notification: "Notificación",
      marketing: "Marketing",
      leadCampaign: "Campaña de leads",
      userCommunication: "Mensaje de usuario",
    },
  },
  post: {
    title: "Mensajes enviados",
    titleShort: "Enviados",
    description: "Mensajes salientes enviados por intervalo de resolución",
    fields: {
      resolution: { label: "Resolución", description: "Intervalo de cálculo" },
      range: { label: "Rango", description: "Rango de tiempo a consultar" },
      lookback: {
        label: "Ventana previa",
        description: "Intervalos adicionales antes del inicio del rango",
      },
      messageType: {
        label: "Tipo de mensaje",
        description: "Cuenta todos los mensajes enviados o solo un tipo",
      },
      result: {
        label: "Mensajes enviados",
        description: "Serie temporal de salida",
      },
      meta: { label: "Meta", description: "Metadatos de ejecución del nodo" },
    },
    success: {
      title: "Mensajes enviados calculados",
      description: "Serie de mensajes enviados devuelta",
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Se requiere autenticación",
      },
      forbidden: {
        title: "Prohibido",
        description: "Se requiere acceso de administrador",
      },
      server: {
        title: "Error del servidor",
        description: "Error en la consulta",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error inesperado",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      notFound: { title: "No encontrado", description: "No encontrado" },
      conflict: { title: "Conflicto", description: "Conflicto" },
      network: {
        title: "Error de red",
        description: "Error en la solicitud de red",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda los cambios primero",
      },
    },
  },
};
