import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "diario",
    voucher: "comprobante-interno",
  },
  list: {
    title: "Justificantes internos",
    titleShort: "Justificantes internos",
    description:
      "Consulta los justificantes contables internos numerados y los asientos contabilizados asociados.",
    success: "Justificantes internos cargados",
    empty:
      "Todavía no se han contabilizado justificantes internos para esta empresa.",
    createAction: "Nuevo justificante interno",
    openJournal: "Abrir asiento de diario",
    back: "Atrás",
    postedLabel: "Justificantes contabilizados",
  },
  create: {
    title: "Contabilizar justificante interno",
    titleShort: "Nuevo justificante",
    description:
      "Crea y contabiliza en el acto un justificante interno numerado y cuadrado, a mano o desde una plantilla.",
    success: "Justificante interno contabilizado",
    replayNotice:
      "Repetición idempotente: se devolvió el justificante existente {{voucherNumber}}.",
    postedNotice:
      "Justificante {{voucherNumber}} contabilizado y vinculado al asiento {{entryNumber}}.",
    submitAction: "Contabilizar justificante interno",
    templateSection: "Plantilla opcional",
    selectTemplate: "Seleccionar plantilla contable",
    noTemplate: "Entrada manual (sin plantilla)",
    loadTemplate: "Cargar líneas de la plantilla",
    voucherSection: "Datos del justificante",
    linesSection: "Líneas contables cuadradas",
    previewSection: "Vista previa de cuadre",
    addLine: "Añadir línea",
    removeLine: "Eliminar",
    totalDebit: "Total debe",
    totalCredit: "Total haber",
    balanced: "Cuadrado",
    unbalanced: "Descuadrado ({{diff}})",
    openJournal: "Ver asiento de diario",
    backToList: "Todos los justificantes internos",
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
    voucherId: "ID del justificante",
    templateId: "Plantilla contable",
    voucherType: "Tipo de justificante",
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
    voucherNumber: "Número de justificante",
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
    vouchers: "Justificantes internos",
  },
  placeholders: {
    evidenceReference: "p. ej. DOC-2026-014 / Nota n.º 12",
    description: "Describe el ajuste contable o el justificante interno",
    memo: "Nota interna de auditoría opcional",
    idempotencyKey: "Clave única opcional para evitar duplicados",
    lineDescription: "Concepto de línea",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicia sesión para acceder a los justificantes internos.",
    },
    validation: {
      title: "Datos de justificante no válidos",
      description:
        "Revisa los campos y las cuentas. Comprueba que los importes cuadren.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para realizar esta acción en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description:
        "No se encontró el justificante o la plantilla solicitada para esta empresa.",
    },
    conflict: {
      title: "Conflicto de contabilización",
      description:
        "No se puede contabilizar en un periodo cerrado o bloqueado.",
    },
    server: {
      title: "Error del servidor",
      description:
        "No se pudo procesar el justificante interno en este momento.",
    },
    unknown: {
      title: "Error inesperado",
      description:
        "Se produjo un error inesperado al procesar el justificante.",
    },
    network: {
      title: "Error de red",
      description: "Se interrumpió la conexión durante el procesamiento.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar en este formulario.",
    },
    periodClosed:
      "Ningún periodo contable abierto cubre la fecha contable seleccionada.",
    invalidDate: "Introduce una fecha válida (AAAA-MM-DD).",
    invalidEvidence:
      "Proporcione una referencia documental de entre 1 y 200 caracteres.",
    missingDescription:
      "Escribe una descripción o elige una plantilla que ya incluya una.",
    missingLines:
      "Introduce al menos dos líneas que cuadren o elige una plantilla guardada.",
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
