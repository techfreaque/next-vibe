import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Detener todas las campañas",
  description: "Detiene todas las campañas de correo activas",
  post: {
    title: "Detener todas las campañas",
    titleShort: "Detener campañas",
    description:
      "Detiene de inmediato todas las campañas de correo activas y cancela los envíos pendientes",
    fields: {
      confirm: {
        label: "Confirmar detención",
        description:
          "Marca esta casilla para confirmar que quieres detener todas las campañas",
      },
      reason: {
        label: "Motivo",
        description: "Motivo de la detención (opcional)",
      },
    },
    response: {
      halted: "Campañas detenidas",
      emailsCancelled: "Correos cancelados",
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Se requieren permisos de administrador",
      },
      forbidden: { title: "Prohibido", description: "Sin permiso" },
      server: {
        title: "Error del servidor",
        description: "Error al detener las campañas",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      validation: {
        title: "Error de validación",
        description: "Debes marcar la confirmación",
      },
      notFound: { title: "No encontrado", description: "No encontrado" },
      conflict: { title: "Conflicto", description: "Conflicto" },
      network: { title: "Error de red", description: "Error de red" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Cambios sin guardar",
      },
    },
    success: {
      title: "Campañas detenidas",
      description: "Todas las campañas se han detenido correctamente",
    },
  },
  widget: {
    title: "Parada de emergencia",
    description:
      "Detiene de inmediato todas las campañas de correo activas. Úsalo en caso de errores o incidencias urgentes.",
    haltButton: "Detener todas las campañas",
    halting: "Deteniendo...",
    confirmTitle: "¿Detener todas las campañas?",
    confirmDescription:
      "Esto detendrá de inmediato todas las campañas de correo activas y cancelará los envíos pendientes. Esta acción no se puede deshacer.",
    confirmButton: "Sí, detener todo",
    cancelButton: "Cancelar",
    done: "Detenidas",
  },
};
