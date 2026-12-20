import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    subscription: "Suscripción",
    company: "Empresa",
    get: "Obtener",
  },
  view: {
    empty: "No hay suscripción",
    emptyHelp: "Tu cuenta no tiene ninguna suscripción.",
    status: "Estado",
    interval: "Frecuencia de facturación",
    periodStart: "Inicio del periodo actual",
    periodEnd: "Fin del periodo actual",
    unavailable: "Sin registrar",
    provider: "Proveedor de pagos",
    cancellation: "Cancelación",
    endOfPeriod: "Al final del periodo",
    scheduled: "Cancelación programada",
    canceled: "Fecha de cancelación",
    ended: "Fecha de finalización",
    open: "Abrir detalles de la suscripción",
    list: "Volver a las suscripciones",
  },
  get: {
    title: "Suscripción del titular",
    titleShort: "Suscripción del titular",
    description: "Consulta la suscripción personal del titular de la empresa.",
    companyId: {
      label: "ID de empresa",
      description: "La empresa cuya suscripción quieres consultar",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "ID no válido",
      },
      unauthorized: {
        title: "Sesión no iniciada",
        description: "Inicia sesión para ver las suscripciones de la empresa",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso a la suscripción de esta empresa",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de datos",
      },
      server: {
        title: "Error del servidor",
        description: "Algo salió mal. Inténtalo de nuevo",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: {
        title: "Error de red",
        description: "Revisa tu conexión e inténtalo de nuevo",
      },
      notFound: {
        title: "Suscripción no encontrada",
        description: "Esta empresa no tiene suscripción",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Suscripción cargada",
      description: "Suscripción de la empresa recuperada",
    },
  },
};
