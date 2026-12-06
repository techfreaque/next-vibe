import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Reabrir período",
  titleShort: "Reabrir período",
  description:
    "Levanta el bloqueo interno de un período contable para volver a registrar asientos. Antes, comprueba el estado legal del ejercicio.",
  tag: "Período contable",
  periodId: {
    label: "Período contable",
    description: "Selecciona un período contable cerrado.",
    placeholder: "Selecciona un período",
  },
  closedAt: "Fecha y hora del bloqueo",
  reason: {
    label: "Motivo de reapertura",
    description: "Indica por qué necesitas volver a abrir el período.",
  },
  confirm: {
    label:
      "He comprobado que es un bloqueo interno y que todos los ejercicios afectados admiten cambios.",
    description:
      "Revisa los registros de aprobación y presentación antes de confirmar.",
  },
  success: {
    title: "Período reabierto",
    description:
      "Ya puedes registrar asientos. El motivo se ha guardado en el historial del período.",
  },
  widget: {
    back: "Atrás",
    loading: "Comprobando el período…",
  },
  history: {
    title: "Últimas reaperturas",
    event: "{{reopenedAt}} UTC · Usuario {{actor}}",
  },
  errors: {
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para reabrir el período.",
    },
    validation: {
      title: "Falta la confirmación",
      description:
        "Indica un motivo y confirma que se puede reabrir el período.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "Solo el administrador o propietario de la empresa puede reabrir el período.",
    },
    server: {
      title: "No se pudo reabrir el período",
      description: "Vuelve a intentarlo o ponte en contacto con soporte.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Vuelve a intentar reabrir el período.",
    },
    conflict: {
      title: "Reapertura no disponible",
      description:
        "El bloqueo ha cambiado, existe constancia del cierre legal o no se ha podido verificar el bloqueo interno. Vuelve a cargar el período.",
    },
    network: {
      title: "Conexión interrumpida",
      description: "Comprueba la conexión e inténtalo de nuevo.",
    },
    notFound: {
      title: "Período no disponible",
      description: "No se pudo cargar el período contable.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Todavía no se ha guardado el motivo.",
    },
  },
};
