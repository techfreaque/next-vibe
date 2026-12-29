import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Escucha de eventos de Whop en pruebas",
  titleShort: "Escucha de eventos de Whop en pruebas",
  description:
    "Reenvía eventos del entorno de pruebas de Whop al webhook local.",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "ID de pedidos",
        description:
          "Recupera solo los pedidos indicados, separados por comas.",
      },
      command: {
        label: "Comando",
      },
      events: {
        label: "Tipos de evento",
        description: "Lista opcional de eventos de Whop separados por comas.",
      },
      port: {
        label: "Puerto local",
        description: "Puerto del servidor de desarrollo.",
      },
    },
  },
  errors: {
    validation: {
      title: "Opciones no válidas",
      description:
        "Indica tipos de evento de Whop admitidos, separados por comas.",
    },
    network: {
      title: "Error de conexión",
      description:
        "No se pudo consultar el entorno de pruebas de Whop (HTTP {{status}}).",
    },
    unauthorized: {
      title: "Inicio de sesión obligatorio",
      description:
        "Usa un servidor de desarrollo y credenciales del entorno de pruebas de Whop.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "Usa un servidor de desarrollo y credenciales del entorno de pruebas de Whop.",
    },
    notFound: {
      title: "Escucha no disponible",
      description:
        "Configura WHOP_SANDBOX_API_KEY y WHOP_SANDBOX_WEBHOOK_SECRET.",
    },
    serverError: {
      title: "Error en la escucha",
      description:
        "No se pudo actualizar el estado local de la escucha de Whop.",
    },
    unknown: {
      title: "Error inesperado",
      description:
        "No se pudo actualizar el estado local de la escucha de Whop.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Escucha finalizada",
    },
    conflict: {
      title: "Ya hay una escucha activa",
      description: "Ya hay una escucha de Whop activa en el puerto {{port}}.",
    },
    sandboxOnly:
      "Usa un servidor de desarrollo y credenciales del entorno de pruebas de Whop.",
    credentials:
      "Configura WHOP_SANDBOX_API_KEY y WHOP_SANDBOX_WEBHOOK_SECRET.",
    events: "Indica tipos de evento de Whop admitidos, separados por comas.",
    running: "Ya hay una escucha de Whop activa en el puerto {{port}}.",
    state: "No se pudo actualizar el estado local de la escucha de Whop.",
    account:
      "No se pudo consultar la cuenta de pruebas de Whop (HTTP {{status}}).",
    poll: "No se pudo consultar el entorno de pruebas de Whop (HTTP {{status}}).",
  },
  success: {
    title: "Escucha finalizada",
    description: "Se detuvo la escucha de Whop en pruebas.",
  },
  status: {
    filtered:
      "Escucha de los pedidos seleccionados de Whop en pruebas en el puerto {{port}}.",
    conflict:
      "Hay varios pedidos de prueba pagados que requieren revisión antes de recuperarlos: {{checkouts}}.",
    started: "Escucha de Whop en pruebas en el puerto {{port}}.",
    snapshots:
      "Escucha de Whop en pruebas en el puerto {{port}} mediante pagos y membresías (el registro o la consulta del webhook devolvió HTTP {{status}}).",
    stopped: "Se detuvo la escucha de Whop en pruebas.",
    missingBody:
      "Una entrega de Whop no tiene un cuerpo legible. Se consultarán los pagos y las membresías.",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → sin confirmación del webhook local",
  },
};
