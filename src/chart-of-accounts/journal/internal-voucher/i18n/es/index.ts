import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "diario",
    voucher: "comprobante-interno",
  },
  list: {
    title: "Comprobantes internos",
    titleShort: "Comprobantes internos",
    description:
      "Consulte los comprobantes contables internos numerados y sus asientos contabilizados vinculados.",
    success: "Comprobantes internos cargados",
    empty:
      "Todavía no se han contabilizado comprobantes internos para esta empresa.",
    createAction: "Nuevo comprobante interno",
    openJournal: "Abrir asiento de diario",
    allTypes: "Todos los tipos",
    allStatuses: "Todos los estados",
    previous: "Anterior",
    next: "Siguiente",
    back: "Atrás",
    pickCompany: "Seleccione una empresa para ver los comprobantes internos.",
    totalLabel: "Total de comprobantes",
    postedLabel: "Comprobantes contabilizados",
  },
  create: {
    title: "Contabilizar comprobante interno",
    titleShort: "Nuevo comprobante",
    description:
      "Cree y contabilice de inmediato un comprobante interno numerado y cuadrado desde una plantilla o manualmente.",
    success: "Comprobante interno contabilizado",
    replayNotice:
      "Repetición idempotente: se devolvió el comprobante existente {{voucherNumber}}.",
    postedNotice:
      "Comprobante {{voucherNumber}} contabilizado y vinculado al asiento {{entryNumber}}.",
    submitAction: "Contabilizar comprobante interno",
    templateSection: "Plantilla opcional",
    selectTemplate: "Seleccionar plantilla contable",
    noTemplate: "Entrada manual (sin plantilla)",
    loadTemplate: "Cargar líneas de la plantilla",
    voucherSection: "Datos del comprobante",
    linesSection: "Líneas contables cuadradas",
    previewSection: "Vista previa de cuadre",
    addLine: "Añadir línea",
    removeLine: "Eliminar",
    totalDebit: "Total debe",
    totalCredit: "Total haber",
    balanced: "Cuadrado",
    unbalanced: "Descuadrado ({{diff}})",
    openJournal: "Ver asiento de diario",
    backToList: "Todos los comprobantes internos",
    readOnlyNotice:
      "Solo tiene acceso de lectura a la contabilidad de esta empresa.",
    debitSide: "Debe",
    creditSide: "Haber",
    selectAccount: "Seleccionar cuenta",
  },
  voucherType: {
    GENERAL: "General",
    ACCRUAL: "Devengo",
    DEFERRAL: "Periodificación diferida",
    PROVISION: "Provisión",
    ESTIMATED_ITEM: "Partida estimada",
    ADJUSTMENT: "Ajuste",
  },
  voucherStatus: {
    POSTED: "Contabilizado",
    REVERSED: "Anulado",
  },
  fields: {
    companyId: "Empresa",
    voucherId: "ID del comprobante",
    templateId: "Plantilla contable",
    voucherType: "Tipo de comprobante",
    accountingDate: "Fecha contable",
    currency: "Moneda",
    description: "Descripción",
    evidenceReference: "Referencia documental",
    memo: "Nota",
    idempotencyKey: "Clave de idempotencia",
    lines: "Líneas contables",
    accountId: "Cuenta",
    accountCode: "Código de cuenta",
    accountName: "Nombre de cuenta",
    side: "Lado",
    amount: "Importe",
    lineDescription: "Descripción de línea",
    voucherNumber: "Número de comprobante",
    journalEntryId: "ID de asiento",
    journalEntryNumber: "Asiento de diario",
    periodId: "Periodo contable",
    status: "Estado",
    total: "Total",
    page: "Página",
    pageSize: "Tamaño de página",
    totalDebit: "Total debe",
    totalCredit: "Total haber",
    createdAt: "Creado el",
    idempotentReplay: "Repetición idempotente",
    vouchers: "Comprobantes internos",
  },
  placeholders: {
    evidenceReference: "p. ej. DOC-2026-014 / Nota n.º 12",
    description: "Describa el ajuste contable o el comprobante interno",
    memo: "Nota interna de auditoría opcional",
    idempotencyKey: "Clave única opcional para evitar duplicados",
    lineDescription: "Concepto de línea",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicie sesión para acceder a los comprobantes internos.",
    },
    validation: {
      title: "Datos de comprobante no válidos",
      description:
        "Revise los campos, las cuentas y el cuadre de los importes.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para realizar esta acción en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description:
        "No se encontró el comprobante o la plantilla solicitada para esta empresa.",
    },
    conflict: {
      title: "Conflicto de contabilización",
      description:
        "No se puede contabilizar en un periodo cerrado o bloqueado.",
    },
    server: {
      title: "Error del servidor",
      description:
        "No se pudo procesar el comprobante interno en este momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado al procesar el comprobante.",
    },
    network: {
      title: "Error de red",
      description: "Se interrumpió la conexión durante el procesamiento.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tiene cambios sin guardar en este formulario.",
    },
    periodClosed:
      "Ningún periodo contable abierto cubre la fecha contable seleccionada.",
    invalidDate: "Introduzca una fecha de calendario válida (AAAA-MM-DD).",
    invalidEvidence:
      "Proporcione una referencia documental de entre 1 y 200 caracteres.",
    missingDescription:
      "Proporcione una descripción o elija una plantilla con descripción predeterminada.",
    missingLines:
      "Proporcione al menos dos líneas cuadradas o elija una plantilla guardada.",
    unbalancedLines:
      "Los totales de debe y haber deben ser estrictamente iguales y positivos.",
    invalidAccount:
      "Cada línea debe referenciar una cuenta activa y contabilizable de esta empresa.",
    currencyMismatch:
      "Todas las líneas deben utilizar la moneda contable de la empresa.",
    templateNotFound:
      "No se encontró la plantilla contable seleccionada para esta empresa.",
  },
};
