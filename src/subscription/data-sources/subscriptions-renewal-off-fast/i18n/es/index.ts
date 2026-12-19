import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Renovación desactivada en menos de 1 h",
    titleShort: "Renovación off < 1 h",
    description:
      "Nuevas suscripciones cuyo comprador canceló o desactivó la renovación en la primera hora tras comprar, por día de compra. Divide entre las nuevas suscripciones para obtener la proporción. Solo peticiones del cliente; sin pagos incompletos ni cuentas admin.",
    fields: {
      resolution: {
        label: "Resolución",
        description: "Plazo de cálculo",
      },
      range: {
        label: "Rango",
        description: "Rango de tiempo para la consulta",
      },
      lookback: {
        label: "Mira atrás.",
        description: "Barras extra antes de empezar el rango",
      },
      result: {
        label: "Renovación off en 1 h",
        description: "Serie de tiempo de producción",
      },
      meta: {
        label: "Meta",
        description: "Metadatos de ejecución de nodos",
      },
    },
    success: {
      title: "Desactivaciones rápidas calculadas",
      description: "Serie de desactivaciones rápidas devuelta",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Acceso de los administradores necesario",
      },
      server: {
        title: "Error del servidor",
        description: "La consulta falló.",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      validation: {
        title: "Falló la validación",
        description: "Parámetros de solicitud no válidos",
      },
      notFound: {
        title: "Cuenta o sesión no encontradas",
        description: "Cuenta o sesión no encontradas",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto",
      },
      network: {
        title: "Error de red",
        description: "Solicitud de red falló",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guardar los cambios primero",
      },
    },
  },
};
