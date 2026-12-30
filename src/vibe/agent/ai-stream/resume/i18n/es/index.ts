import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    streaming: "Streaming",
  },
  get: {
    title: "Reanudar turno incognito",
    titleShort: "Reanudar turno",
    description:
      "Recuperar mensajes pendientes del turno incognito completados sin conexion",
    container: {
      title: "Entrega pendiente",
      description: "Comprobar si hay un turno incognito pendiente en este hilo",
    },
    threadId: {
      label: "ID del hilo",
      description: "ID del hilo incognito a reanudar",
    },
    onlySettled: {
      label: "Solo la respuesta terminada",
      description:
        "Mientras la respuesta sigue en curso, devuelve solo su estado, sin los mensajes",
    },
    response: {
      deliveryId: "ID de entrega",
      streamingState: "Estado del stream",
      messages: "Mensajes entregados",
    },
    errors: {
      validation: {
        title: "Error de validacion",
        description: "Datos de solicitud de reanudacion no validos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "No autorizado",
        description: "Se requiere autenticacion para reanudar un turno",
      },
      forbidden: {
        title: "Prohibido",
        description: "Solo puedes reanudar tus propios hilos incognito",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontro ninguna entrega pendiente",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo recuperar la entrega pendiente",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrio un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Ocurrio un conflicto al reanudar",
      },
    },
    success: {
      title: "Entrega recuperada",
      description: "Estado del turno incognito pendiente recuperado",
    },
  },
  post: {
    title: "Confirmar turno incognito",
    titleShort: "Confirmar turno",
    description:
      "Confirmar la recepcion de un turno incognito entregado y limpiarlo del servidor",
    container: {
      title: "Confirmar entrega",
      description:
        "Limpiar un turno incognito entregado tras guardarlo localmente",
    },
    threadId: {
      label: "ID del hilo",
      description: "ID del hilo incognito",
    },
    deliveryId: {
      label: "ID de entrega",
      description: "ID de entrega opcional a confirmar",
    },
    response: {
      acknowledged: "Si se limpio una entrega pendiente",
    },
    errors: {
      validation: {
        title: "Error de validacion",
        description: "Datos de confirmacion no validos",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "No autorizado",
        description: "Se requiere autenticacion para confirmar la entrega",
      },
      forbidden: {
        title: "Prohibido",
        description: "Solo puedes confirmar tus propias entregas incognito",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontro ninguna entrega pendiente",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo confirmar la entrega",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrio un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Ocurrio un conflicto al confirmar",
      },
    },
    success: {
      title: "Entrega confirmada",
      description: "Recepcion del turno incognito confirmada",
    },
  },
};
