import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    title: "Lista de cierre",
    bank: "Movimientos bancarios sin conciliar",
    bills: "Facturas de proveedores pendientes",
    drafts: "Asientos en borrador",
    vat: "Tipos de IVA incorrectos",
    vatUnavailable: "Sin datos para verificar tipos de IVA",
    vatScope:
      "Contabilidad · Tipos en facturas de venta contabilizadas con fecha de entrega o prestación registrada.",
    accountant: "Responsable · Contabilidad",
    openRecord: "Abrir {{reference}}",
    more: "Quedan {{count}} registros. Resuelve los que se muestran y actualiza la lista.",
    backToChecklist: "Volver a la lista de comprobación del cierre",
    refresh: "Actualizar comprobaciones",
    accruals: "Revisar los devengos",
    accrualEvidence: "Justificante de la revisión de devengos",
    accrualHelp:
      "Indica la referencia del papel de trabajo o del asiento. Si no corresponde registrar devengos, anota el motivo.",
    statutory: "Aprobaciones legales",
    statutoryHelp:
      "Contabilidad revisa y aprueba las declaraciones por separado. El bloqueo deja constancia de la revisión contable.",
    receipt: "Registro del bloqueo",
    actor: "Bloqueado por",
    time: "Fecha del bloqueo (UTC)",
    lockButton: "Bloquear periodo",
    lockHelp:
      "El bloqueo impide añadir o modificar asientos de esas fechas. El administrador o el titular de la empresa puede reabrir un periodo con un bloqueo ordinario.",
    adminOnly:
      "El administrador o el titular de la empresa debe aprobar la revisión y bloquear el periodo.",
    reviewAccess:
      "Contabilidad, el administrador y el titular de la empresa pueden consultar esta lista.",
    conflict: "No se puede bloquear el periodo",
    blocked:
      "Resuelve los puntos pendientes y actualiza la lista antes de bloquear el periodo.",
    stale: "El periodo ha cambiado. Actualiza la lista y vuelve a revisarla.",
  },
  post: {
    title: "Cerrar periodo",
    titleShort: "Cerrar periodo",
    description: "Revisa la lista de cierre y bloquea el periodo contable.",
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
          "El administrador o el titular de la empresa debe bloquear el periodo.",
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
