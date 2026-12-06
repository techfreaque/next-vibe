import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Cerrar periodo",
    titleShort: "Cerrar periodo",
    description:
      "Cierra un periodo contable una vez contabilizados o eliminados todos los asientos en borrador.",
    periodId: {
      label: "Periodo contable",
      description: "Elige el periodo abierto que quieres cerrar",
      placeholder: "Elegir periodo",
    },
    errors: {
      unauthorized: {
        title: "Inicio de sesión requerido",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Selecciona un periodo contable válido",
      },
      forbidden: {
        title: "Sin permiso",
        description:
          "Se necesita rol de contable para cerrar periodos contables",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo cerrar el periodo",
      },
      unknown: {
        title: "Error inesperado",
        description: "Ha ocurrido un error inesperado",
      },
      conflict: {
        title: "Hay asientos en borrador",
        description:
          "Todos los asientos del diario deben contabilizarse antes del cierre",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      notFound: {
        title: "No encontrado",
        description: "Periodo contable no encontrado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Periodo cerrado",
      description: "El periodo contable se ha cerrado",
    },
    widget: {
      closeNamed: "Cerrar {{name}}",
      draftCount: "Asientos en borrador",
      reviewDrafts: "Revisar borradores",
      checkingPeriod: "Comprobando datos del periodo…",
      checkingDrafts: "Comprobando asientos en borrador…",
      previewFailed: "No se pudieron cargar los datos del periodo",
      draftCheckFailed: "No se pudieron comprobar los asientos en borrador",
      alreadyClosedTitle: "Periodo ya cerrado",
      alreadyClosedMessage:
        "Este periodo contable ya está cerrado. No se requiere ninguna otra acción.",
      notOpenTitle: "No se puede cerrar el periodo",
      notOpenMessage:
        "Solo se pueden cerrar periodos contables abiertos. Los periodos bloqueados no se pueden volver a cerrar.",
      draftsBlocking:
        "Aún quedan {{count}} asientos en borrador en este periodo. Contabilízalos o elimínalos antes de cerrar.",
      unbalancedWarning:
        "El debe y el haber contabilizados no cuadran en este periodo. Revisa el balance de sumas y saldos y la revisión de asientos antes de cerrar.",
      closedLabel: "Cerrado",
      failedLabel: "Error",
      confirmTitle: "¿Cerrar periodo contable?",
      confirmDescription:
        "El cierre impide registrar nuevos asientos hasta que un administrador autorizado reabra el período.",
      confirmButton: "Sí, cerrar periodo",
      cancelButton: "Cancelar",
    },
  },
  title: "Cerrar periodo",
  description: "Cerrar un periodo contable",
  category: "Plan de cuentas",
  tag: "Periodo",
};
