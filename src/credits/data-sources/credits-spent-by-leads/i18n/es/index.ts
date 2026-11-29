import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "Carteras de leads (Obsoleto)",
    title: "Gasto de carteras de leads (Obsoleto)",
    description:
      "Obsoleto. Suma los cargos de uso registrados en carteras de leads, que guardan créditos gratuitos tanto de invitados como de cuentas registradas y administradores (no solo invitados, ni créditos de pago). Usa «Créditos gastados por origen» (credits-spent-by-source), o el gasto del plan gratuito para el límite diario.",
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
        label: "Gasto de carteras de leads (Obsoleto)",
        description: "Serie temporal de salida",
      },
      meta: { label: "Meta", description: "Metadatos de ejecución del nodo" },
    },
    success: {
      title: "Gasto de carteras de leads calculado",
      description: "Serie temporal de gasto de carteras de leads devuelta",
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
