import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Total de mensajes",
    titleShort: "Total",
    description: "Total de mensajes creados por intervalo de resolución",
    fields: {
      resolution: { label: "Resolución", description: "Intervalo de cálculo" },
      range: { label: "Rango", description: "Rango de tiempo a consultar" },
      lookback: {
        label: "Ventana previa",
        description: "Intervalos adicionales antes del inicio del rango",
      },
      result: {
        label: "Total de mensajes",
        description: "Serie temporal de salida",
      },
      meta: { label: "Meta", description: "Metadatos de ejecución del nodo" },
    },
    success: {
      title: "Total de mensajes calculado",
      description: "Serie de total de mensajes devuelta",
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
