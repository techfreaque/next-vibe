import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Recuperar un trabajo multimedia",
  action: "Recuperar",
  description:
    "Descarga un vídeo, canción o sonido que el proveedor terminó cuando ya habíamos dejado de esperar. Lo añade gratis al historial de Studio del usuario.",
  tags: {
    studio: "Media Studio",
  },
  fields: {
    generationId: {
      label: "ID de la generación de Studio",
      description: "ID de la generación fallida o atascada en Studio.",
    },
    recovered: { label: "Recuperado" },
    url: { label: "Archivo guardado" },
    bytes: { label: "Tamaño" },
    attempts: { label: "Respuestas del proveedor" },
  },
  states: {
    ready: "terminado, recuperado",
    running: "sigue en curso",
    failed: "falló en el proveedor",
    noRetriever: "sin API de descarga conectada",
  },
  result: {
    yes: "Sí",
    no: "No",
    noRoutes: "Este modelo no tiene proveedor en el catálogo.",
  },
  success: {
    title: "Proveedor consultado",
    description: "Abajo ves la respuesta del proveedor para este trabajo.",
  },
  errors: {
    unauthorized: {
      title: "Inicia sesión",
      description: "Entra con una cuenta de administrador.",
    },
    forbidden: {
      title: "Solo administradores",
      description: "Solo los administradores pueden recuperar trabajos.",
    },
    server: {
      title: "La recuperación falló",
      description: "Revisa los logs del servidor para ver la causa.",
    },
    unknown: {
      title: "La recuperación falló",
      description: "Revisa los logs del servidor para ver la causa.",
    },
    validation: {
      title: "ID no válido",
      description: "Escribe el UUID de una generación de Studio.",
    },
    notFound: {
      title: "Generación no encontrada",
      description: "Ninguna generación de Studio tiene este ID.",
    },
    conflict: {
      title: "Ya completada",
      description: "Esta generación ya tiene su archivo.",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Envía o descarta el formulario primero.",
    },
    alreadyCompleted: {
      description: "Esta generación ya está completada.",
    },
    noProviderJob: {
      description:
        "Esta generación no tiene ID de trabajo del proveedor, así que no se le puede consultar.",
    },
    unsupportedKind: {
      description:
        "Solo se pueden recuperar generaciones de vídeo, música y sonido.",
    },
  },
};
