import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "Carteras de usuarios (Obsoleto)",
    title: "Gasto de paquetes en carteras de usuarios (Obsoleto)",
    description:
      "Obsoleto. Suma los cargos de uso registrados en carteras de usuarios: solo créditos de paquetes (suscripciones, paquetes comprados, referidos y concesiones de admin, incluidas cuentas de admin), sin los créditos gratuitos de usuarios registrados. Usa «Créditos gastados por origen» (credits-spent-by-source).",
    fields: {
      resolution: { label: "Resolución", description: "Intervalo de cálculo" },
      range: {
        label: "Rango",
        description: "Rango de tiempo para la consulta",
      },
      lookback: {
        label: "Retrospectiva",
        description: "Barras adicionales antes del inicio del rango",
      },
      result: {
        label: "Gasto de paquetes en carteras de usuarios (Obsoleto)",
        description: "Serie temporal de salida",
      },
      meta: { label: "Meta", description: "Metadatos de ejecución del nodo" },
    },
    success: {
      title: "Gasto de paquetes en carteras de usuarios calculado",
      description:
        "Serie temporal de gasto de paquetes en carteras de usuarios devuelta",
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
      conflict: { title: "Conflicto", description: "Conflicto" },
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
