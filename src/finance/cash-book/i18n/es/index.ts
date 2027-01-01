import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Libro de caja",
  description: "El efectivo en caja, con cada entrada y salida.",
  tillDutyTitle: "Para empresas sin caja electrónica",
  tillDuty:
    "A partir del {{date}} necesitas una caja electrónica con dispositivo de seguridad certificado (TSE) si facturas más de {{turnover}} al año y cobras al menos {{cash}} de ellos en efectivo. Este libro de caja no la sustituye.",
  company: "Empresa",
  desk: "Nombre de la caja",
  deskHelp: "Por ejemplo, TIENDA. El nombre aparece en cada recibo de caja.",
  deskFormat:
    "Solo letras sin tildes, números y guiones, hasta 24 caracteres y sin espacios.",
  desks: "Cajas",
  currency: "Moneda de la caja",
  account: "Código de cuenta contable",
  cashAccount: "Cuenta de caja",
  counterAccount: "Contabilizar en",
  openedOn: "Fecha de apertura",
  openingAmount: "Saldo inicial",
  balance: "Efectivo disponible",
  balanceAfter: "Saldo tras el asiento",
  vouchers: "Comprobantes",
  voucher: "Comprobante de caja",
  page: "Página",
  previous: "Página anterior",
  next: "Página siguiente",
  number: "Número de comprobante",
  date: "Fecha",
  recordedAt: "Registro (UTC)",
  amount: "Importe",
  reason: "Concepto",
  counterparty: "De quién o a quién",
  evidence: "Número de recibo",
  evidenceHelp: "El número del recibo. Cada recibo se usa una sola vez.",
  countEvidence: "Recibo del recuento",
  accountant: "Revisado por",
  acceptedOn: "Fecha de revisión",
  acceptance: "Prueba, por ejemplo una hoja firmada",
  acceptanceTitle: "Otra persona revisó el recuento",
  relationship: "Contrato o pedido",
  relationshipHelp:
    "Usa la misma referencia en todos los pagos parciales del mismo contrato u obligación, aunque cambie la caja o la moneda.",
  relationshipTotal: "Importe total acordado (EUR)",
  relationshipTotalHelp:
    "Indica todo el importe adeudado, incluidas las cuotas y las sumas registradas fuera de este libro de caja.",
  statutoryAmount: "Importe computado para el límite (EUR)",
  statutoryRule: "Norma del límite de efectivo",
  statutoryRateDate: "Fecha del tipo de cambio oficial",
  statutoryQuote: "Unidades de la moneda de caja por EUR",
  document: "Número de factura",
  documentHelp:
    "Indica la factura de cliente para un cobro o la de proveedor para un pago. Si no hay factura, deja el campo en blanco.",
  fiscalReceipt: "Identificador del recibo fiscal externo",
  fiscalHelp:
    "Indica el identificador de un recibo ya emitido. Es obligatorio para cobros de facturas y abonos en una cuenta de ingresos.",
  journal: "Asiento contable",
  postedBy: "Registrado por",
  record: "Registrar movimiento de caja",
  recordDescription: "Anota qué cobraste o pagaste en efectivo.",
  openHelp:
    "Cuenta el efectivo e indica cuánto hay en la caja. ¿Todavía está vacía? Escribe 0.",
  confirm: "He contado el efectivo y el importe es correcto.",
  confirmVoucher: "Tengo el justificante y el importe es correcto.",
  saved: "Movimiento guardado",
  opened: "La caja {{desk}} está abierta",
  replayed: "Ya registrado",
  emptyDesks: "Aún no hay caja",
  emptyVouchers: "Esta caja aún no tiene comprobantes",
  chooseAccount: "Elegir cuenta",
  review: "Revisar comprobante",
  submit: "Confirmar y contabilizar",
  actions: {
    open: "Abrir caja",
    in: "Entrada de efectivo",
    out: "Salida de efectivo",
  },
  errors: {
    unauthorized: "Inicia sesión para abrir el libro de caja.",
    validation:
      "Comprueba la fecha, la moneda, el importe y los justificantes requeridos.",
    forbidden:
      "El libro de caja requiere un rol activo de titular, administrador o contable de esta empresa.",
    server: "No se pudo completar la operación de caja.",
    unknown: "El libro de caja devolvió un resultado inesperado.",
    conflict: "El movimiento entra en conflicto con un registro existente.",
    network:
      "No se pudo establecer conexión. Reintenta con la misma referencia de justificante.",
    notFound: "No hay una caja para esta empresa y moneda.",
    unsaved: "El movimiento tiene cambios sin guardar.",
    duplicate: "La referencia o la caja ya se registraron con datos distintos.",
    chronology:
      "Usa la fecha del último comprobante, la de apertura o una fecha posterior.",
    period:
      "Abre el período contable de esa fecha antes de registrar efectivo.",
    balance: "En la caja solo hay {{amount}}.",
    account:
      "Elige una cuenta activa del tipo adecuado para esta empresa y que admita asientos.",
    accountInUse:
      "La cuenta ya está vinculada a otra caja. Elige una cuenta exclusiva.",
    carry:
      "Según tus libros había {{books}} en efectivo hasta ese día y has contado {{counted}}. Vuelve a contar o registra antes los pagos que faltan.",
    carryLater:
      "Esta cuenta de caja ya tiene asientos desde ese día o en otra moneda. Elige un día posterior u otra cuenta de caja.",
    acceptance:
      "Indica quién revisó el recuento, qué día y con qué prueba. O deja los tres campos vacíos.",
    rule: "Falta el tipo de cambio oficial de ese día, así que el pago no se puede contabilizar.",
    limit:
      "Se permiten como máximo {{amount}} en efectivo por operación. Este pago lo supera, o antes se indicó otro total para la operación.",
    document:
      "Este pago no encaja con la factura. Elige una factura de proveedor aprobada y paga justo lo pendiente, o una factura de cliente abierta y cobra como máximo lo pendiente.",
    fiscal:
      "Registra el identificador del recibo fiscal emitido para este pago antes de contabilizarlo.",
    posting:
      "No se pudo contabilizar el asiento. Revisa las cuentas, el período y el tipo de cambio.",
    wholeAmount:
      "Indica el importe total de la operación. El límite de efectivo depende de él.",
  },
  emptyDesksHint:
    "Cuenta el efectivo y abre la caja con ese importe. Después registra aquí cada pago.",
  actionQuestion: "¿Qué quieres anotar?",
  noCashAccount:
    "Cada caja necesita su propia cuenta de caja en los libros, y las que tienes ya están ocupadas.",
  addCashAccount: "Crear cuenta de caja",
  whichDesk: "Caja",
  chooseDesk: "Elige una caja",
  payment: "Pago",
  openingSection: "Caja",
  wholeAmount: "Es el importe total de la operación, sin plazos",
  wholeHint:
    "Se permiten como máximo {{amount}} en efectivo por operación. También cuenta lo pagado de otra forma.",
  confirmFiscal:
    "Tengo el justificante y el importe es correcto. Si hace falta un recibo de eKasa, ya está emitido.",
  cashLimit: "Límite de efectivo por operación (EUR)",
  bill: "Factura de proveedor",
  invoice: "Factura de cliente",
};
